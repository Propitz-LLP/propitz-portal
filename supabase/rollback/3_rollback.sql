-- ------------------------------------------------------------------
--  EMERGENCY ONLY. Puts leads and applications back to how the live
--  site's code had them before 20261125 … 20261128.
--
--  KEEPS   every enquiry, including those received since; who opened
--          what; and the PRZ references already given to customers, so
--          running the migrations again continues the same numbering.
--  REMOVES case states, owners, priorities, campaigns and the timeline.
--          A copy of all of it is saved in enquiry_backup first.
--
--  After this the live site works as before, but the feat/enquiry-status
--  preview does not: its forms and enquiries screen need the new columns.
--
--  One transaction: it all happens or none of it does. Works even if only
--  some of the four migrations ran.
-- ------------------------------------------------------------------

begin;
set local lock_timeout = '10s';

do $$
begin
  if to_regclass('enquiry_backup.leads_before') is null
     or to_regclass('enquiry_backup.applications_before') is null then
    raise exception 'STOP: no backup found. 1_backup.sql was not run before the migrations.';
  end if;
end $$;

lock table public.leads, public.applications in access exclusive mode;

-- ------------------- 1. save what is about to go --------------------
do $$
declare stamp text := to_char(clock_timestamp(), 'YYYYMMDD_HH24MISS');
begin
  execute format('create table enquiry_backup.%I as table public.leads', 'leads_at_rollback_' || stamp);
  execute format('create table enquiry_backup.%I as table public.applications', 'applications_at_rollback_' || stamp);
  if to_regclass('public.enquiry_events') is not null then
    execute format('create table enquiry_backup.%I as table public.enquiry_events', 'timeline_at_rollback_' || stamp);
  end if;
end $$;

-- ---------------- 2. triggers, functions, timeline ------------------
drop trigger if exists leads_on_insert        on public.leads;
drop trigger if exists leads_queue_on_insert  on public.leads;
drop trigger if exists applications_on_insert on public.applications;

drop function if exists public.case_status_lookup(text, text);
drop function if exists public.case_create(text, text, text, text, text, text, text, text, text, boolean, text);
drop function if exists public.case_set_owner(uuid, text, text);
drop function if exists public.case_set_priority(uuid, text, text);
drop function if exists public.case_transition(text, uuid, text, text, text, text);
drop function if exists public.enquiry_log(text, uuid, text, text, text);
drop function if exists public.enquiry_log(text, uuid, text, text, text, integer, text, timestamptz);
drop function if exists public.enquiry_actor_role();
drop function if exists public.lead_reference(uuid);
drop function if exists public.lead_on_insert();
drop function if exists public.lead_queue_on_insert();
drop function if exists public.application_on_insert();
drop function if exists public.next_case_reference(timestamptz);

drop table if exists public.enquiry_events;

-- --------------------------- 3. statuses ----------------------------
alter table public.leads
  drop constraint if exists leads_case_status_check,
  drop constraint if exists leads_case_closure_check,
  drop constraint if exists leads_case_resume_check,
  drop constraint if exists leads_case_origin_check,
  drop constraint if exists leads_case_priority_check,
  drop constraint if exists leads_case_campaign_check,
  drop constraint if exists leads_case_owner_fkey,
  drop constraint if exists leads_status_check;
alter table public.applications
  drop constraint if exists applications_case_status_check,
  drop constraint if exists applications_status_check;

-- The original value where there was one; 'new' for anything received since.
update public.leads l
   set status = coalesce((select b.status from enquiry_backup.leads_before b where b.id = l.id), 'new');
update public.applications a
   set status = coalesce((select b.status from enquiry_backup.applications_before b where b.id = a.id), 'new');

alter table public.leads        alter column status set default 'new';
alter table public.applications alter column status set default 'new';
alter table public.leads        add constraint leads_status_check
  check (status in ('new', 'contacted', 'qualified', 'closed', 'spam'));
alter table public.applications add constraint applications_status_check
  check (status in ('new', 'reviewing', 'shortlisted', 'declined', 'spam'));

-- --------------------------- 4. columns -----------------------------
-- `reference` and case_reference_counters stay: the live code ignores them.
alter table public.leads
  drop column if exists closure_reason,
  drop column if exists closure_note,
  drop column if exists resume_status,
  drop column if exists status_changed_at,
  drop column if exists origin,
  drop column if exists campaign,
  drop column if exists priority,
  drop column if exists owner_email,
  drop column if exists created_by;
alter table public.applications drop column if exists status_changed_at;

-- ------------------------- 5. permissions ---------------------------
grant select, update on public.leads        to authenticated;
grant select, update on public.applications to authenticated;

drop policy if exists leads_public_insert on public.leads;
create policy leads_public_insert on public.leads
  for insert to anon, authenticated
  with check (
    status = 'new'
    and coalesce(length(name), 0) <= 120
    and coalesce(length(phone), 0) <= 30
    and coalesce(length(email), 0) <= 200
    and coalesce(length(requirement), 0) <= 120
    and coalesce(length(property_location), 0) <= 200
    and coalesce(length(preferred_call_time), 0) <= 20
    and coalesce(length(message), 0) <= 2000
    and coalesce(length(page), 0) <= 200
  );

commit;

-- Tell the API about the new shape straight away.
notify pgrst, 'reload schema';

select (select count(*) from public.leads) as leads, (select count(*) from public.applications) as applications;
