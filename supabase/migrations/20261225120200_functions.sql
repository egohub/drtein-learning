-- Rules that a browser must not decide. An error's message is the key of the text that the app shows.

create function private.fail(code text) returns void language plpgsql set search_path = '' as $$ begin raise exception '%', code using errcode = 'P0001'; end $$;
create function private.require(permission text) returns void language plpgsql security definer set search_path = '' as $$
begin if not private.can(permission) then perform private.fail('noPermission'); end if; end $$;
create function private.log(action text, target jsonb default null) returns void language sql security definer set search_path = '' as $$
  insert into public.audit_log (by_user, by_name, action, target) values (auth.uid(), (select name from public.staff where user_id = auth.uid()), action, target)
$$;
create function private.note(student uuid, type text, course text, lesson text default null) returns void language sql security definer set search_path = '' as $$
  insert into public.activity (user_id, type, course_id, lesson_id) values (student, type, course, lesson)
$$;
/* The signed-in student. Stops a suspended account. */
create function private.student() returns uuid language plpgsql stable security definer set search_path = '' as $$
declare me public.profiles;
begin
  select * into me from public.profiles where id = auth.uid();
  if me.id is null then perform private.fail('signedOut'); end if;
  if me.suspended then perform private.fail('suspended'); end if;
  return me.id;
end $$;

