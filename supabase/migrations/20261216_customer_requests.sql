-- ------------------------------------------------------------------
--  Enquiries, phase 5: "My Requests" for signed-in customers.
--
--  Requirements v2.0, FR-MS-03/05 and FR-DA-10. A customer sees their
--  own requests in the account area, reads the customer-visible part of
--  the timeline, and can reply. The team can reply back.
--
--    1. leads.customer_id — the account that sent the request, set by
--       the database from the session (never from the form).
--    2. Which requests are "mine": sent while signed in, or sent with
--       the same email address the account has confirmed. Mobile
--       matching waits for mobile OTP sign-in (FR-AU-02/11): a mobile
--       number on an account is not verified today, so it proves nothing.
--    3. Two new timeline entries: a customer message and a team reply.
--    4. Visibility is decided by the database, from the entry type, so
--       no screen or function can publish an internal note (CON-MS-01).
--       Replies, customer messages and information requests are
--       customer-visible; everything else is internal. Status changes
--       reach the customer only as the new state, never with their note.
--    5. Functions the account pages call. Customers never read the
--       tables; these return only what a customer may see.
--
--  Relies on Supabase "Confirm email" staying ON (mailer_autoconfirm
--  false). With it off, anyone could sign up with someone else's
--  address and read their requests.
--
--  Run after 20261128_case_status_lookup.sql. One transaction, safe to
--  re-run. Do not re-run 20261127_enquiry_activity.sql after this one:
--  it would narrow the entry types back and fail.
--
--  To undo (nothing else depends on it):
--    drop function if exists public.my_requests(), public.my_request(text),
--      public.my_request_timeline(text), public.my_request_reply(text, text),
--      public.case_reply(uuid, text), public.customer_owns_lead(uuid, text);
--    drop trigger if exists leads_customer_on_insert on public.leads;
--    drop trigger if exists enquiry_events_visibility on public.enquiry_events;
--    drop function if exists public.lead_customer_on_insert(), public.enquiry_event_visibility();
--    delete from public.enquiry_events where type in ('customer_message', 'reply');
--    update public.enquiry_events set visibility = 'internal';
--    then re-run the constraint block of 20261127_enquiry_activity.sql, and
--    alter table public.leads drop column customer_id;
-- ------------------------------------------------------------------

begin;

-- --------------------- 1. who sent the request ---------------------
alter table public.leads
  add column if not exists customer_id uuid references auth.users (id) on delete set null;

create index if not exists leads_customer_idx on public.leads (customer_id) where customer_id is not null;
create index if not exists leads_email_lower_idx on public.leads (lower(email)) where email is not null;

-- The signed-in visitor, or nobody. A team member opening a case for a
-- customer (case_create) is not that customer.
create or replace function public.lead_customer_on_insert() returns trigger
language plpgsql
set search_path = public
as $fn$
begin
  if coalesce(current_setting('propitz.staff_insert', true), '') = 'on' then
    new.customer_id := null;
  else
    new.customer_id := auth.uid();
  end if;
  return new;
end;
$fn$;

drop trigger if exists leads_customer_on_insert on public.leads;
create trigger leads_customer_on_insert before insert on public.leads
  for each row execute function public.lead_customer_on_insert();

-- ------------------------ 2. timeline types ------------------------
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
     where conrelid = 'public.enquiry_events'::regclass and contype = 'c'
       and (conname in ('enquiry_events_type_check', 'enquiry_events_shape')
            or pg_get_constraintdef(oid) ilike '%author_role%')
  loop
    execute format('alter table public.enquiry_events drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.enquiry_events add constraint enquiry_events_type_check check (type in (
  'note', 'call', 'meeting', 'site_visit', 'callback', 'data_request',
  'status_change', 'owner_change', 'priority_change', 'created',
  'customer_message', 'reply'));

alter table public.enquiry_events add constraint enquiry_events_shape check (
  (type = 'status_change' and to_status is not null) or
  (type in ('note', 'data_request', 'meeting', 'site_visit', 'customer_message', 'reply') and body is not null) or
  (type = 'call' and call_outcome is not null) or
  (type = 'callback' and scheduled_for is not null) or
  (type in ('owner_change', 'priority_change') and from_value is distinct from to_value) or
  (type = 'created')
);

alter table public.enquiry_events add constraint enquiry_events_author_role_check
  check (author_role in ('agent', 'lead', 'customer'));

-- ------------------------ 3. visibility ----------------------------
-- From the type, always. Existing information requests were written as
-- internal and stay that way; new ones are written for the customer
-- (the console says so where they are typed).
create or replace function public.enquiry_event_visibility() returns trigger
language plpgsql
set search_path = public
as $fn$
begin
  new.visibility := case
    when new.type in ('customer_message', 'reply', 'data_request') then 'customer'
    else 'internal'
  end;
  -- Only a customer writes customer messages, and a customer writes nothing else.
  if (new.type = 'customer_message') <> (new.author_role = 'customer') then
    raise exception 'customer messages come from customers only';
  end if;
  return new;
end;
$fn$;

drop trigger if exists enquiry_events_visibility on public.enquiry_events;
create trigger enquiry_events_visibility before insert on public.enquiry_events
  for each row execute function public.enquiry_event_visibility();

-- --------------------- 4. is this request mine ---------------------
create or replace function public.customer_owns_lead(p_customer_id uuid, p_email text) returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and (
    p_customer_id = auth.uid()
    or (p_email is not null and exists (
          select 1 from auth.users u
           where u.id = auth.uid()
             and u.email_confirmed_at is not null
             and lower(u.email) = lower(btrim(p_email))))
  );
$$;
revoke all on function public.customer_owns_lead(uuid, text) from public, anon, authenticated;

