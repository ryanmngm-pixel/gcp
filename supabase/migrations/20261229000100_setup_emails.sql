begin;

-- Sends the Studio setup email. Supabase's own mail only reaches the project's team, so Auth calls
-- gcp_send_setup_email instead (Send Email hook), which pings mngmstudios.com like the form alerts do.
-- Only addresses an owner has added get one; for anyone else it quietly does nothing.
create table public.gcp_setup_emails (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  token_hash text not null,
  action text not null,
  redirect_to text not null,
  created_at timestamptz not null default now()
);
alter table public.gcp_setup_emails enable row level security;
revoke all on public.gcp_setup_emails from public, anon, authenticated;

create function public.gcp_send_setup_email(event jsonb) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  target_email text := lower(event->'user'->>'email');
  link jsonb := event->'email_data';
  setup_id uuid;
begin
  delete from public.gcp_setup_emails where created_at < now() - interval '1 hour';
  if link->>'email_action_type' not in ('signup', 'magiclink', 'recovery', 'invite')
     or not exists (select 1 from public.gcp_studio_access where email = target_email) then
    return '{}'::jsonb;
  end if;
  insert into public.gcp_setup_emails (email, token_hash, action, redirect_to)
  values (target_email, link->>'token_hash', link->>'email_action_type', link->>'redirect_to')
  returning id into setup_id;
  perform net.http_post(
    url := 'https://www.mngmstudios.com/api/gcp-setup',
    body := jsonb_build_object('id', setup_id),
    timeout_milliseconds := 15000
  );
  return '{}'::jsonb;
end
$$;

-- Hands the link over once, to whoever holds the random id (only ever sent to mngmstudios.com), and forgets it
create function public.gcp_claim_setup_email(p_id uuid) returns jsonb
language sql security definer set search_path = ''
as $$
  delete from public.gcp_setup_emails
  where id = p_id and created_at > now() - interval '10 minutes'
  returning jsonb_build_object('email', email, 'token_hash', token_hash, 'action', action, 'redirect_to', redirect_to);
$$;

revoke all on function public.gcp_send_setup_email(jsonb) from public, anon, authenticated;
revoke all on function public.gcp_claim_setup_email(uuid) from public, anon, authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.gcp_send_setup_email(jsonb) to supabase_auth_admin;
grant execute on function public.gcp_claim_setup_email(uuid) to anon;

commit;
