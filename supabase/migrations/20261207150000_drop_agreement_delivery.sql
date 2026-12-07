-- Se quita 'agreement': un valor no se puede borrar de un enum, se reemplaza el tipo (PG docs, ALTER TYPE).
-- Las donaciones con 'agreement' pasan a 'shipment'.
create type public.delivery_method as enum ('pickup', 'shipment', 'transfer');

drop function public.donation_metrics(uuid, uuid);

alter table public.donations alter column delivery_method drop default;

alter table public.donations
  alter column delivery_method type public.delivery_method using (
    case when delivery_method::text = 'agreement' then 'shipment' else delivery_method::text end
  )::public.delivery_method;

drop type public.delivery_type;

-- Cualquiera ve los conteos; los montos solo vuelven si quien llama es la institución dueña.
create function public.donation_metrics(p_institution_id uuid, p_campaign_id uuid default null)
returns table (
  status text,
  category public.donation_category,
  delivery_method public.delivery_method,
  is_money boolean,
  donations bigint,
  amount numeric
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    d.status,
    d.category,
    d.delivery_method,
    d.amount is not null,
    count(*),
    case
      when p_institution_id = (select private.current_institution_id())
        then coalesce(sum(d.amount), 0)
    end
  from public.donations d
  where d.institution_id = p_institution_id
    and (p_campaign_id is null or d.campaign_id = p_campaign_id)
  group by 1, 2, 3, 4
$$;

revoke execute on function public.donation_metrics from public, anon;
grant execute on function public.donation_metrics to authenticated;

create or replace function public.create_guest_donation(
  p_token uuid,
  p_institution_id uuid,
  p_delivery_method text,
  p_category text,
  p_name text,
  p_description text,
  p_amount numeric,
  p_attachment_url text,
  p_attachment_name text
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

  insert into public.donors (name, lastname, email, phone, is_guest, user_id)
  values (v_token.name, v_token.lastname, v_token.email, v_token.phone, true, null)
  returning id into v_donor_id;

  insert into public.donations
    (donor_id, institution_id, status, delivery_method, category, name, description, amount,
     attachment_url, attachment_name)
  values
    (v_donor_id, p_institution_id, 'pending', p_delivery_method::public.delivery_method, p_category::public.donation_category, p_name, p_description,
     p_amount, p_attachment_url, p_attachment_name)
  returning id into v_donation_id;

  return v_donation_id;
end;
$$;

revoke execute on function public.create_guest_donation from public, anon, authenticated;
grant execute on function public.create_guest_donation to service_role;
