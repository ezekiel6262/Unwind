create or replace function public.index_request() returns void language sql set search_path='' as $$
 insert into public.index_queue(id) select net.http_get(
 url:='https://unwind.scionhub.xyz/api/index?size=10000', timeout_milliseconds:=55000);
$$;
