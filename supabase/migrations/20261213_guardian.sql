create extension if not exists pg_net;
create table public.guardian_monitors(
 token_hash text primary key,
 wallet text not null,
 rules jsonb not null,
 state jsonb,
 last_attempt timestamptz,
 failed boolean not null default false,
 next_check timestamptz not null default now(),
 expires timestamptz not null default now()+interval '7 days',
 ticket uuid unique
);
alter table public.guardian_monitors enable row level security;
revoke all on public.guardian_monitors from public, anon, authenticated;
grant select,insert,update,delete on public.guardian_monitors to service_role;

create function public.guardian_capacity() returns trigger language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(228095);
 if (select count(*) from public.guardian_monitors where expires>now())>=10 then
   raise exception 'Monitor capacity reached';
 end if;
 return new;
end $$;
revoke all on function public.guardian_capacity() from public, anon, authenticated;
create trigger guardian_capacity before insert on public.guardian_monitors for each row execute function public.guardian_capacity();

-- Only the scheduler can mint short-lived job tickets. Never queue a database key.
create function public.guardian_tick() returns void language plpgsql set search_path='' as $$
declare job uuid;
begin
 delete from public.guardian_monitors where expires<=now();
 update public.guardian_monitors set ticket=gen_random_uuid(), last_attempt=now(), next_check=now()+interval '6 hours', failed=true
 where token_hash=(select token_hash from public.guardian_monitors where next_check<=now() order by next_check limit 1 for update skip locked)
 returning ticket into job;
 if job is not null then
 perform net.http_post(url:='https://qolpbeautycbdfoyahxb.supabase.co/functions/v1/guardian',
 body:=jsonb_build_object('action','sample','ticket',job),timeout_milliseconds:=55000);
 end if;
end $$;
revoke all on function public.guardian_tick() from public, anon, authenticated;
select cron.schedule('unwind-guardian','*/5 * * * *','select public.guardian_tick()');
