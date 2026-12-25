-- Students order a subscription the same way as a course: order, transfer, receipt, approval.

-- An order is for one course or for one plan.
alter table public.orders alter column course_id drop not null;
alter table public.orders add column plan text check (plan in ('monthly', 'yearly'));
alter table public.orders add constraint course_or_plan check (num_nonnulls(course_id, plan) = 1);
create unique index one_open_plan_order on public.orders (user_id) where plan is not null and status <> 'approved';

/* Adds to the time that's left. A month from 31 January is the end of February. */
create function private.add_time(student uuid, wanted_plan text) returns void language sql security definer set search_path = '' as $$
  insert into public.subscriptions as s (user_id, plan, ends_at) values (student, wanted_plan, now() + case wanted_plan when 'yearly' then interval '1 year' else interval '1 month' end)
  on conflict (user_id) do update set plan = excluded.plan, ends_at = greatest(s.ends_at, now()) + case wanted_plan when 'yearly' then interval '1 year' else interval '1 month' end,
    started_at = case when s.ends_at > now() then s.started_at else now() end
$$;
revoke execute on function private.add_time(uuid, text) from public, anon, authenticated;

create or replace function public.extend_subscription(student uuid, wanted_plan text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require('payments');
  perform private.add_time(student, wanted_plan);
  perform private.log('subscriptionExtended', to_jsonb(private.name_of(student)));
end $$;

/* One open order at a time. Until a receipt is sent, asking again changes the plan or the way to pay. */
create function public.create_plan_order(wanted_plan text, pay_method text) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := private.student(); price int; o public.orders; made text;
begin
  perform 1 from public.profiles where id = me for update; -- A double click gets the same order.
  select * into o from public.orders where user_id = me and plan is not null and status <> 'approved' for update;
  if o.status in ('checking', 'rejected') then return o.id; end if;
  select case wanted_plan when 'monthly' then monthly when 'yearly' then yearly end into price from public.plans;
  -- Nobody should pay for a subscription that opens nothing.
  if price is null or not exists (select 1 from public.courses where access = 'subscription' and status = 'available') then perform private.fail('planNotOpen'); end if;
  if o.id is not null then
    update public.orders set plan = wanted_plan, method = pay_method, amount = price where id = o.id;
    return o.id;
  end if;
  made := 'DT' || to_char(now() at time zone 'Asia/Yangon', 'YYMMDD') || '-' || nextval('private.order_number');
  insert into public.orders (id, user_id, plan, amount, method) values (made, me, wanted_plan, price, pay_method);
  perform private.event(made, 'awaiting');
  perform private.note(me, 'planOrdered', null);
  return made;
end $$;
revoke execute on function public.create_plan_order(text, text) from public, anon;
grant execute on function public.create_plan_order(text, text) to authenticated;

create or replace function public.decide_order(order_id text, approve boolean, reject_reason text default null) returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders;
begin
  perform private.require('payments');
  select * into o from public.orders where id = order_id for update;
  if o.id is null or o.status <> 'checking' then perform private.fail('alreadyDecided'); end if;
  if approve then
    if o.plan is null and exists (select 1 from public.enrollments where user_id = o.user_id and course_id = o.course_id and not via_plan) then perform private.fail('alreadyOwned'); end if;
    begin
      update public.orders set status = 'approved' where id = o.id;
    exception when unique_violation then perform private.fail('referenceUsed');
    end;
    if o.plan is not null then
      perform private.add_time(o.user_id, o.plan);
      perform private.note(o.user_id, 'planApproved', null);
    else
      insert into public.enrollments (user_id, course_id) values (o.user_id, o.course_id) on conflict (user_id, course_id) do update set via_plan = false, created_at = now();
      perform private.note(o.user_id, 'approved', o.course_id);
    end if;
  else
    if reject_reason is null then perform private.fail('required'); end if;
    update public.orders set status = 'rejected', reason = reject_reason where id = o.id;
  end if;
  perform private.event(o.id, case when approve then 'approved' else 'rejected' end, auth.uid());
  perform private.log(case when approve then 'approved' else 'rejected' end, to_jsonb(o.id));
end $$;
