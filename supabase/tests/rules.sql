-- Every line checks one rule. A failure stops the run.
\set ON_ERROR_STOP on
set client_min_messages = warning;
create schema t; grant all on schema t to public;
create function t.ok(what text, good boolean) returns void language plpgsql as $$ begin if good is distinct from true then raise exception 'FAILED: %', what; end if; end $$;
/* Runs the statement and expects this error message (or any part of it). */
create function t.no(what text, command text, wanted text) returns void language plpgsql as $$
begin
  begin execute command; exception when others then
    if sqlerrm like '%' || wanted || '%' then return; end if;
    raise exception 'FAILED: %, wrong error: %', what, sqlerrm;
  end;
  raise exception 'FAILED: % was allowed', what;
end $$;
create table t.people (name text, id uuid); grant select on t.people to public;
create function t.be(who text) returns void language sql as $$ select set_config('request.uid', case when who = '' then '' else (select id::text from t.people where name = who) end, false) $$;
with made as (insert into auth.users (email, raw_user_meta_data) select n || '@example.com', case when n = 'noname' then '{}' else jsonb_build_object('name', n) end from unnest(array['ann', 'bob', 'noname', 'owner', 'money', 'editor', 'support']) n returning id, email)
insert into t.people select split_part(email, '@', 1), id from made;
insert into public.staff select id, name, case name when 'money' then 'finance' else name end, true from t.people where name in ('owner', 'money', 'editor', 'support');
select t.ok('profile made', (select count(*) = 7 from public.profiles));

set role anon; select t.be('');
select t.ok('catalogue is public', (select count(*) = 6 from public.courses) and (select count(*) > 0 from public.lessons));
select t.no('visitor reads questions', 'select * from public.questions', 'permission denied');
select t.no('visitor reads profiles', 'select * from public.profiles', 'permission denied');
select t.no('visitor calls create_order', $$select public.create_order('resp-full', 'kbzpay')$$, 'permission denied');

set role authenticated; select t.be('ann');
select t.ok('student sees one profile', (select count(*) = 1 from public.profiles));
select t.ok('questions hidden', (select count(*) = 0 from public.questions) and (select count(*) = 0 from public.exam_questions));
select t.no('papers unreadable', 'select * from public.attempt_papers', 'permission denied');
select t.no('private log', $$select private.log('x')$$, 'permission denied');
select t.no('unsuspend self', 'update public.profiles set suspended = false', 'permission denied');
select t.no('enrol self', $$insert into public.enrollments select auth.uid(), 'resp-full'$$, 'permission denied');
select t.no('approve own order by table', $$update public.orders set status = 'approved'$$, 'permission denied');
select t.no('become staff', $$select public.save_staff('ann@example.com', 'x', 'owner', true)$$, 'noPermission');
select t.no('add a course', $$insert into public.categories values ('x', '{"my":"a","en":"b"}')$$, 'row-level security');
update public.courses set price = 1; select t.ok('price unchanged', (select price = 35000 from public.courses where id = 'resp-full'));
select t.ok('ebook text locked', (select count(*) = 0 from public.ebook_contents));
select t.no('start a paid course', $$select public.start_course('resp-full')$$, 'orderNotAllowed');
select public.start_course('resp-overview'); select public.start_course('resp-overview');
select t.ok('ebook text open, one activity', (select count(*) = 1 from public.ebook_contents) and (select count(*) = 1 from public.activity));

