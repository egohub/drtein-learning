-- Who may read and write what. Students change their data only through the functions in the next file.

create function private.can(wanted text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.staff s where s.user_id = (select auth.uid()) and s.active
      and (s.role = 'owner' or exists (select 1 from public.role_permissions p where p.role = s.role and p.permission = wanted))
  )
$$;
create function private.is_staff() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.active)
$$;
create function private.is_owner() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.active and s.role = 'owner')
$$;
create function private.has_access(course text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.enrollments e join public.profiles p on p.id = e.user_id
    where e.user_id = (select auth.uid()) and e.course_id = course and not p.suspended
      and (not e.via_plan or exists (select 1 from public.subscriptions s where s.user_id = e.user_id and s.ends_at > now()))
  )
$$;
/* Anything that names the course keeps it readable, so an old order or certificate can still show its title. */
create function private.is_mine(course text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.enrollments e where e.user_id = (select auth.uid()) and e.course_id = course)
    or exists (select 1 from public.orders o where o.user_id = (select auth.uid()) and o.course_id = course)
    or exists (select 1 from public.certificates c where c.user_id = (select auth.uid()) and c.course_id = course)
$$;
create function private.course_of_lesson(lesson text) returns text language sql stable security definer set search_path = '' as $$
  select s.course_id from public.lessons l join public.sections s on s.id = l.section_id where l.id = lesson
$$;
create function private.owns_open_order(order_id text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()) and o.status in ('awaiting', 'rejected'))
$$;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;
revoke execute on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated;

-- Catalogue: public, except drafts.
grant select on public.categories, public.instructors, public.courses, public.sections, public.lessons, public.plans to anon, authenticated;
grant select on public.topics, public.ebooks, public.exams, public.lesson_videos, public.ebook_contents, public.payment_accounts, public.questions, public.exam_questions, public.coupons to authenticated;
create policy read on public.categories for select using (true);
create policy read on public.instructors for select using (true);
create policy read on public.plans for select using (true);
create policy read on public.topics for select to authenticated using (true);
create policy read on public.courses for select using (status <> 'draft' or (select private.is_staff()) or private.is_mine(id));
create policy read on public.sections for select using (exists (select 1 from public.courses c where c.id = course_id));
create policy read on public.lessons for select using (exists (select 1 from public.sections s where s.id = section_id));
create policy read on public.ebooks for select to authenticated using (status = 'available' or (select private.can('content')));
create policy read on public.exams for select to authenticated using (status = 'available' or (select private.is_staff()) or exists (select 1 from public.attempts a where a.exam_id = exams.id and a.user_id = (select auth.uid())));
create policy read on public.lesson_videos for select to authenticated using ((select private.can('content')) or private.has_access(private.course_of_lesson(lesson_id)));
create policy read on public.ebook_contents for select to authenticated using ((select private.can('content')) or exists (select 1 from public.ebooks b where b.id = ebook_id and b.status = 'available' and private.has_access(b.course_id)));
create policy read on public.payment_accounts for select to authenticated using (true);
-- Questions carry their answers. Reports need the wording, so report readers see them too.
create policy read on public.questions for select to authenticated using ((select private.can('content')) or (select private.can('reports')));
create policy read on public.exam_questions for select to authenticated using ((select private.can('content')));
create policy read on public.coupons for select to authenticated using ((select private.can('payments')));

-- Staff write the catalogue directly. Deleting something in use fails on its foreign keys.
do $$
declare t text; needs text;
begin
  for t, needs in values
    ('categories', 'content'), ('topics', 'content'), ('instructors', 'content'), ('courses', 'content'), ('sections', 'content'), ('lessons', 'content'),
    ('lesson_videos', 'content'), ('ebooks', 'content'), ('ebook_contents', 'content'), ('questions', 'content'), ('exams', 'content'), ('exam_questions', 'content'),
    ('coupons', 'payments'), ('plans', 'payments'), ('payment_accounts', 'settings')
  loop
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('create policy add on public.%I for insert to authenticated with check ((select private.can(%L)))', t, needs);
    execute format('create policy change on public.%I for update to authenticated using ((select private.can(%L))) with check ((select private.can(%L)))', t, needs, needs);
    execute format('create policy remove on public.%I for delete to authenticated using ((select private.can(%L)))', t, needs);
  end loop;
end $$;
-- Orders and results point at these for good: hide or retire them instead.
revoke delete on public.courses, public.questions, public.exams from authenticated;

-- A student's own rows, and staff whose work needs them.
grant select on public.profiles, public.staff, public.role_permissions, public.orders, public.order_events, public.enrollments, public.subscriptions,
  public.lesson_progress, public.attempts, public.certificates, public.activity, public.audit_log to authenticated;
grant update (name) on public.profiles to authenticated;
create policy read on public.profiles for select to authenticated using (id = (select auth.uid()) or (select private.can('students')) or (select private.can('payments')) or (select private.can('reports'))
  or ((select private.can('settings')) and exists (select 1 from public.staff s where s.user_id = id)));
create policy rename on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy read on public.staff for select to authenticated using ((select private.is_staff()));
create policy read on public.role_permissions for select to authenticated using ((select private.is_staff()));
create policy read on public.orders for select to authenticated using (user_id = (select auth.uid()) or (select private.can('payments')) or (select private.can('reports')));
create policy read on public.order_events for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id));
create policy read on public.enrollments for select to authenticated using (user_id = (select auth.uid()) or (select private.can('students')) or (select private.can('payments')) or (select private.can('reports')));
create policy read on public.subscriptions for select to authenticated using (user_id = (select auth.uid()) or (select private.can('students')) or (select private.can('payments')));
create policy read on public.lesson_progress for select to authenticated using (user_id = (select auth.uid()) or (select private.can('students')) or (select private.can('reports')));
create policy read on public.attempts for select to authenticated using (user_id = (select auth.uid()) or (select private.can('students')) or (select private.can('reports')) or (select private.can('content')));
create policy read on public.certificates for select to authenticated using (user_id = (select auth.uid()) or (select private.can('students')));
create policy read on public.activity for select to authenticated using (user_id = (select auth.uid()));
create policy read on public.audit_log for select to authenticated using ((select private.can('reports')));

-- Lessons finished for each student and course. The reader's own rights decide which rows count.
create view public.course_progress with (security_invoker = true) as
  select p.user_id, s.course_id, count(*)::int as finished
  from public.lesson_progress p join public.lessons l on l.id = p.lesson_id join public.sections s on s.id = l.section_id
  where p.done_at is not null group by p.user_id, s.course_id;
revoke all on public.course_progress from anon, authenticated;
grant select on public.course_progress to authenticated;

-- Receipts: a private bucket. Files are named <student>/<order>/<anything>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('receipts', 'receipts', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']);
create policy "students add receipts" on storage.objects for insert to authenticated with check (
  bucket_id = 'receipts' and (storage.foldername(name))[1] = (select auth.uid())::text and private.owns_open_order((storage.foldername(name))[2])
);
create policy "students and payment staff read receipts" on storage.objects for select to authenticated using (
  bucket_id = 'receipts' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.can('payments')))
);
