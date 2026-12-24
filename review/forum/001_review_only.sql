-- JOBBDAX member discussion board. REVIEW ONLY: do not run against production.
-- Use a separate staging Supabase project and verified test accounts first.
begin;
create schema jd_forum_private;
revoke all on schema jd_forum_private from public, anon, authenticated;
create table jd_forum_private.members (
 user_id uuid primary key references auth.users(id) on delete cascade,
 alias text not null unique default ('Medlem-'||substr(replace(gen_random_uuid()::text,'-',''),1,12))
);
create table jd_forum_private.moderators (user_id uuid primary key references auth.users(id) on delete cascade);
create table jd_forum_private.posts (
 id uuid primary key default gen_random_uuid(), author_id uuid not null references auth.users(id) on delete cascade,
 parent_id uuid references jd_forum_private.posts(id) on delete cascade,
 title text check(title is null or char_length(title) between 4 and 100), body text not null check(char_length(body) between 5 and 2500),
 state text not null default 'private' check(state in ('private','pending','approved','rejected','removed')),
 locked boolean not null default false, created_at timestamptz not null default now(), reviewed_at timestamptz,
 check ((parent_id is null and title is not null) or (parent_id is not null and title is null)),
 check(parent_id is null or state <> 'private')
);
create index jd_posts_feed on jd_forum_private.posts(state,parent_id,created_at desc);
create index jd_posts_owner on jd_forum_private.posts(author_id,created_at desc);
create table jd_forum_private.reports (
 post_id uuid not null references jd_forum_private.posts(id) on delete cascade,
 reporter_id uuid not null references auth.users(id) on delete cascade,
 reason text not null check(reason in ('spam','harassment','personal','other')),
 created_at timestamptz not null default now(), handled_at timestamptz,
 primary key(post_id,reporter_id)
);
create table jd_forum_private.blocks(
 user_id uuid not null references auth.users(id) on delete cascade,
 blocked_id uuid not null references auth.users(id) on delete cascade,
 primary key(user_id,blocked_id),check(user_id<>blocked_id)
);
create table jd_forum_private.activity(
 user_id uuid not null references auth.users(id) on delete cascade,
 happened_at timestamptz not null default now()
);
create index jd_forum_activity_user on jd_forum_private.activity(user_id,happened_at);
alter table jd_forum_private.members enable row level security;
alter table jd_forum_private.moderators enable row level security;
alter table jd_forum_private.posts enable row level security;
alter table jd_forum_private.reports enable row level security;
alter table jd_forum_private.blocks enable row level security;
alter table jd_forum_private.activity enable row level security;
-- Defense in depth: no direct table grants or client RLS policies. Controlled RPCs only.
revoke all on all tables in schema jd_forum_private from public,anon,authenticated;
create function jd_forum_private.member() returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or not exists(select 1 from auth.users a where a.id=u and a.email is not null and a.email_confirmed_at is not null) then
  raise exception 'Bekräfta ditt konto först' using errcode='42501';
 end if;
 return u;
end $$;
create function jd_forum_private.rate(u uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,0));
 delete from jd_forum_private.activity where user_id=u and happened_at<now()-interval '1 day';
 if (select count(*) from jd_forum_private.activity where user_id=u and happened_at>=now()-interval '10 minutes')>=8 then raise exception 'Vänta innan du försöker igen' using errcode='P0001';end if;
 if (select count(*) from jd_forum_private.activity where user_id=u)>=30 then raise exception 'Dagens gräns är nådd' using errcode='P0001';end if;
 insert into jd_forum_private.activity(user_id) values(u);
