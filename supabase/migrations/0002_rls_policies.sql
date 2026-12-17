-- RepetitorTap Row-Level Security (RLS) Policies & Storage Setup

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.cities enable row level security;
alter table public.districts enable row level security;
alter table public.metro_stations enable row level security;
alter table public.class_levels enable row level security;
alter table public.tutor_profiles enable row level security;
alter table public.tutor_offerings enable row level security;
alter table public.tutor_districts enable row level security;
alter table public.tutor_metros enable row level security;
alter table public.reviews enable row level security;
alter table public.contact_events enable row level security;

-- 1. Profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- 2. Reference tables (Public read, Admin write)
drop policy if exists "subjects_public_read" on public.subjects;
create policy "subjects_public_read" on public.subjects for select using (true);
drop policy if exists "subjects_admin_write" on public.subjects;
create policy "subjects_admin_write" on public.subjects for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "cities_public_read" on public.cities;
create policy "cities_public_read" on public.cities for select using (true);
drop policy if exists "cities_admin_write" on public.cities;
create policy "cities_admin_write" on public.cities for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "districts_public_read" on public.districts;
create policy "districts_public_read" on public.districts for select using (true);
drop policy if exists "districts_admin_write" on public.districts;
create policy "districts_admin_write" on public.districts for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "metros_public_read" on public.metro_stations;
create policy "metros_public_read" on public.metro_stations for select using (true);
drop policy if exists "metros_admin_write" on public.metro_stations;
create policy "metros_admin_write" on public.metro_stations for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "class_levels_public_read" on public.class_levels;
create policy "class_levels_public_read" on public.class_levels for select using (true);
drop policy if exists "class_levels_admin_write" on public.class_levels;
create policy "class_levels_admin_write" on public.class_levels for all using (public.is_admin()) with check (public.is_admin());

-- 3. Tutor Profiles
drop policy if exists "tutors_select_policy" on public.tutor_profiles;
create policy "tutors_select_policy" on public.tutor_profiles
  for select using (
    status = 'approved'
    or user_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists "tutors_insert_policy" on public.tutor_profiles;
create policy "tutors_insert_policy" on public.tutor_profiles
  for insert with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('tutor', 'admin')
    )
  );

drop policy if exists "tutors_update_policy" on public.tutor_profiles;
create policy "tutors_update_policy" on public.tutor_profiles
  for update using (
    user_id = auth.uid() or public.is_admin()
  )
  with check (
    user_id = auth.uid() or public.is_admin()
  );

drop policy if exists "tutors_delete_admin" on public.tutor_profiles;
create policy "tutors_delete_admin" on public.tutor_profiles
  for delete using (public.is_admin());

-- 4. Tutor Offerings, Districts, Metros
drop policy if exists "offerings_select" on public.tutor_offerings;
create policy "offerings_select" on public.tutor_offerings
  for select using (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id
        and (tp.status = 'approved' or tp.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "offerings_manage_own" on public.tutor_offerings;
create policy "offerings_manage_own" on public.tutor_offerings
  for all using (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id and (tp.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id and (tp.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "tutor_districts_select" on public.tutor_districts;
create policy "tutor_districts_select" on public.tutor_districts
  for select using (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id
        and (tp.status = 'approved' or tp.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "tutor_districts_manage" on public.tutor_districts;
create policy "tutor_districts_manage" on public.tutor_districts
  for all using (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id and (tp.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id and (tp.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "tutor_metros_select" on public.tutor_metros;
create policy "tutor_metros_select" on public.tutor_metros
  for select using (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id
        and (tp.status = 'approved' or tp.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "tutor_metros_manage" on public.tutor_metros;
create policy "tutor_metros_manage" on public.tutor_metros
  for all using (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id and (tp.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id and (tp.user_id = auth.uid() or public.is_admin())
    )
  );

-- 5. Reviews
drop policy if exists "reviews_select" on public.reviews;
create policy "reviews_select" on public.reviews
  for select using (
    status = 'approved'
    or author_id = auth.uid()
    or public.is_admin()
  );

drop policy if exists "reviews_insert" on public.reviews;
create policy "reviews_insert" on public.reviews
  for insert with check (
    author_id = auth.uid()
    and status = 'pending'
    and exists (
      select 1 from public.tutor_profiles tp
      where tp.id = tutor_id
        and tp.status = 'approved'
        and tp.user_id <> auth.uid()
    )
  );

drop policy if exists "reviews_update_own_or_admin" on public.reviews;
create policy "reviews_update_own_or_admin" on public.reviews
  for update using (
    author_id = auth.uid() or public.is_admin()
  )
  with check (
    public.is_admin() or (author_id = auth.uid() and status = 'pending')
  );

drop policy if exists "reviews_delete_own_or_admin" on public.reviews;
create policy "reviews_delete_own_or_admin" on public.reviews
  for delete using (author_id = auth.uid() or public.is_admin());

-- 6. Contact Events
drop policy if exists "contact_events_admin_read" on public.contact_events;
create policy "contact_events_admin_read" on public.contact_events
  for select using (public.is_admin());

-- 7. Supabase Storage Bucket for Tutor Avatars
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tutor-avatars',
  'tutor-avatars',
  true,
  3145728,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "tutor_avatars_public_read" on storage.objects;
create policy "tutor_avatars_public_read" on storage.objects
  for select using (bucket_id = 'tutor-avatars');

drop policy if exists "tutor_avatars_user_upload" on storage.objects;
create policy "tutor_avatars_user_upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'tutor-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "tutor_avatars_user_update" on storage.objects;
create policy "tutor_avatars_user_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'tutor-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "tutor_avatars_user_delete" on storage.objects;
create policy "tutor_avatars_user_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'tutor-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
