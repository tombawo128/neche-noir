grant usage on schema private to authenticated;
grant execute on function private.is_barber_admin() to authenticated;

create or replace function public.is_barber_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.is_barber_admin();
$$;

revoke all on function public.is_barber_admin() from public, anon;
grant execute on function public.is_barber_admin() to authenticated;

comment on function public.is_barber_admin() is
  'Returns whether the current authenticated user is a barber administrator; does not grant admin privileges.';
