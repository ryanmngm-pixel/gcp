begin;

-- Trip registrations from /volunteer. Answers are stored as an ordered list of
-- [question, answer] pairs so the Studio can show them exactly as asked.
create table public.gcp_registrations (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 1 and 200),
  email text not null check (length(email) between 3 and 254),
  answers jsonb not null check (jsonb_typeof(answers) = 'array' and pg_column_size(answers) < 200000)
);

alter table public.gcp_registrations enable row level security;
revoke all on public.gcp_registrations from public, anon, authenticated;
grant select on public.gcp_registrations to authenticated;
create index gcp_registrations_email_time on public.gcp_registrations (email, created_at desc);
create policy editor_reads_registrations on public.gcp_registrations
  for select to authenticated
  using (exists (select 1 from public.gcp_editors where user_id = (select auth.uid())));

create function public.gcp_submit_registration(
  p_id uuid, p_name text, p_email text, p_answers jsonb, p_website text
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  sender_email text := lower(btrim(coalesce(p_email, '')));
begin
  if coalesce(p_website, '') <> '' then return; end if;
  if sender_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or btrim(coalesce(p_name, '')) = ''
     or jsonb_typeof(p_answers) is distinct from 'array'
     or jsonb_array_length(p_answers) > 400 then
    raise exception 'Invalid registration' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('gcp-registration:' || sender_email, 0));
  if (select count(*) from public.gcp_registrations
      where email = sender_email and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Too many submissions' using errcode = 'P0001';
  end if;

  insert into public.gcp_registrations (id, name, email, answers)
  values (p_id, btrim(p_name), sender_email, p_answers);
end
$$;

revoke all on function public.gcp_submit_registration(uuid,text,text,jsonb,text) from public;
grant execute on function public.gcp_submit_registration(uuid,text,text,jsonb,text) to anon, authenticated;

-- Passport copies and signatures. Private: visitors can only add files into a
-- fresh registration folder; only Studio editors can open them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gcp-registrations', 'gcp-registrations', false, 10485760,
        array['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp', 'application/pdf']);

create policy visitors_upload_registration_files on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'gcp-registrations'
    and (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and array_length(storage.foldername(name), 1) = 1
  );

create policy editors_read_registration_files on storage.objects
  for select to authenticated
  using (
    bucket_id = 'gcp-registrations'
    and exists (select 1 from public.gcp_editors where user_id = (select auth.uid()))
  );

commit;
