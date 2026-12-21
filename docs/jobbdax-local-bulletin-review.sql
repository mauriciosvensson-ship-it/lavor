-- JOBBDAX city bulletin board, REVIEW ONLY. Deployment needs moderation workflow, rules, and a retention schedule.
begin;
create table public.jobbdax_services (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check (kind in ('offer','job','tips','need')),
 title text not null check (char_length(btrim(title)) between 3 and 70),
 city text not null check (char_length(btrim(city)) between 2 and 80),
 description text not null check (char_length(btrim(description)) between 15 and 900),
 display_name text check (display_name is null or char_length(display_name) between 1 and 50),
 phone text check (phone is null or phone ~ '^\+?[0-9][0-9 ()-]{6,23}$'),
 contact_email text check (contact_email is null or (char_length(contact_email)<=100 and contact_email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,} (website is null or (char_length(website)<=200 and website like 'https://%')),
 status text not null default 'pending' check (status in ('pending','published','rejected','withdrawn')),
 created_at timestamptz not null default now(),
 published_at timestamptz,
 check (status <> 'published' or published_at is not null)
);
alter table public.jobbdax_services enable row level security;
revoke all on public.jobbdax_services from public, anon, authenticated;
grant select on public.jobbdax_services to authenticated;
grant insert (owner_id,kind,title,city,description,display_name,phone,contact_email,website) on public.jobbdax_services to authenticated;
create policy jds_read_own on public.jobbdax_services for select to authenticated using ((select auth.uid())=owner_id);
create policy jds_submit_own on public.jobbdax_services for insert to authenticated with check ((select auth.uid())=owner_id and status='pending' and published_at is null);
create index jobbdax_services_city_public on public.jobbdax_services(lower(btrim(city)), published_at desc) where status='published';
create index jobbdax_services_owner on public.jobbdax_services(owner_id,created_at desc);
create view public.jobbdax_service_public with (security_barrier=true) as
 select id,kind,title,city,lower(btrim(city)) as city_key,description,display_name,phone,contact_email,website,published_at
 from public.jobbdax_services where status='published' and published_at > statement_timestamp() - interval '30 days';
revoke all on public.jobbdax_service_public from public, anon, authenticated;
grant select on public.jobbdax_service_public to anon, authenticated;
create function public.jobbdax_withdraw_service(p_id uuid) returns void
language sql security definer set search_path = '' as $$
 update public.jobbdax_services set status='withdrawn'
 where id=p_id and owner_id=(select auth.uid()) and status in ('pending','published');
$$;
revoke all on function public.jobbdax_withdraw_service(uuid) from public, anon, authenticated;
grant execute on function public.jobbdax_withdraw_service(uuid) to authenticated;
commit;
)),
 website text check (website is null or (char_length(website)<=200 and website like 'https://%')),
 status text not null default 'pending' check (status in ('pending','published','rejected','withdrawn')),
 created_at timestamptz not null default now(),
 published_at timestamptz,
 check (status <> 'published' or published_at is not null)
);
alter table public.jobbdax_services enable row level security;
revoke all on public.jobbdax_services from public, anon, authenticated;
grant select on public.jobbdax_services to authenticated;
grant insert (owner_id,kind,title,city,description,display_name,phone,website) on public.jobbdax_services to authenticated;
create policy jds_read_own on public.jobbdax_services for select to authenticated using ((select auth.uid())=owner_id);
create policy jds_submit_own on public.jobbdax_services for insert to authenticated with check ((select auth.uid())=owner_id and status='pending' and published_at is null);
create index jobbdax_services_city_public on public.jobbdax_services(lower(btrim(city)), published_at desc) where status='published';
create index jobbdax_services_owner on public.jobbdax_services(owner_id,created_at desc);
create view public.jobbdax_service_public with (security_barrier=true) as
 select id,kind,title,city,lower(btrim(city)) as city_key,description,display_name,phone,website,published_at
 from public.jobbdax_services where status='published' and published_at > statement_timestamp() - interval '30 days';
revoke all on public.jobbdax_service_public from public, anon, authenticated;
grant select on public.jobbdax_service_public to anon, authenticated;
create function public.jobbdax_withdraw_service(p_id uuid) returns void
language sql security definer set search_path = '' as $$
 update public.jobbdax_services set status='withdrawn'
 where id=p_id and owner_id=(select auth.uid()) and status in ('pending','published');
$$;
revoke all on function public.jobbdax_withdraw_service(uuid) from public, anon, authenticated;
grant execute on function public.jobbdax_withdraw_service(uuid) to authenticated;
commit;
