alter table public.index_samples add column prices jsonb;
create or replace function public.index_collect() returns void language plpgsql set search_path='' as $$
declare payload jsonb;
begin
 delete from public.index_samples where sampled < extract(epoch from now()-interval '7 days')*1000;
 delete from public.index_queue where queued < now()-interval '15 minutes';
 for payload in select r.content::jsonb from net._http_response r join public.index_queue q using(id)
 where r.status_code=200 and r.content_type like 'application/json%' loop
 if payload->>'size'='10000' then
 insert into public.index_samples(sampled,recovery,prices)
 select (payload->>'time')::bigint,jsonb_object_agg(item->>'mint',item->'kept'),jsonb_object_agg(item->>'mint',item->'price')
 from jsonb_array_elements(payload->'rows') item
 where item->>'status'='quoted' and jsonb_typeof(item->'kept')='number'
 having count(*)>0 on conflict do nothing;
 end if;
 end loop;
 delete from public.index_queue q using net._http_response r where q.id=r.id;
end $$;
