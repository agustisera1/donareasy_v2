-- institution_kpis sin monthly: el inicio de la institución ya no muestra los últimos 6 meses.
create or replace function public.institution_kpis(p_institution_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with d as (
    select * from public.donations where institution_id = p_institution_id
  )
  select jsonb_build_object(
    'response_hours', (
      select percentile_cont(0.5) within group (
        order by (extract(epoch from coalesce(date_accepted, date_cancelled) - date_created) / 3600)::float8
      )
      from d
      where coalesce(date_accepted, date_cancelled) is not null
    ),
    'delivery_hours', (
      select percentile_cont(0.5) within group (
        order by (extract(epoch from dellivered_date - date_accepted) / 3600)::float8
      )
      from d
      where dellivered_date is not null and date_accepted is not null
    ),
    'stale_pending', (
      select count(*) from d where status = 'pending' and date_created < now() - interval '7 days'
    ),
    'donors', (select count(distinct donor_id) from d),
    'recurring_donors', (
      select count(*) from (select donor_id from d group by donor_id having count(*) >= 2) r
    )
  )
$$;

revoke execute on function public.institution_kpis from public, anon;
grant execute on function public.institution_kpis to authenticated;
