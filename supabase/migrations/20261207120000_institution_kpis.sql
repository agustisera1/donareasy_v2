-- KPIs de gestión de una institución. Misma regla que donation_metrics: cualquiera ve los
-- conteos y tiempos; los montos solo vuelven si quien llama es la institución dueña.
create or replace function public.institution_kpis(p_institution_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with d as (
    select * from public.donations where institution_id = p_institution_id
  ),
  months as (
    select generate_series(
      date_trunc('month', now(), 'America/Argentina/Buenos_Aires') - interval '5 months',
      date_trunc('month', now(), 'America/Argentina/Buenos_Aires'),
      interval '1 month'
    ) as month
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
    ),
    'monthly', (
      select jsonb_agg(
        jsonb_build_object(
          'month', to_char(s.month at time zone 'America/Argentina/Buenos_Aires', 'YYYY-MM'),
          'donations', s.donations,
          'amount', case when p_institution_id = (select private.current_institution_id()) then s.amount end
        )
        order by s.month
      )
      from (
        select
          m.month,
          count(d.id) as donations,
          coalesce(sum(d.amount) filter (where d.status in ('accepted', 'delivered')), 0) as amount
        from months m
        left join d on date_trunc('month', d.date_created, 'America/Argentina/Buenos_Aires') = m.month
        group by m.month
      ) s
    ),
    'top_campaigns', (
      select coalesce(jsonb_agg(t order by t.donations desc), '[]'::jsonb)
      from (
        select
          c.id,
          c.type as name,
          c.goal,
          count(*) as donations,
          count(*) filter (where d.status in ('accepted', 'delivered')) as received
        from d
        join public.campaigns c on c.id = d.campaign_id
        where d.status <> 'rejected'
        group by c.id
        order by donations desc
        limit 5
      ) t
    )
  )
$$;

revoke execute on function public.institution_kpis from public, anon;
grant execute on function public.institution_kpis to authenticated;
