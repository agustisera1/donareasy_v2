-- Roles de referencia: en la nube se cargaron a mano, una base nueva (Supabase local) no los tiene.
insert into public.roles (name)
select r.name
from (values ('donor'), ('institution')) as r(name)
where not exists (select 1 from public.roles where roles.name = r.name);