-- Coupon, order, receipt
select t.be('money');
insert into public.coupons (code, kind, amount, max_uses) values ('TEN', 'percent', 10, 1);
insert into public.coupons (code, kind, amount, expires_at) values ('OLD', 'fixed', 100, '2020-01-01');
select t.be('ann');
select t.ok('coupons hidden', (select count(*) = 0 from public.coupons));
select t.no('unknown coupon', $$select public.create_order('resp-full', 'kbzpay', 'nope')$$, 'couponUnknown');
select t.no('old coupon', $$select public.create_order('resp-full', 'kbzpay', 'old')$$, 'couponExpired');
select t.no('course not open', $$select public.create_order('cardio-full', 'kbzpay')$$, 'orderNotAllowed');
select t.ok('same order twice', public.create_order('resp-full', 'kbzpay', ' ten ') = public.create_order('resp-full', 'wavepay'));
select t.ok('discount', (select amount = 31500 from public.orders));
create function t.path(o text) returns text language sql as $$ select auth.uid() || '/' || o || '/r.jpg' $$;
create function t.my() returns text language sql as $$ select id from public.orders where user_id = auth.uid() $$;
select t.no('receipt without a file', $$select public.submit_receipt(t.my(), 'a1', t.path(t.my()))$$, 'receiptType');
select t.no('file in another folder', $$insert into storage.objects (bucket_id, name) values ('receipts', gen_random_uuid() || '/' || t.my() || '/r.jpg')$$, 'row-level security');
insert into storage.objects (bucket_id, name) values ('receipts', t.path(t.my()));
select public.submit_receipt(t.my(), ' a1 ', t.path(t.my()));
select t.no('second receipt while checking', $$select public.submit_receipt(t.my(), 'a2', t.path(t.my()))$$, 'orderNotAllowed');
select t.no('student approves', $$select public.decide_order(t.my(), true)$$, 'noPermission');

select t.be('bob');
select t.ok('others see nothing', (select count(*) = 0 from public.orders) and (select count(*) = 0 from public.order_events) and (select count(*) = 0 from storage.objects) and (select count(*) = 0 from public.enrollments) and (select count(*) = 0 from public.course_progress));
select public.create_order('resp-full', 'kbzpay');
insert into storage.objects (bucket_id, name) values ('receipts', t.path(t.my()));
select public.submit_receipt(t.my(), 'A1', t.path(t.my()));

select t.be('support');
select t.ok('support sees no orders or receipts', (select count(*) = 0 from public.orders) and (select count(*) = 0 from storage.objects));
select t.no('support approves', $$select public.decide_order('x', true)$$, 'noPermission');
select t.be('money');
create function t.of(who text) returns text language sql security definer as $$ select o.id from public.orders o join t.people p on p.id = o.user_id where p.name = who $$;
select t.ok('payment staff see both', (select count(*) = 2 from public.orders) and (select count(*) = 2 from storage.objects));
select public.decide_order(t.of('ann'), true);
select t.no('approve twice', $$select public.decide_order(t.of('ann'), true)$$, 'alreadyDecided');
select t.no('one transfer for two orders', $$select public.decide_order(t.of('bob'), true)$$, 'referenceUsed');
select t.no('reject without a reason', $$select public.decide_order(t.of('bob'), false)$$, 'required');
select public.decide_order(t.of('bob'), false, 'reference');
select t.ok('logged', (select count(*) = 4 from public.audit_log));
select t.no('finance edits the log', 'delete from public.audit_log', 'permission denied');
select t.no('finance makes staff', $$select public.save_staff('bob@example.com', 'Bob', 'owner', true)$$, 'noPermission');
select t.be('ann');
select t.ok('course open, three events', (select count(*) = 2 from public.enrollments) and (select count(*) = 3 from public.order_events));
select t.no('buy again', $$select public.create_order('resp-full', 'kbzpay')$$, 'orderNotAllowed');

