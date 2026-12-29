begin;

-- Emails the team when a registration or message comes in. Each new row queues an alert and
-- pings mngmstudios.com (which holds the email service) with the alert's random id, nothing else:
-- no names, answers or passport details leave the database.
create extension if not exists pg_net;

create table public.gcp_alerts (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('registration', 'message')),
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
alter table public.gcp_alerts enable row level security;
revoke all on public.gcp_alerts from public, anon, authenticated;

create function public.gcp_queue_alert() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  alert_id uuid;
begin
  -- A flood of junk can't fill the inbox: 20 emails an hour at most
  if (select count(*) from public.gcp_alerts where created_at > now() - interval '1 hour') >= 20 then
    return null;
  end if;
  insert into public.gcp_alerts (kind) values (tg_argv[0]) returning id into alert_id;
  perform net.http_post(
    url := 'https://www.mngmstudios.com/api/gcp-alert',
    body := jsonb_build_object('id', alert_id),
    timeout_milliseconds := 15000
  );
  return null;
exception when others then
  -- An alert must never stop someone's form from being saved
  raise warning 'gcp_queue_alert: %', sqlerrm;
  return null;
end
$$;

create trigger alert_on_registration after insert on public.gcp_registrations
  for each row execute function public.gcp_queue_alert('registration');
create trigger alert_on_inquiry after insert on public.gcp_inquiries
  for each row execute function public.gcp_queue_alert('message');

-- Each alert can be claimed once, so calling the email address by hand sends nothing
create function public.gcp_claim_alert(p_id uuid) returns text
language sql security definer set search_path = ''
as $$
  update public.gcp_alerts set sent_at = now()
  where id = p_id and sent_at is null and created_at > now() - interval '1 hour'
  returning kind;
$$;

revoke all on function public.gcp_queue_alert() from public, anon, authenticated;
revoke all on function public.gcp_claim_alert(uuid) from public, anon, authenticated;
grant execute on function public.gcp_claim_alert(uuid) to anon;

commit;
