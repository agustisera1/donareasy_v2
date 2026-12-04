-- Campañas: qué categoría piden y cuántas donaciones aceptadas buscan reunir.
alter table public.campaigns
  add column if not exists category public.donation_type,
  add column if not exists goal integer;

update public.campaigns
set category = case
      when type ilike '%aliment%' then 'food'
      when type ilike any (array['%ropa%', '%calzado%', '%abrigo%']) then 'clothing'
      when type ilike any (array['%útil%', '%higiene%', '%material%']) then 'supplies'
      else 'other'
    end::public.donation_type
where category is null;

update public.campaigns set goal = 10 where goal is null;

alter table public.campaigns
  alter column category set not null,
  alter column goal set not null,
  add constraint campaigns_goal_positive check (goal > 0);

-- Avance de cada campaña. Definer: el donante no ve por RLS las donaciones de otros, solo los conteos.
create or replace function public.campaign_progress()
returns table (campaign_id uuid, received bigint, recent bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select
    d.campaign_id,
    count(*) filter (where d.status in ('accepted', 'delivered')),
    count(*) filter (where d.status <> 'rejected' and d.date_created >= now() - interval '14 days')
  from public.donations d
  where d.campaign_id is not null
  group by d.campaign_id
$$;

revoke execute on function public.campaign_progress from public, anon;
grant execute on function public.campaign_progress to authenticated;
