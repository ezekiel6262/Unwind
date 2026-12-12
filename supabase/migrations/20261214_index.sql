-- Read-only public samples. Only the scheduler writes, from a fixed origin.
create table public.index_samples (
 sampled bigint primary key, recovery jsonb not null
);
alter table public.index_samples enable row level security;
revoke all on public.index_samples from public, anon, authenticated;
grant select on public.index_samples to anon,authenticated;
create policy read_samples on public.index_samples for select to anon,authenticated using (true);

create table public.index_queue (id bigint primary key, queued timestamptz default now());
alter table public.index_queue enable row level security;
revoke all on public.index_queue from public,anon,authenticated;

create function public.index_request() returns void language sql set search_path='' as $$
 insert into public.index_queue(id) select net.http_get(
 url:='https://unwind-ten.vercel.app/api/index?size=10000', timeout_milliseconds:=55000);
$$;
create function public.index_collect() returns void language plpgsql set search_path='' as $$
declare payload jsonb;
begin
 delete from public.index_samples where sampled < extract(epoch from now()-interval '7 days')*1000;
 delete from public.index_queue where queued < now()-interval '15 minutes';
 for payload in select r.content::jsonb from net._http_response r join public.index_queue q using(id)
 where r.status_code=200 and r.content_type like 'application/json%' loop
 if payload->>'size'='10000' then
 insert into public.index_samples
 select (payload->>'time')::bigint,jsonb_object_agg(item->>'mint',item->'kept')
 from jsonb_array_elements(payload->'rows') item
 where item->>'status'='quoted' and jsonb_typeof(item->'kept')='number'
 having count(*)>0 on conflict do nothing;
 end if;
 end loop;
 delete from public.index_queue q using net._http_response r where q.id=r.id;
end $$;
revoke all on function public.index_request(), public.index_collect() from public,anon,authenticated;
select cron.schedule('unwind-index-hourly','7 * * * *','select public.index_request()');
select cron.schedule('unwind-index-store','9 * * * *','select public.index_collect()');
select public.index_request();
