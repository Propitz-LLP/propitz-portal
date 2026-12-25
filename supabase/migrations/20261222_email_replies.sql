-- ------------------------------------------------------------------
--  Enquiries, phase 6: replies by email.
--
--  A customer answers one of our emails as normal, and the answer lands
--  on the request's timeline as if typed under My Requests. Resend
--  receives the email and calls /api/email/inbound, which checks the
--  signature, the private code in the address and the sender's domain,
--  then calls case_email_reply() below.
--
--    1. enquiry_events.email_id — which email an entry came from, unique,
--       so a delivery Resend repeats is saved once.
--    2. case_email_reply() — the last check (is this the customer's own
--       address?) and the write. For the server's service key only: no
--       visitor or signed-in account can call it.
--
--  Run after 20261216_customer_requests.sql. One transaction, safe to
--  re-run. The site works the same before and after; nothing uses this
--  until the EMAIL_REPLY_* variables are set.
--
--  To undo (keeps the messages already received):
--    drop function if exists public.case_email_reply(text, text, text, text);
--    drop index if exists public.enquiry_events_email_idx;
--    alter table public.enquiry_events drop column if exists email_id;
-- ------------------------------------------------------------------

begin;

alter table public.enquiry_events add column if not exists email_id text;
comment on column public.enquiry_events.email_id is
  'Resend id of the received email a customer message came from; null when typed on the site.';
create unique index if not exists enquiry_events_email_idx
  on public.enquiry_events (email_id) where email_id is not null;

-- Says what happened rather than raising: anything not saved is passed to
-- the team by email, so they need to know why.
--   saved | duplicate | closed | wrong_sender | not_found
create or replace function public.case_email_reply(
  p_reference text,
  p_from      text,
  p_body      text,
  p_email_id  text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_body   text := nullif(btrim(coalesce(p_body, '')), '');
  v_from   text := lower(nullif(btrim(coalesce(p_from, '')), ''));
  v_lead   leads%rowtype;
  v_result text;
begin
  if v_body is null then raise exception 'the message is empty'; end if;
  if char_length(v_body) > 4000 then raise exception 'keep it under 4,000 characters'; end if;
  if v_from is null then raise exception 'no sender'; end if;
  if nullif(p_email_id, '') is null then raise exception 'no email id'; end if;

  select * into v_lead from leads l
   where l.source in ('request', 'seller')
     and l.reference = upper(btrim(p_reference))
   for update;

  if not found then
    return jsonb_build_object('result', 'not_found');
  end if;

  if exists (select 1 from enquiry_events where email_id = p_email_id) then
    v_result := 'duplicate';
  elsif not (
    -- The address on the request, or the confirmed one of the account
    -- that sent it: the same two that count as "mine" in My Requests.
    v_from = lower(btrim(coalesce(v_lead.email, '')))
    or exists (select 1 from auth.users u
                where u.id = v_lead.customer_id
                  and u.email_confirmed_at is not null
                  and lower(u.email) = v_from)
  ) then
    v_result := 'wrong_sender';
  elsif v_lead.status = 'closed' then
    v_result := 'closed';
  else
    insert into enquiry_events (lead_id, type, body, author, author_role, email_id)
    values (v_lead.id, 'customer_message', v_body, v_from, 'customer', p_email_id);
    update leads set read_at = null, read_by = null where id = v_lead.id;
    v_result := 'saved';
  end if;

  return jsonb_build_object(
    'result', v_result,
    'status', v_lead.status,
    'name', v_lead.name,
    'owner_email', v_lead.owner_email
  );
end;
$$;

-- Supabase grants new functions to everyone by default; take that back.
revoke all on function public.case_email_reply(text, text, text, text) from public, anon, authenticated;
grant execute on function public.case_email_reply(text, text, text, text) to service_role;

commit;
