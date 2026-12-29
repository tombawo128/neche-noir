-- NECHE NOIR booking backend: exact slots, 2-hour service + 30-minute travel buffer.
alter table public.bookings
  add column if not exists appointment_start timestamptz,
  add column if not exists appointment_end timestamptz;

create or replace function public.set_booking_end_time()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.appointment_end := new.appointment_start + interval '2 hours 30 minutes';
  return new;
end;
$$;

drop trigger if exists set_booking_end_time on public.bookings;
create trigger set_booking_end_time
before insert or update of appointment_start on public.bookings
for each row execute function public.set_booking_end_time();

create index if not exists bookings_appointment_start_idx
  on public.bookings (appointment_start)
  where status in ('pending', 'confirmed');

drop policy if exists "Visitors can submit pending bookings" on public.bookings;
drop policy if exists "Customers can submit their own pending bookings" on public.bookings;

create or replace function public.request_booking(
  p_customer_name text,
  p_phone text,
  p_appointment_start timestamptz,
  p_location text,
  p_notes text default null
)
returns public.bookings
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_booking public.bookings;
  v_local_time time;
  v_preferred_time text;
begin
  if p_customer_name is null or char_length(btrim(p_customer_name)) not between 2 and 100 then
    raise exception 'Enter a valid name (2–100 characters).' using errcode = '22023';
  end if;
  if p_phone is null or char_length(btrim(p_phone)) not between 7 and 25 then
    raise exception 'Enter a valid phone number.' using errcode = '22023';
  end if;
  if p_location is null or char_length(btrim(p_location)) not between 3 and 250 then
    raise exception 'Enter a valid appointment location.' using errcode = '22023';
  end if;
  if p_notes is not null and char_length(p_notes) > 1000 then
    raise exception 'Additional details must be 1,000 characters or fewer.' using errcode = '22023';
  end if;
  if p_appointment_start is null or p_appointment_start <= now() then
    raise exception 'Choose a future appointment time.' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(
    hashtext('neche-noir-booking:' || (p_appointment_start at time zone 'Africa/Kigali')::date::text)
  );

  if exists (
    select 1 from public.bookings b
    where b.status in ('pending', 'confirmed')
      and b.appointment_start is not null
      and b.appointment_start < p_appointment_start + interval '2 hours 30 minutes'
      and b.appointment_end > p_appointment_start
  ) then
    raise exception 'That time is no longer available. Please choose another slot.' using errcode = '23P01';
  end if;

  v_local_time := (p_appointment_start at time zone 'Africa/Kigali')::time;
  v_preferred_time := case
    when extract(hour from v_local_time) < 12 then 'Morning'
    when extract(hour from v_local_time) < 17 then 'Afternoon'
    else 'Evening'
  end;

  insert into public.bookings (
    customer_name, phone, preferred_date, preferred_time, appointment_start,
    location, notes, status, user_id
  ) values (
    btrim(p_customer_name), btrim(p_phone),
    (p_appointment_start at time zone 'Africa/Kigali')::date,
    v_preferred_time, p_appointment_start,
    btrim(p_location), nullif(btrim(coalesce(p_notes, '')), ''),
    'pending', auth.uid()
  ) returning * into v_booking;

  return v_booking;
end;
$$;

revoke all on function public.request_booking(text, text, timestamptz, text, text) from public;
grant execute on function public.request_booking(text, text, timestamptz, text, text) to anon, authenticated;

comment on function public.request_booking(text, text, timestamptz, text, text)
  is 'Creates a pending barber appointment, reserving 2 hours 30 minutes and rejecting overlapping pending or confirmed bookings.';