-- Watching
reset role; update private.settings set max_watch_speed = 2; set role authenticated;
select t.ok('skipping to the end', not public.record_progress('resp-overview-1', 100000));
select t.ok('position kept, little credit', (select watched <= 12 and position > 100 from public.lesson_progress));
reset role; update private.settings set max_watch_speed = 1000000; set role authenticated;
select t.no('lesson of a course not owned', $$select t.be('bob'); select public.record_progress('resp-overview-1', 1)$$, 'noAccess');
select t.be('ann');
select public.record_progress(id, 0) from public.lessons where id like 'resp-overview%';
select t.ok('watched lessons finish', (select bool_and(public.record_progress(id, 100000)) from public.lessons where id like 'resp-overview%'));
select t.ok('progress counted', (select finished = (select count(*) from public.lessons where id like 'resp-overview%') from public.course_progress));
select t.ok('no certificate before the exam', (select count(*) = 0 from public.certificates));

-- Exam
create table t.exam (id uuid); grant all on t.exam to public;
insert into t.exam select public.start_exam('resp-overview-exam');
select t.ok('starting again returns the same exam', public.start_exam('resp-overview-exam') = (select id from t.exam));
select t.ok('six questions, no answers', jsonb_array_length(public.exam_paper(id) -> 'questions') = 6 and (public.exam_paper(id) ->> 'secondsLeft')::numeric between 500 and 600 and public.exam_paper(id)::text not like '%"answer"%' and public.exam_paper(id)::text not like '%"explanation"%') from t.exam;
select t.be('bob');
select t.ok('paper of someone else', public.exam_paper(id) is null) from t.exam;
select t.no('answer for someone else', $$select public.save_answer((select id from t.exam), 'rq1', '"a"')$$, 'examOver');
select t.no('exam without the course', $$select public.start_exam('resp-overview-exam')$$, 'noAccess');
select t.be('ann');
select t.no('question not asked', $$select public.save_answer((select id from t.exam), 'zz', '"a"')$$, 'examOver');
reset role; create table t.key as select id, type, answer from public.questions; grant select on t.key to public; set role authenticated;
select public.save_answer(e.id, k.id, case k.type when 'short' then to_jsonb('၄,၂၀၀ mL/min'::text) when 'multiple' then '["c","a","b"]' else k.answer end) from t.exam e, t.key k, public.attempts a where a.id = e.id and k.id = any (a.asked);
select public.submit_exam(id) from t.exam; select public.submit_exam(id) from t.exam;
select t.ok('all right', (select percent = 100 and passed and submitted_at is not null from public.attempts));
select t.ok('answers after handing in', public.exam_paper(id)::text like '%"answer"%') from t.exam;
select t.no('change after handing in', $$select public.save_answer((select id from t.exam), (select asked[1] from public.attempts), '"b"')$$, 'examOver');
select t.ok('one certificate', (select count(*) = 1 from public.certificates where name = 'ann' and number ~ '^DT-\d{4}-\d{8}$'));
select public.submit_exam(public.start_exam('resp-overview-exam')); select public.submit_exam(public.start_exam('resp-overview-exam'));
select t.no('fourth attempt', $$select public.start_exam('resp-overview-exam')$$, 'noAttemptsLeft');
select t.ok('blank paper fails', (select count(*) = 2 from public.attempts where percent = 0 and not passed) and (select count(*) = 1 from public.certificates));
create table t.cert as select number from public.certificates; grant select on t.cert to public;

-- Time runs out; the certificate waits for a name
select t.be('noname'); select public.start_course('resp-overview');
select t.no('coupon used up', $$select public.create_order('resp-full', 'kbzpay', 'ten')$$, 'couponUsedUp');
select public.record_progress(id, 0) from public.lessons where id like 'resp-overview%'; select public.record_progress(id, 100000) from public.lessons where id like 'resp-overview%';
truncate t.exam; insert into t.exam select public.start_exam('resp-overview-exam');
select public.save_answer(e.id, k.id, case k.type when 'short' then '"4.2 L"' else k.answer end) from t.exam e, t.key k, public.attempts a where a.id = e.id and k.id = any (a.asked);
reset role; update public.attempts set deadline = now() - interval '1 minute' where submitted_at is null; set role authenticated;
select t.no('answer after time', $$select public.save_answer((select id from t.exam), (select asked[1] from public.attempts), '"b"')$$, 'examOver');
select public.exam_paper(id) is not null from t.exam;
select t.ok('late exam graded at the deadline', (select percent = 100 and submitted_at = deadline from public.attempts) and (select count(*) = 0 from public.certificates));
update public.profiles set name = 'Late Name';
select t.ok('certificate after the name', (select name = 'Late Name' from public.certificates));