end $$;
create function jd_forum_private.moderator(u uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from jd_forum_private.moderators where user_id=u)
$$;
create function public.jd_forum_create(p_title text,p_body text,p_share boolean default false,p_parent uuid default null) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=jd_forum_private.member();out_id uuid;target jd_forum_private.posts%rowtype;
begin
 perform jd_forum_private.rate(u);
 if char_length(trim(coalesce(p_body,''))) not between 5 and 2500 then raise exception 'Felaktig text';end if;
 if p_parent is null then
  if char_length(trim(coalesce(p_title,''))) not between 4 and 100 then raise exception 'Felaktig rubrik';end if;
 else
  select * into target from jd_forum_private.posts where id=p_parent for update;
  if not found or target.parent_id is not null or target.state<>'approved' or target.locked or p_share is not true then raise exception 'Tråden går inte att besvara';end if;
  if exists(select 1 from jd_forum_private.blocks where (user_id=u and blocked_id=target.author_id) or (user_id=target.author_id and blocked_id=u)) then raise exception 'Tråden går inte att besvara';end if;
 end if;
 insert into jd_forum_private.members(user_id) values(u) on conflict(user_id) do nothing;
 insert into jd_forum_private.posts(author_id,parent_id,title,body,state)
 values(u,p_parent,case when p_parent is null then trim(p_title) end,trim(p_body),case when p_share is true then 'pending' else 'private' end) returning id into out_id;
 return out_id;
