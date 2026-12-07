-- Categorías excluyentes: reemplaza donation_type (sin ADD VALUE: un valor nuevo no se usa en la misma
-- transacción y además se quita 'supplies'). Ref: PG docs, ALTER TYPE → Notes.
create type public.donation_category as enum (
  'food', 'clothing', 'hygiene', 'school', 'health', 'household', 'toys', 'other'
);

drop function public.donation_metrics(uuid, uuid);

alter table public.donations alter column category drop default;

alter table public.donations
  alter column category type public.donation_category using (
    case
      when category::text <> 'supplies' then category::text
      when name ilike any (array['%higien%', '%pañal%', '%limpie%']) then 'hygiene'
      when name ilike any (array['%útil%', '%escolar%', '%libro%']) then 'school'
      else 'other'
    end
  )::public.donation_category;

alter table public.donations
  alter column category set default 'other'::public.donation_category;

alter table public.campaigns
  alter column category type public.donation_category using (
    case
      when category::text <> 'supplies' then category::text
      when type ilike any (array['%higien%', '%pañal%', '%limpie%']) then 'hygiene'
      when type ilike any (array['%útil%', '%escolar%', '%libro%']) then 'school'
      else 'other'
    end
  )::public.donation_category;

drop type public.donation_type;

-- Cualquiera ve los conteos; los montos solo vuelven si quien llama es la institución dueña.
create function public.donation_metrics(p_institution_id uuid, p_campaign_id uuid default null)
returns table (
  status text,
  category public.donation_category,
  delivery_method public.delivery_type,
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