-- Accounts
create function private.on_user_change() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name) values (new.id, coalesce(new.email, ''), left(coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name', ''), 120))
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
create trigger make_profile after insert or update of email on auth.users for each row execute function private.on_user_change();

-- Certificates: once per course, when every lesson is done and its exam is passed. Waits for a name.
create function private.issue_certificate(student uuid, course text) returns void language plpgsql security definer set search_path = '' as $$
declare holder text;
begin
  select trim(name) into holder from public.profiles where id = student;
  if holder = '' or exists (select 1 from public.certificates c where c.user_id = student and c.course_id = course) then return; end if;
  if not exists (select 1 from public.lessons l join public.sections s on s.id = l.section_id where s.course_id = course) then return; end if;
  if exists (select 1 from public.lessons l join public.sections s on s.id = l.section_id where s.course_id = course
    and not exists (select 1 from public.lesson_progress p where p.user_id = student and p.lesson_id = l.id and p.done_at is not null)) then return; end if;
  if not exists (select 1 from public.attempts a join public.exams e on e.id = a.exam_id where a.user_id = student and e.course_id = course and a.passed) then return; end if;
  loop
    begin
      insert into public.certificates (number, user_id, course_id, name)
      values ('DT-' || to_char(now(), 'YYYY') || '-' || lpad((('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint % 100000000)::text, 8, '0'), student, course, holder);
      exit;
    exception when unique_violation then
      if exists (select 1 from public.certificates c where c.user_id = student and c.course_id = course) then return; end if;
    end;
  end loop;
  perform private.note(student, 'certificate', course);
end $$;
create function private.on_name_change() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.issue_certificate(new.id, course_id) from public.enrollments where user_id = new.id;
  return new;
end $$;
create trigger issue_waiting_certificates after update of name on public.profiles for each row when (old.name = '' and new.name <> '') execute function private.on_name_change();

create function public.verify_certificate(certificate_number text) returns table (number text, name text, course public.bilingual, completed_at timestamptz, revoked_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.number, c.name, k.title, c.completed_at, c.revoked_at from public.certificates c join public.courses k on k.id = c.course_id where c.number = upper(trim(certificate_number))
$$;

-- Learning
create function public.start_course(course text) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := private.student(); wanted public.courses;
begin
  select * into wanted from public.courses where id = course and status = 'available';
  if wanted.id is null or wanted.access = 'purchase' then perform private.fail('orderNotAllowed'); end if;
  if wanted.access = 'subscription' and not exists (select 1 from public.subscriptions where user_id = me and ends_at > now()) then perform private.fail('needsSubscription'); end if;
  insert into public.enrollments (user_id, course_id, via_plan) values (me, course, wanted.access = 'subscription') on conflict do nothing;
  if found then perform private.note(me, 'enrolled', course); end if;
end $$;

/* Called by the player every few seconds. Time counts only as fast as it could have been watched, so
   skipping to the end doesn't finish a lesson. */
create function public.record_progress(lesson text, at_second int) returns boolean language plpgsql security definer set search_path = '' as $$
declare me uuid := private.student(); course text := private.course_of_lesson(lesson); length int; row public.lesson_progress; credit int;
begin
  if course is null or not private.has_access(course) then perform private.fail('noAccess'); end if;
  select duration into length from public.lessons where id = lesson;
  at_second := least(greatest(at_second, 0), length);
  insert into public.lesson_progress (user_id, lesson_id) values (me, lesson) on conflict do nothing;
  select * into row from public.lesson_progress where user_id = me and lesson_id = lesson for update;
  credit := least(greatest(at_second - row.position, 0), ((extract(epoch from now() - row.updated_at) + 5) * (select max_watch_speed from private.settings))::int);
  update public.lesson_progress set position = at_second, watched = least(row.watched + credit, length), updated_at = now(),
    done_at = coalesce(row.done_at, case when at_second >= length - 2 and row.watched + credit >= length * 0.9 then now() end)
  where user_id = me and lesson_id = lesson returning * into row;
  if row.done_at = now() then
    perform private.note(me, 'lessonDone', course, lesson);
    perform private.issue_certificate(me, course);
  end if;
  return row.done_at is not null;
end $$;

-- Exams
/* Burmese digits, commas, spaces and a trailing "mL/min" make no difference, as in packages/data/src/shortAnswer.js. */
create function private.normalise_short(value text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(translate(lower(normalize(value, NFC)), '၀၁၂၃၄၅၆၇၈၉', '0123456789'), '[\s,]', '', 'g'), 'ml(/min(ute)?)?$', '')
$$;
create function private.is_right(question jsonb, given jsonb) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(case question ->> 'type'
    when 'short' then jsonb_typeof(given) = 'string' and private.normalise_short(given #>> '{}') <> ''
      and exists (select 1 from jsonb_array_elements_text(question -> 'answer') a where private.normalise_short(a) = private.normalise_short(given #>> '{}'))
    when 'multiple' then jsonb_typeof(given) = 'array' and given @> (question -> 'answer') and (question -> 'answer') @> given
    else given = question -> 'answer' end, false)
$$;
create function private.grade(attempt uuid) returns void language plpgsql security definer set search_path = '' as $$
declare a public.attempts; paper jsonb; good text[]; score int; exam public.exams;
begin
  select * into a from public.attempts where id = attempt and submitted_at is null for update;
  if a.id is null then return; end if;
  select questions into paper from public.attempt_papers where attempt_id = attempt;
  select * into exam from public.exams where id = a.exam_id;
  select coalesce(array_agg(q ->> 'id'), '{}') into good from jsonb_array_elements(paper) q where private.is_right(q, a.answers -> (q ->> 'id'));
  score := round(cardinality(good) * 100.0 / jsonb_array_length(paper));
  update public.attempts set submitted_at = least(now(), a.deadline), right_ids = good, percent = score, passed = score >= exam.pass_percent where id = attempt;
  perform private.note(a.user_id, case when score >= exam.pass_percent then 'examPassed' else 'examFailed' end, exam.course_id);
  perform private.issue_certificate(a.user_id, exam.course_id);
end $$;

create function public.start_exam(exam text) returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := private.student(); wanted public.exams; running public.attempts; paper jsonb; made uuid;
begin
  perform 1 from public.profiles where id = me for update; -- One start at a time for each student.
  select * into running from public.attempts where user_id = me and submitted_at is null;
  if running.id is not null and running.deadline > now() then return running.id; end if;
  if running.id is not null then perform private.grade(running.id); end if;
  select * into wanted from public.exams where id = exam and status = 'available';
  if wanted.id is null or not private.has_access(wanted.course_id) then perform private.fail('noAccess'); end if;
  if (select count(*) from public.attempts where user_id = me and exam_id = exam) >= wanted.max_attempts then perform private.fail('noAttemptsLeft'); end if;
  select jsonb_agg(jsonb_build_object('id', q.id, 'topic', q.topic, 'type', q.type, 'stem', q.stem, 'answer', q.answer, 'explanation', q.explanation,
    'options', coalesce((select jsonb_agg(o order by random()) from jsonb_array_elements(case when jsonb_typeof(q.options) = 'array' then q.options else '[]' end) o), '[]'))) into paper
  from (select q.* from public.questions q join public.exam_questions e on e.question_id = q.id where e.exam_id = exam and q.status = 'active' order by random() limit wanted.count) q;
  if paper is null then perform private.fail('noAccess'); end if;
  insert into public.attempts (user_id, exam_id, deadline, asked) values (me, exam, now() + make_interval(mins => wanted.minutes), array(select q ->> 'id' from jsonb_array_elements(paper) q)) returning id into made;
  insert into public.attempt_papers values (made, paper);
  return made;
end $$;

/* { secondsLeft, questions } of an attempt. Answers and explanations come only after it is handed in,
   and secondsLeft is null then. The time is counted here because a phone's clock can be wrong. */
create function public.exam_paper(attempt uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a public.attempts; paper jsonb;
begin
  select * into a from public.attempts where id = attempt and user_id = auth.uid();
  if a.id is null then return null; end if;
  if a.submitted_at is null and a.deadline <= now() then
    perform private.grade(attempt);
    select * into a from public.attempts where id = attempt;
  end if;
  select questions into paper from public.attempt_papers where attempt_id = attempt;
  if a.submitted_at is null then select jsonb_agg(q.value - 'answer' - 'explanation' order by q.ordinality) into paper from jsonb_array_elements(paper) with ordinality q; end if;
  return jsonb_build_object('questions', paper, 'secondsLeft', case when a.submitted_at is null then extract(epoch from a.deadline - now()) end);
end $$;
create function public.save_answer(attempt uuid, question text, value jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  if pg_column_size(value) > 2000 then perform private.fail('answerTooLong'); end if;
  update public.attempts set answers = answers || jsonb_build_object(question, value)
  where id = attempt and user_id = private.student() and submitted_at is null and deadline + interval '5 seconds' > now() and question = any (asked);
  if not found then perform private.fail('examOver'); end if;
end $$;
create function public.submit_exam(attempt uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.attempts where id = attempt and user_id = auth.uid()) then perform private.fail('noAccess'); end if;
  perform private.grade(attempt);
end $$;

-- Orders
create function private.event(order_id text, status text, by_staff uuid default null) returns void language sql security definer set search_path = '' as $$
  insert into public.order_events (order_id, status, by_staff) values (order_id, status, by_staff)
$$;
create function public.create_order(course text, pay_method text, coupon_code text default null) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := private.student(); wanted public.courses; coupon public.coupons; open_id text; total int; made text; given_code text := nullif(upper(trim(coupon_code)), '');
begin
  perform 1 from public.profiles where id = me for update; -- A double click gets the same order.
  select id into open_id from public.orders where user_id = me and course_id = course and status <> 'approved';
  if open_id is not null then return open_id; end if;
  select * into wanted from public.courses where id = course and status = 'available' and access = 'purchase';
  if wanted.id is null or exists (select 1 from public.enrollments where user_id = me and course_id = course and not via_plan) then perform private.fail('orderNotAllowed'); end if;
  total := wanted.price;
  if given_code is not null then
    select * into coupon from public.coupons c where c.code = given_code and c.active and (c.course_id is null or c.course_id = course);
    if coupon.code is null then perform private.fail('couponUnknown'); end if;
    if coupon.expires_at < (now() at time zone 'Asia/Yangon')::date then perform private.fail('couponExpired'); end if;
    if (select count(*) from public.orders o where o.coupon = coupon.code and o.status in ('checking', 'approved')) >= coupon.max_uses then perform private.fail('couponUsedUp'); end if;
    total := case coupon.kind when 'percent' then round(total * (100 - coupon.amount) / 100.0) else total - coupon.amount end;
    if total <= 0 then perform private.fail('couponUnknown'); end if;
  end if;
  made := 'DT' || to_char(now() at time zone 'Asia/Yangon', 'YYMMDD') || '-' || nextval('private.order_number');
  insert into public.orders (id, user_id, course_id, amount, coupon, method) values (made, me, course, total, coupon.code, pay_method);
  perform private.event(made, 'awaiting');
  perform private.note(me, 'ordered', course);
  return made;
end $$;
create function public.submit_receipt(order_id text, transfer_reference text, path text) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := private.student(); o public.orders; ref text := upper(trim(transfer_reference));
begin
  select * into o from public.orders where id = order_id and user_id = me for update;
  if o.id is null or o.status not in ('awaiting', 'rejected') then perform private.fail('orderNotAllowed'); end if;
  if ref = '' or length(ref) > 60 then perform private.fail('required'); end if;
  if exists (select 1 from public.orders x where x.user_id = me and x.id <> o.id and x.reference = ref) then perform private.fail('referenceUsed'); end if;
  if path not like me || '/' || o.id || '/%' or not exists (select 1 from storage.objects f where f.bucket_id = 'receipts' and f.name = path) then perform private.fail('receiptType'); end if;
  update public.orders set status = 'checking', reference = ref, receipt_path = path, reason = null where id = o.id;
  perform private.event(o.id, 'checking');
end $$;
create function public.decide_order(order_id text, approve boolean, reject_reason text default null) returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders;
begin
  perform private.require('payments');
  select * into o from public.orders where id = order_id for update;
  if o.id is null or o.status <> 'checking' then perform private.fail('alreadyDecided'); end if;
  if approve then
    if exists (select 1 from public.enrollments where user_id = o.user_id and course_id = o.course_id and not via_plan) then perform private.fail('alreadyOwned'); end if;
    begin
      update public.orders set status = 'approved' where id = o.id;
    exception when unique_violation then perform private.fail('referenceUsed');
    end;
    insert into public.enrollments (user_id, course_id) values (o.user_id, o.course_id) on conflict (user_id, course_id) do update set via_plan = false, created_at = now();
    perform private.note(o.user_id, 'approved', o.course_id);
  else
    if reject_reason is null then perform private.fail('required'); end if;
    update public.orders set status = 'rejected', reason = reject_reason where id = o.id;
  end if;
  perform private.event(o.id, case when approve then 'approved' else 'rejected' end, auth.uid());
  perform private.log(case when approve then 'approved' else 'rejected' end, to_jsonb(o.id));
end $$;

-- Staff actions on students
create function private.name_of(student uuid) returns text language sql stable security definer set search_path = '' as $$ select coalesce(nullif(name, ''), email) from public.profiles where id = student $$;
create function public.set_suspended(student uuid, stop boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require('students');
  update public.profiles set suspended = stop where id = student;
  perform private.log(case when stop then 'suspended' else 'reopened' end, to_jsonb(private.name_of(student)));
end $$;
create function public.give_course(student uuid, course text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require('students');
  insert into public.enrollments (user_id, course_id) values (student, course) on conflict (user_id, course_id) do update set via_plan = false;
  perform private.log('accessGiven', to_jsonb(private.name_of(student) || ', ' || (select title ->> 'en' from public.courses where id = course)));
end $$;
create function public.remove_course(student uuid, course text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require('students');
  delete from public.enrollments where user_id = student and course_id = course;
  perform private.log('accessRemoved', to_jsonb(private.name_of(student) || ', ' || (select title ->> 'en' from public.courses where id = course)));
end $$;
/* Adds to the time that's left. A month from 31 January is the end of February. */
create function public.extend_subscription(student uuid, wanted_plan text) returns void language plpgsql security definer set search_path = '' as $$
declare step interval := case wanted_plan when 'yearly' then interval '1 year' else interval '1 month' end;
begin
  perform private.require('payments');
  insert into public.subscriptions as s (user_id, plan, ends_at) values (student, wanted_plan, now() + step)
  on conflict (user_id) do update set plan = wanted_plan, ends_at = greatest(s.ends_at, now()) + step, started_at = case when s.ends_at > now() then s.started_at else now() end;
  perform private.log('subscriptionExtended', to_jsonb(private.name_of(student)));
end $$;
create function public.end_subscription(student uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require('payments');
  update public.subscriptions set ends_at = now() where user_id = student and ends_at > now();
  perform private.log('subscriptionEnded', to_jsonb(private.name_of(student)));
end $$;
create function public.set_revoked(certificate_number text, revoke boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require('students');
  update public.certificates set revoked_at = case when revoke then now() end where number = certificate_number;
  perform private.log(case when revoke then 'certificateCancelled' else 'certificateRestored' end, to_jsonb(certificate_number));
end $$;

-- Staff accounts. Only an owner manages them; anyone else could otherwise promote themselves.
create function public.save_staff(staff_email text, staff_name text, staff_role text, is_active boolean) returns void language plpgsql security definer set search_path = '' as $$
declare person uuid; known boolean;
begin
  if not private.is_owner() then perform private.fail('noPermission'); end if;
  lock table public.staff in share row exclusive mode;
  select id into person from public.profiles where email = lower(trim(staff_email));
  if person is null then perform private.fail('noAccount'); end if; -- They register on the student site first.
  known := exists (select 1 from public.staff where user_id = person);
  insert into public.staff values (person, trim(staff_name), staff_role, is_active) on conflict (user_id) do update set name = excluded.name, role = excluded.role, active = excluded.active;
  if not exists (select 1 from public.staff where role = 'owner' and active) then perform private.fail('lastOwner'); end if;
  perform private.log(case when known then 'staffChanged' else 'staffAdded' end, to_jsonb(trim(staff_name)));
end $$;
create function public.set_permission(for_role text, for_permission text, allowed boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_owner() then perform private.fail('noPermission'); end if;
  if allowed then insert into public.role_permissions values (for_role, for_permission) on conflict do nothing;
  else delete from public.role_permissions where role = for_role and permission = for_permission; end if;
  perform private.log('permissionsChanged');
end $$;

-- Catalogue rules
create function private.check_course() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'available' and not exists (select 1 from public.lessons l join public.sections s on s.id = l.section_id where s.course_id = new.id) then perform private.fail('courseNeedsLesson'); end if;
  return new;
end $$;
create trigger check_course before update of status on public.courses for each row execute function private.check_course();
create trigger check_new_course before insert on public.courses for each row execute function private.check_course();
create function private.check_last_lesson() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.sections s join public.courses c on c.id = s.course_id where s.id = old.section_id and c.status = 'available'
    and not exists (select 1 from public.lessons l join public.sections x on x.id = l.section_id where x.course_id = c.id and l.id <> old.id)) then perform private.fail('inUse'); end if;
  return old;
end $$;
create trigger check_last_lesson before delete on public.lessons for each row execute function private.check_last_lesson();
create function private.keep_question_type() returns trigger language plpgsql security definer set search_path = '' as $$
begin if new.type <> old.type then perform private.fail('typeFixed'); end if; return new; end $$;
create trigger keep_question_type before update on public.questions for each row execute function private.keep_question_type();

create function private.log_change() returns trigger language plpgsql security definer set search_path = '' as $$
declare r jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
begin
  if auth.uid() is null then return null; end if; -- Migrations and seeds.
  -- Reordering isn't worth a line.
  if tg_op = 'UPDATE' and to_jsonb(new) <> to_jsonb(old) and to_jsonb(new) - 'sort' = to_jsonb(old) - 'sort' then return null; end if;
  if tg_table_name = 'plans' then perform private.log('plansChanged');
  elsif tg_table_name = 'payment_accounts' then perform private.log('accountsChanged');
  else perform private.log(case tg_op when 'INSERT' then 'added' when 'UPDATE' then 'changed' else 'deleted' end, coalesce(r -> 'title', r -> 'name', r -> 'stem', r -> 'code'));
  end if;
  return null;
end $$;
do $$
declare t text;
begin
  foreach t in array array['categories', 'topics', 'instructors', 'courses', 'sections', 'lessons', 'ebooks', 'questions', 'exams', 'coupons', 'plans', 'payment_accounts'] loop
    execute format('create trigger log_change after insert or update or delete on public.%I for each row execute function private.log_change()', t);
  end loop;
end $$;

-- Only the functions that a policy calls stay open in `private`; the rest run inside the functions above.
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.can(text), private.is_staff(), private.is_owner(), private.has_access(text), private.is_mine(text), private.course_of_lesson(text), private.owns_open_order(text) to anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to authenticated;
grant execute on function public.verify_certificate(text) to anon;