-- ------------------------ 5. the customer side ---------------------
-- The list. Requests and seller callbacks only: those are the cases.
create or replace function public.my_requests() returns table (
  reference         text,
  source            text,
  status            text,
  requirement       text,
  property_location text,
  created_at        timestamptz,
  status_changed_at timestamptz,
  last_activity_at  timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select l.reference, l.source, l.status, l.requirement, l.property_location,
         l.created_at, l.status_changed_at,
         greatest(l.created_at, l.status_changed_at,
                  (select max(e.created_at) from enquiry_events e
                    where e.lead_id = l.id and (e.visibility = 'customer' or e.type = 'status_change')))
    from leads l
   where l.source in ('request', 'seller')
     and l.reference is not null
     and customer_owns_lead(l.customer_id, l.email)
   order by l.created_at desc
   limit 200;
$$;

-- One request: what they sent, and where it stands. No owner, priority,
-- notes or anything else internal.
create or replace function public.my_request(p_reference text) returns table (
  reference         text,
  source            text,
  origin            text,
  status            text,
  requirement       text,
  property_location text,
  preferred_channel text,
  message           text,
  created_at        timestamptz,
  status_changed_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select l.reference, l.source, l.origin, l.status, l.requirement, l.property_location,
         l.preferred_channel, l.message, l.created_at, l.status_changed_at
    from leads l
   where l.source in ('request', 'seller')
     and l.reference = upper(btrim(p_reference))
     and customer_owns_lead(l.customer_id, l.email)
   limit 1;
$$;

-- The customer-visible timeline. Status changes come through as the new
-- state only: their notes are internal. Authors are not named; the
-- customer sees "you" or "PropITZ".
create or replace function public.my_request_timeline(p_reference text) returns table (
  seq        bigint,
  type       text,
  body       text,
  to_status  text,
  from_customer boolean,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select e.seq, e.type,
         case when e.visibility = 'customer' then e.body end,
         case when e.type = 'status_change' then e.to_status end,
         e.author_role = 'customer',
         e.created_at
    from enquiry_events e
    join leads l on l.id = e.lead_id
   where l.source in ('request', 'seller')
     and l.reference = upper(btrim(p_reference))
     and customer_owns_lead(l.customer_id, l.email)
     and (e.visibility = 'customer' or e.type = 'status_change')
   order by e.seq;
$$;

-- A reply from the customer (FR-MS-05). Marks the case unread so it
-- stands out in the queue, and tells the caller who to notify. A closed
-- request takes no replies: the customer is pointed to a new request.
create or replace function public.my_request_reply(p_reference text, p_body text) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_body  text := nullif(btrim(coalesce(p_body, '')), '');
  v_email text;
  v_lead  leads%rowtype;
begin
  if auth.uid() is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if v_body is null then raise exception 'write your message first'; end if;
  if char_length(v_body) > 4000 then raise exception 'keep it under 4,000 characters'; end if;

  select * into v_lead from leads l
   where l.source in ('request', 'seller')
     and l.reference = upper(btrim(p_reference))
     and customer_owns_lead(l.customer_id, l.email)
   for update;
  if not found then raise exception 'request not found' using errcode = 'P0002'; end if;
  if v_lead.status = 'closed' then raise exception 'this request is closed'; end if;

  select email into v_email from auth.users where id = auth.uid();

  insert into enquiry_events (lead_id, type, body, author, author_role)
  values (v_lead.id, 'customer_message', v_body, coalesce(v_email, 'customer'), 'customer');

  update leads set read_at = null, read_by = null where id = v_lead.id;

  return jsonb_build_object(
    'reference', v_lead.reference,
    'status', v_lead.status,
    'name', v_lead.name,
    'owner_email', v_lead.owner_email
  );
end;
$$;

-- ------------------------- 6. the team side ------------------------
-- A reply the customer sees (FR-CS-09). Any case, any state.
create or replace function public.case_reply(p_id uuid, p_body text) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role  text := enquiry_actor_role();
  v_email text := lower(auth.jwt() ->> 'email');
  v_body  text := nullif(btrim(coalesce(p_body, '')), '');
  v_lead  leads%rowtype;
begin
  if v_body is null then raise exception 'write the reply first'; end if;
  if char_length(v_body) > 4000 then raise exception 'keep it under 4,000 characters'; end if;

  select * into v_lead from leads where id = p_id;
  if not found then raise exception 'enquiry not found' using errcode = 'P0002'; end if;
  if v_lead.source not in ('request', 'seller') then raise exception 'only cases take replies'; end if;

  insert into enquiry_events (lead_id, type, body, author, author_role)
  values (p_id, 'reply', v_body, v_email, v_role);

  update leads set read_at = coalesce(read_at, now()), read_by = coalesce(read_by, v_email)
   where id = p_id;

  return jsonb_build_object(
    'reference', v_lead.reference,
    'email', v_lead.email,
    'name', v_lead.name
  );
end;
$$;

-- Supabase grants new functions to everyone by default; take that back.
revoke all on function public.my_requests()                   from public, anon, authenticated;
revoke all on function public.my_request(text)                from public, anon, authenticated;
revoke all on function public.my_request_timeline(text)       from public, anon, authenticated;
revoke all on function public.my_request_reply(text, text)    from public, anon, authenticated;
revoke all on function public.case_reply(uuid, text)          from public, anon, authenticated;
revoke all on function public.lead_customer_on_insert()       from public, anon, authenticated;
revoke all on function public.enquiry_event_visibility()      from public, anon, authenticated;

grant execute on function public.my_requests()                to authenticated;
grant execute on function public.my_request(text)             to authenticated;
grant execute on function public.my_request_timeline(text)    to authenticated;
grant execute on function public.my_request_reply(text, text) to authenticated;
grant execute on function public.case_reply(uuid, text)       to authenticated;

commit;
