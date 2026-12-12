create table public.liquidity_passports (
 nonce uuid primary key,
 wallet text not null,
 statement text not null,
 snapshot jsonb not null,
 single_use boolean not null,
 sign_before timestamptz not null,
 expires timestamptz not null,
 signature text,
 link_hash text unique,
 opened boolean not null default false
);
alter table public.liquidity_passports enable row level security;
revoke all on public.liquidity_passports from public,anon,authenticated;
grant select,insert,update,delete on public.liquidity_passports to service_role;
create extension if not exists pg_cron;
select cron.schedule('purge-expired-passports','*/10 * * * *',
 $$delete from public.liquidity_passports where expires<=now() or (signature is null and sign_before<=now()) or (single_use and opened)$$);
