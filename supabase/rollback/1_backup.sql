-- ------------------------------------------------------------------
--  STEP 1. Run BEFORE the enquiry migrations (20261125 … 20261128).
--
--  Copies leads and applications into a private schema the website API
--  cannot reach. The rollback script needs these copies. Refuses to run
--  once the migrations have, so it can never overwrite the originals.
-- ------------------------------------------------------------------

begin;

do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'leads' and column_name = 'status_changed_at') then
    raise exception 'STOP: the enquiry migrations have already run. This backup must be taken before them.';
  end if;
end $$;

create schema if not exists enquiry_backup;
revoke all on schema enquiry_backup from public, anon, authenticated;

create table enquiry_backup.leads_before        as table public.leads;
create table enquiry_backup.applications_before as table public.applications;

commit;

-- Both pairs must match.
select (select count(*) from public.leads)                        as leads,
       (select count(*) from enquiry_backup.leads_before)         as leads_backed_up,
       (select count(*) from public.applications)                 as applications,
       (select count(*) from enquiry_backup.applications_before)  as applications_backed_up;