-- Staff
select t.be('support');
select public.set_revoked((select number from t.cert), true);
select public.set_suspended((select id from t.people where name = 'ann'), true);
select t.no('support grants subscription', $$select public.extend_subscription((select id from t.people where name = 'bob'), 'monthly')$$, 'noPermission');
set role anon; select t.be('');
select t.ok('public check shows it cancelled', (select count(*) = 1 from public.verify_certificate((select ' ' || lower(number) from t.cert)) where revoked_at is not null));
set role authenticated; select t.be('ann');
select t.ok('suspended student has no content', (select count(*) = 0 from public.ebook_contents));
select t.no('suspended student acts', $$select public.start_course('resp-overview')$$, 'suspended');
select t.be('editor');
select t.no('open a course without lessons', $$update public.courses set status = 'available' where id = 'cardio-full'$$, 'courseNeedsLesson');
select t.no('delete a used category', $$delete from public.categories where id = 'renal'$$, 'foreign key');
select t.no('delete a course', $$delete from public.courses$$, 'permission denied');
select t.no('second open exam', $$insert into public.exams (id, course_id, title, count, minutes, pass_percent, max_attempts, status) values ('e2', 'resp-overview', '{"my":"a","en":"b"}', 1, 1, 60, 1, 'available')$$, 'one_open_exam');
select t.no('change a question type', $$update public.questions set type = 'short' where id = 'rq1'$$, 'typeFixed');
insert into public.courses (id, slug, title, summary, category, instructor_id, access, price) values ('subs', 'subs', '{"my":"a","en":"Subs"}', '{"my":"a","en":"b"}', 'renal', 'drtein', 'subscription', 0);
insert into public.sections values ('ss', 'subs', '{"my":"a","en":"b"}'); insert into public.lessons values ('sl', 'ss', '{"my":"a","en":"b"}', 60);
set role anon; select t.be(''); select t.ok('draft hidden', (select count(*) = 0 from public.courses where id = 'subs') and (select count(*) = 0 from public.lessons where id = 'sl')); set role authenticated; select t.be('editor');
update public.courses set status = 'available' where id = 'subs';
select t.no('delete the only lesson', $$delete from public.lessons where id = 'sl'$$, 'inUse');
select t.be('bob'); select t.no('subscription course without one', $$select public.start_course('subs')$$, 'needsSubscription');
select t.be('money'); select public.extend_subscription((select id from t.people where name = 'bob'), 'monthly'); select public.extend_subscription((select id from t.people where name = 'bob'), 'yearly');
select t.no('yearly price too high', 'insert into public.plans values (true, 10000, 120000)', 'plans');
select t.be('bob'); select public.start_course('subs');
select t.ok('time added up', (select ends_at > now() + interval '390 days' from public.subscriptions)); select public.record_progress('sl', 1);
select t.be('money'); select public.end_subscription((select id from t.people where name = 'bob'));
select t.be('bob'); select t.no('closed after the end', $$select public.record_progress('sl', 1)$$, 'noAccess');
select t.be('owner');
select t.no('last owner', $$select public.save_staff('owner@example.com', 'Owner', 'support', true)$$, 'lastOwner');
select t.no('staff without an account', $$select public.save_staff('who@example.com', 'Who', 'support', true)$$, 'noAccount');
select public.save_staff('Bob@example.com', 'Bob', 'support', true); select public.set_permission('support', 'payments', true);
select t.be('bob'); select t.ok('new permission works', (select count(*) = 2 from public.orders));
select t.be('owner'); select public.save_staff('bob@example.com', 'Bob', 'support', false);
select t.be('bob'); select t.ok('switched-off staff lose it', (select count(*) = 1 from public.orders));
-- Subscription orders
create function t.plan_order() returns text language sql as $$ select id from public.orders where user_id = auth.uid() and plan is not null order by created_at desc, id desc limit 1 $$;
create function t.pay_plan(ref text) returns void language plpgsql as $$ begin insert into storage.objects (bucket_id, name) values ('receipts', t.path(t.plan_order())); perform public.submit_receipt(t.plan_order(), ref, t.path(t.plan_order())); end $$;
select t.no('no prices yet', $$select public.create_plan_order('monthly', 'kbzpay')$$, 'planNotOpen');
select t.be('money'); insert into public.plans values (true, 10000, 100000);
select t.be('bob'); select t.no('unknown plan', $$select public.create_plan_order('forever', 'kbzpay')$$, 'planNotOpen');
select t.ok('one open plan order', public.create_plan_order('monthly', 'kbzpay') = public.create_plan_order('yearly', 'wavepay'));
select t.ok('plan changed before paying', (select plan = 'yearly' and method = 'wavepay' and amount = 100000 and course_id is null from public.orders where id = t.plan_order()));
select t.pay_plan('p1');
select t.ok('fixed once the receipt is in', public.create_plan_order('monthly', 'kbzpay') = t.plan_order() and (select plan = 'yearly' from public.orders where id = t.plan_order()));
select t.no('student approves a plan', $$select public.decide_order(t.plan_order(), true)$$, 'noPermission');
select t.no('student adds time', $$select private.add_time(auth.uid(), 'yearly')$$, 'permission denied');
select t.no('student writes an order', $$insert into public.orders (id, user_id, plan, amount, method) values ('x', auth.uid(), 'yearly', 1, 'bank')$$, 'permission denied');
select t.ok('no time before approval', (select ends_at <= now() from public.subscriptions));
select set_config('t.order', t.plan_order(), false);
select t.be('money'); select public.decide_order(current_setting('t.order'), true);
select t.no('approve a plan twice', $$select public.decide_order(current_setting('t.order'), true)$$, 'alreadyDecided');
select t.be('bob'); select t.ok('a year added once', (select ends_at between now() + interval '364 days' and now() + interval '367 days' and plan = 'yearly' from public.subscriptions));
select public.record_progress('sl', 1);
select public.create_plan_order('monthly', 'kbzpay'); select t.no('same transfer again', $$select t.pay_plan('p1')$$, 'referenceUsed'); select t.pay_plan('p2');
select set_config('t.order', t.plan_order(), false);
select t.be('money'); select public.decide_order(current_setting('t.order'), false, 'amount');
select t.be('bob'); select t.ok('rejected adds nothing', (select ends_at < now() + interval '367 days' from public.subscriptions));
insert into storage.objects (bucket_id, name) values ('receipts', auth.uid() || '/' || t.plan_order() || '/r2.jpg'); select public.submit_receipt(t.plan_order(), 'p3', auth.uid() || '/' || t.plan_order() || '/r2.jpg');
select t.be('money'); select public.decide_order(current_setting('t.order'), true);
select t.be('bob'); select t.ok('renewal adds to the end', (select ends_at > now() + interval '390 days' from public.subscriptions));
set role anon; select t.be(''); select t.no('visitor orders a plan', $$select public.create_plan_order('monthly', 'kbzpay')$$, 'permission denied');
reset role;
select t.no('an order for nothing', $$insert into public.orders (id, user_id, amount, method) select 'x', id, 1, 'bank' from t.people where name = 'bob'$$, 'course_or_plan');
select t.ok('every public table has row level security', (select bool_and(rowsecurity) from pg_tables where schemaname = 'public'));
\echo ALL RULES HOLD
