-- Invitado: dirección de retiro y campaña. Los params nuevos tienen default: la llamada anterior sigue resolviendo.
drop function if exists public.create_guest_donation(uuid, uuid, text, text, text, text, numeric, text, text);

create function public.create_guest_donation(
  p_token uuid,
  p_institution_id uuid,
  p_delivery_method text,
  p_category text,
  p_name text,
  p_description text,
  p_amount numeric,
  p_attachment_url text,
  p_attachment_name text,
  p_campaign_id uuid default null,
  p_address text default null,
  p_province text default null,
  p_city text default null
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token public.guest_tokens%rowtype;
  v_donor_id uuid;
  v_donation_id bigint;
begin
  select * into v_token from public.guest_tokens where token = p_token for update;

  if not found then
    raise exception 'guest_token_not_found' using errcode = 'GT001';
  end if;
  if v_token.used_at is not null then
    raise exception 'guest_token_used' using errcode = 'GT002';
  end if;
  if v_token.expires_at <= now() then
    raise exception 'guest_token_expired' using errcode = 'GT003';
  end if;

  update public.guest_tokens set used_at = now() where id = v_token.id;

  insert into public.donors (name, lastname, email, phone, address, province, city, is_guest, user_id)
  values (v_token.name, v_token.lastname, v_token.email, v_token.phone, p_address, p_province, p_city, true, null)
  returning id into v_donor_id;

  insert into public.donations
    (donor_id, institution_id, campaign_id, status, delivery_method, category, name, description, amount,
     attachment_url, attachment_name)
  values
    (v_donor_id, p_institution_id, p_campaign_id, 'pending', p_delivery_method::public.delivery_method,
     p_category::public.donation_category, p_name, p_description, p_amount, p_attachment_url, p_attachment_name)
  returning id into v_donation_id;

  return v_donation_id;
end;
$$;

revoke execute on function public.create_guest_donation from public, anon, authenticated;
grant execute on function public.create_guest_donation to service_role;

-- Definer: mover las donaciones de invitado del mismo email requiere pasar por encima del RLS de donations.
create or replace function public.complete_donor_onboarding(
  p_name text,
  p_lastname text,
  p_dni integer,
  p_address text,
  p_province text,
  p_city text,
  p_phone text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_donor_id uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;

  insert into public.user_roles (user_id, role_id)
  select v_uid, id from public.roles where name = 'donor';

  insert into public.donors (name, lastname, dni, address, province, city, phone, user_id)
  values (p_name, p_lastname, p_dni, p_address, p_province, p_city, p_phone, v_uid)
  returning id into v_donor_id;

  update public.users set onboarding_complete = true where id = v_uid;

  select email into v_email from auth.users where id = v_uid;
  if v_email is not null then
    update public.donations
    set donor_id = v_donor_id
    where donor_id in (
      select id from public.donors
      where is_guest and user_id is null and lower(email) = lower(v_email)
    );

    delete from public.donors
    where is_guest and user_id is null and lower(email) = lower(v_email);
  end if;
end;
$$;

revoke all on function public.complete_donor_onboarding(text, text, integer, text, text, text, text) from public, anon;
grant execute on function public.complete_donor_onboarding(text, text, integer, text, text, text, text) to authenticated;