end $$;
create function public.jd_forum_share(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=jd_forum_private.member();
begin
 perform jd_forum_private.rate(u);
 update jd_forum_private.posts set state='pending' where id=p_id and author_id=u and parent_id is null and state='private';
 if not found then raise exception 'Inlägget går inte att dela';end if;
end $$;
create function public.jd_forum_delete(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=jd_forum_private.member();
begin
 -- Do not erase other members' replies when author deletes a community thread:
 -- clear its content, then hide the thread & its replies from community feed.
 update jd_forum_private.posts set state='removed',body='Borttaget inlägg',title=case when parent_id is null then 'Borttaget inlägg' end,locked=true where id=p_id and author_id=u and state<>'removed';
 if not found then raise exception 'Inlägget går inte att ta bort';end if;
end $$;
create function public.jd_forum_read(p_view text default 'feed', p_parent uuid default null, p_before timestamptz default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=jd_forum_private.member();is_mod boolean:=jd_forum_private.moderator(u);result jsonb;
begin
 if p_view not in ('feed','own','queue') or (p_view='queue' and not is_mod) then raise exception 'Åtkomst nekad' using errcode='42501';end if;
 select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc),'[]'::jsonb) into result from (
 select p.id,p.parent_id,p.title,p.body,p.state,p.locked,p.created_at,m.alias,(p.author_id=u) as mine,
 case when is_mod and p_view='queue' then (select count(*) from jd_forum_private.reports r where r.post_id=p.id and r.handled_at is null) else null end as report_count,
 case when is_mod and p_view='queue' then (select coalesce(jsonb_agg(distinct r.reason),'[]'::jsonb) from jd_forum_private.reports r where r.post_id=p.id and r.handled_at is null) else null end as report_reasons
 from jd_forum_private.posts p join jd_forum_private.members m on p.author_id=m.user_id
 where (p_before is null or p.created_at<p_before) and (
   (p_view='own' and p.author_id=u and p.state<>'removed')
   or (p_view='queue' and (p.state='pending' or (p.state='approved' and exists(select 1 from jd_forum_private.reports r where r.post_id=p.id and r.handled_at is null))))
   or (p_view='feed' and p.state='approved' and p.parent_id is not distinct from p_parent
      and (p.parent_id is null or exists(select 1 from jd_forum_private.posts t where t.id=p.parent_id and t.state='approved'))
      and not exists(select 1 from jd_forum_private.blocks b where (b.user_id=u and b.blocked_id=p.author_id) or (b.user_id=p.author_id and b.blocked_id=u))
      and (p.parent_id is null or not exists(select 1 from jd_forum_private.posts t join jd_forum_private.blocks b on ((b.user_id=u and b.blocked_id=t.author_id) or (b.user_id=t.author_id and b.blocked_id=u)) where t.id=p.parent_id)))
 ) order by p.created_at desc limit 50
 ) x;
 return jsonb_build_object('posts',result,'moderator',is_mod);
end $$;
create function public.jd_forum_report(p_id uuid,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=jd_forum_private.member();
begin
 perform jd_forum_private.rate(u);
 if p_reason not in ('spam','harassment','personal','other') or not exists(select 1 from jd_forum_private.posts p where p.id=p_id and p.state='approved' and p.author_id<>u and (p.parent_id is null or exists(select 1 from jd_forum_private.posts t where t.id=p.parent_id and t.state='approved'))) then raise exception 'Kan inte rapportera inlägget';end if;
 insert into jd_forum_private.reports(post_id,reporter_id,reason) values(p_id,u,p_reason) on conflict(post_id,reporter_id) do nothing;
end $$;
create function public.jd_forum_block(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=jd_forum_private.member();a uuid;
begin
 perform jd_forum_private.rate(u);
 select author_id into a from jd_forum_private.posts p where p.id=p_id and p.state='approved' and (p.parent_id is null or exists(select 1 from jd_forum_private.posts t where t.id=p.parent_id and t.state='approved'));
 if a is null or a=u then raise exception 'Medlemmen går inte att blockera';end if;
 insert into jd_forum_private.blocks(user_id,blocked_id) values(u,a) on conflict do nothing;
end $$;
create function public.jd_forum_moderate(p_id uuid,p_action text) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=jd_forum_private.member();p jd_forum_private.posts%rowtype;t jd_forum_private.posts%rowtype;
begin
 if not jd_forum_private.moderator(u) then raise exception 'Åtkomst nekad' using errcode='42501';end if;
 select * into p from jd_forum_private.posts where id=p_id for update;
 if not found or p.state not in ('pending','approved') then raise exception 'Inlägget går inte att granska';end if;
 if p_action='approve' and p.state='pending' then
  if p.parent_id is not null then select * into t from jd_forum_private.posts where id=p.parent_id for update;if not found or t.state<>'approved' or t.locked then raise exception 'Tråden går inte att öppna';end if;end if;
  update jd_forum_private.posts set state='approved',reviewed_at=now() where id=p_id;
 elsif p_action='reject' and p.state='pending' then update jd_forum_private.posts set state='rejected',reviewed_at=now() where id=p_id;
 elsif p_action='remove' then update jd_forum_private.posts set state='removed',locked=true,reviewed_at=now(),body='Borttaget av moderator',title=case when parent_id is null then 'Borttaget inlägg' end where id=p_id;
 elsif p_action='lock' and p.parent_id is null and p.state='approved' then update jd_forum_private.posts set locked=true where id=p_id;
 elsif p_action='dismiss-reports' and p.state='approved' then null;
 else raise exception 'Ogiltig granskningsåtgärd';end if;
 update jd_forum_private.reports set handled_at=now() where post_id=p_id and handled_at is null;
end $$;
create function public.jd_forum_block_list() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=jd_forum_private.member();out_list jsonb;
begin
 select coalesce(jsonb_agg(m.alias order by m.alias),'[]'::jsonb) into out_list from jd_forum_private.blocks b join jd_forum_private.members m on m.user_id=b.blocked_id where b.user_id=u;
 return out_list;
end $$;
create function public.jd_forum_unblock(p_alias text) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=jd_forum_private.member();
begin
 perform jd_forum_private.rate(u);
 delete from jd_forum_private.blocks b using jd_forum_private.members m where b.user_id=u and b.blocked_id=m.user_id and m.alias=p_alias;
end $$;
revoke all on all functions in schema jd_forum_private from public,anon,authenticated;
revoke all on function public.jd_forum_create(text,text,boolean,uuid),public.jd_forum_share(uuid),public.jd_forum_delete(uuid),public.jd_forum_read(text,uuid,timestamptz),public.jd_forum_report(uuid,text),public.jd_forum_block(uuid),public.jd_forum_moderate(uuid,text),public.jd_forum_block_list(),public.jd_forum_unblock(text) from public,anon,authenticated;
grant execute on function public.jd_forum_create(text,text,boolean,uuid),public.jd_forum_share(uuid),public.jd_forum_delete(uuid),public.jd_forum_read(text,uuid,timestamptz),public.jd_forum_report(uuid,text),public.jd_forum_block(uuid),public.jd_forum_moderate(uuid,text),public.jd_forum_block_list(),public.jd_forum_unblock(text) to authenticated;
commit;
