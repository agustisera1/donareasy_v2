alter table public.institutions add column image_url text;

-- Mismos topes que `donations`: la institución sube su imagen con una URL firmada.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('institutions', 'institutions', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Carpeta por usuario: en el onboarding la institución todavía no existe. La lectura es pública por URL.
create policy "institutions bucket: sube la propia" on storage.objects for insert to authenticated
with check (
  bucket_id = 'institutions'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Onboarding con foto opcional: el param nuevo tiene default, la llamada anterior sigue resolviendo.
drop function if exists public.complete_institution_onboarding(text, text, text, text, text, text, date, text, text);

create function public.complete_institution_onboarding(
  p_name text,
  p_director text,
  p_address text,
  p_province text,
  p_city text,
  p_phone text,
  p_foundation_date date,
  p_bank text,
  p_lore text,
  p_image_url text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.user_roles (user_id, role_id)
  select auth.uid(), id from public.roles where name = 'institution';

  insert into public.institutions
    (name, director, address, province, city, phone, foundation_date, bank, lore, image_url, user_id)
  values
    (p_name, p_director, p_address, p_province, p_city, p_phone, p_foundation_date, p_bank, p_lore,
     p_image_url, auth.uid());

  update public.users set onboarding_complete = true where id = auth.uid();
end;
$$;

revoke all on function public.complete_institution_onboarding(text, text, text, text, text, text, date, text, text, text) from public, anon;
grant execute on function public.complete_institution_onboarding(text, text, text, text, text, text, date, text, text, text) to authenticated;

-- Las policies de `donations` se habían creado desde Studio: se versionan acá con el mismo alcance.
drop policy if exists "Give access to a file to user pmx3q9_0" on storage.objects;
drop policy if exists "Give access to a file to user pmx3q9_1" on storage.objects;
drop policy if exists "Give access to a file to user pmx3q9_2" on storage.objects;
drop policy if exists "Give access to a file to user pmx3q9_3" on storage.objects;

create policy "donations bucket: lectura" on storage.objects for select to authenticated
using (bucket_id = 'donations');
create policy "donations bucket: sube" on storage.objects for insert to authenticated
with check (bucket_id = 'donations');
create policy "donations bucket: actualiza" on storage.objects for update to authenticated
using (bucket_id = 'donations');
create policy "donations bucket: borra" on storage.objects for delete to authenticated
using (bucket_id = 'donations');
