-- RepetitorTap MVP Initial Schema
-- Extensions
create extension if not exists pgcrypto;
create extension if not exists unaccent;

-- Custom Enum Types
do $$ begin
  create type public.user_role as enum ('student_parent', 'tutor', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.tutor_status as enum ('pending', 'approved', 'rejected', 'suspended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.review_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.teaching_format as enum ('online', 'in_person_tutor', 'in_person_student');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.contact_channel as enum ('whatsapp', 'phone');
exception when duplicate_object then null; end $$;

-- 1. Profiles (1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'student_parent',
  full_name text not null,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Reference Tables
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name_az text not null,
  slug text not null unique,
  icon_name text not null default 'BookOpen',
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.cities (
  id uuid primary key default gen_random_uuid(),
  name_az text not null,
  slug text not null unique,
  sort_order integer not null default 0
);

create table if not exists public.districts (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete cascade,
  name_az text not null,
  slug text not null,
  sort_order integer not null default 0,
  unique (city_id, slug)
);

create table if not exists public.metro_stations (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete cascade,
  name_az text not null,
  slug text not null,
  line_color text not null default 'red',
  sort_order integer not null default 0,
  unique (city_id, slug)
);

create table if not exists public.class_levels (
  id uuid primary key default gen_random_uuid(),
  name_az text not null,
  slug text not null unique,
  sort_order integer not null default 0
);

-- 3. Tutor Profiles
create table if not exists public.tutor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  slug text not null unique,
  full_name text not null,
  headline text not null default '',
  bio text not null default '',
  education text not null default '',
  experience_years integer not null default 0 check (experience_years >= 0 and experience_years <= 70),
  avatar_url text,
  phone_number text not null,
  whatsapp_number text not null,
  city_id uuid references public.cities(id) on delete set null,
  teaching_formats public.teaching_format[] not null default '{}',
  teaching_languages text[] not null default array['az']::text[],
  min_price_azn numeric(8,2),
  max_price_azn numeric(8,2),
  avg_rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  contact_clicks integer not null default 0,
  status public.tutor_status not null default 'pending',
  rejection_reason text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Tutor Offerings (Subject + Class Level + Price in AZN)
create table if not exists public.tutor_offerings (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.tutor_profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete restrict,
  class_level_id uuid not null references public.class_levels(id) on delete restrict,
  price_azn numeric(8,2) not null check (price_azn > 0 and price_azn <= 10000),
  lesson_duration_min integer not null default 60 check (lesson_duration_min in (45, 60, 90, 120)),
  created_at timestamptz not null default now(),
  unique (tutor_id, subject_id, class_level_id)
);

-- 5. Tutor Location Join Tables
create table if not exists public.tutor_districts (
  tutor_id uuid not null references public.tutor_profiles(id) on delete cascade,
  district_id uuid not null references public.districts(id) on delete cascade,
  primary key (tutor_id, district_id)
);

create table if not exists public.tutor_metros (
  tutor_id uuid not null references public.tutor_profiles(id) on delete cascade,
  metro_station_id uuid not null references public.metro_stations(id) on delete cascade,
  primary key (tutor_id, metro_station_id)
);

-- 6. Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.tutor_profiles(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null,
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(trim(comment)) >= 10),
  status public.review_status not null default 'pending',
  moderated_by uuid references public.profiles(id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tutor_id, author_id)
);

-- 7. Contact Click Analytics
create table if not exists public.contact_events (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.tutor_profiles(id) on delete cascade,
  channel public.contact_channel not null,
  created_at timestamptz not null default now()
);

-- Indexes for fast search and moderation queries
create index if not exists idx_tutor_profiles_status_city on public.tutor_profiles(status, city_id);
create index if not exists idx_tutor_profiles_rating on public.tutor_profiles(status, avg_rating desc, review_count desc);
create index if not exists idx_tutor_profiles_price on public.tutor_profiles(status, min_price_azn asc);
create index if not exists idx_tutor_profiles_formats on public.tutor_profiles using gin(teaching_formats);
create index if not exists idx_tutor_offerings_lookup on public.tutor_offerings(subject_id, class_level_id, price_azn);
create index if not exists idx_tutor_offerings_tutor on public.tutor_offerings(tutor_id);
create index if not exists idx_tutor_districts_district on public.tutor_districts(district_id);
create index if not exists idx_tutor_metros_metro on public.tutor_metros(metro_station_id);
create index if not exists idx_reviews_tutor_status on public.reviews(tutor_id, status, created_at desc);
create index if not exists idx_reviews_status on public.reviews(status, created_at desc);

-- Trigger Helpers
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tutor_profiles_updated_at on public.tutor_profiles;
create trigger trg_tutor_profiles_updated_at
  before update on public.tutor_profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- Auto-create profile on auth.users signup (never allow admin via public signup)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  safe_role public.user_role;
  safe_name text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'student_parent');
  if requested_role = 'tutor' then
    safe_role := 'tutor';
  else
    safe_role := 'student_parent';
  end if;

  safe_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));

  insert into public.profiles (id, role, full_name, phone)
  values (new.id, safe_role, safe_name, nullif(trim(new.raw_user_meta_data ->> 'phone'), ''))
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent non-admin users from self-promoting their role or self-approving tutor status
create or replace function public.guard_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if not exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    ) then
      raise exception 'Only administrators can change user roles';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_role on public.profiles;
create trigger trg_guard_profile_role
  before update on public.profiles
  for each row execute function public.guard_profile_role_change();

create or replace function public.guard_tutor_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_is_admin boolean;
begin
  caller_is_admin := exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );

  if not caller_is_admin then
    if tg_op = 'INSERT' then
      new.status := 'pending';
      new.rejection_reason := null;
      new.reviewed_by := null;
      new.reviewed_at := null;
    elsif tg_op = 'UPDATE' then
      if new.status is distinct from old.status then
        if not (old.status = 'rejected' and new.status = 'pending') then
          raise exception 'Only administrators can approve or change tutor status';
        end if;
      end if;
      new.contact_clicks := old.contact_clicks;
      new.avg_rating := old.avg_rating;
      new.review_count := old.review_count;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_tutor_status on public.tutor_profiles;
create trigger trg_guard_tutor_status
  before insert or update on public.tutor_profiles
  for each row execute function public.guard_tutor_status_change();

-- Keep tutor min/max AZN price synced with tutor_offerings
create or replace function public.sync_tutor_price_bounds()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_tutor_id uuid;
begin
  target_tutor_id := coalesce(new.tutor_id, old.tutor_id);

  update public.tutor_profiles tp
  set
    min_price_azn = agg.min_p,
    max_price_azn = agg.max_p
  from (
    select min(price_azn) as min_p, max(price_azn) as max_p
    from public.tutor_offerings
    where tutor_id = target_tutor_id
  ) agg
  where tp.id = target_tutor_id;

  return null;
end;
$$;

drop trigger if exists trg_sync_tutor_price on public.tutor_offerings;
create trigger trg_sync_tutor_price
  after insert or update or delete on public.tutor_offerings
  for each row execute function public.sync_tutor_price_bounds();

-- Keep avg_rating & review_count synced with approved reviews
create or replace function public.sync_tutor_rating_stats()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_tutor_id uuid;
begin
  target_tutor_id := coalesce(new.tutor_id, old.tutor_id);

  update public.tutor_profiles tp
  set
    avg_rating = coalesce(agg.avg_r, 0),
    review_count = coalesce(agg.cnt, 0)
  from (
    select
      round(avg(rating)::numeric, 2) as avg_r,
      count(*)::integer as cnt
    from public.reviews
    where tutor_id = target_tutor_id and status = 'approved'
  ) agg
  where tp.id = target_tutor_id;

  return null;
end;
$$;

drop trigger if exists trg_sync_tutor_rating on public.reviews;
create trigger trg_sync_tutor_rating
  after insert or update or delete on public.reviews
  for each row execute function public.sync_tutor_rating_stats();

-- Safe Contact Click Recorder
create or replace function public.record_contact_click(
  p_tutor_id uuid,
  p_channel public.contact_channel
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.tutor_profiles
    where id = p_tutor_id and status = 'approved'
  ) then
    insert into public.contact_events (tutor_id, channel)
    values (p_tutor_id, p_channel);

    update public.tutor_profiles
    set contact_clicks = contact_clicks + 1
    where id = p_tutor_id;
  end if;
end;
$$;

-- Search Tutors RPC (distinct paginated results with total count)
create or replace function public.search_tutors(
  p_query text default null,
  p_subject_slug text default null,
  p_city_slug text default null,
  p_district_slug text default null,
  p_metro_slug text default null,
  p_format public.teaching_format default null,
  p_class_level_slug text default null,
  p_min_price numeric default null,
  p_max_price numeric default null,
  p_sort text default 'rating_desc',
  p_page integer default 1,
  p_page_size integer default 12
)
returns table (
  id uuid,
  slug text,
  full_name text,
  headline text,
  bio text,
  education text,
  experience_years integer,
  avatar_url text,
  city_name_az text,
  teaching_formats public.teaching_format[],
  teaching_languages text[],
  min_price_azn numeric,
  max_price_azn numeric,
  avg_rating numeric,
  review_count integer,
  total_count bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  with filtered as (
    select
      tp.id,
      tp.slug,
      tp.full_name,
      tp.headline,
      tp.bio,
      tp.education,
      tp.experience_years,
      tp.avatar_url,
      c.name_az as city_name_az,
      tp.teaching_formats,
      tp.teaching_languages,
      tp.min_price_azn,
      tp.max_price_azn,
      tp.avg_rating,
      tp.review_count,
      tp.created_at
    from public.tutor_profiles tp
    left join public.cities c on c.id = tp.city_id
    where tp.status = 'approved'
      and (
        p_query is null or trim(p_query) = '' or
        unaccent(lower(tp.full_name)) like '%' || unaccent(lower(trim(p_query))) || '%' or
        unaccent(lower(tp.headline)) like '%' || unaccent(lower(trim(p_query))) || '%' or
        unaccent(lower(tp.bio)) like '%' || unaccent(lower(trim(p_query))) || '%' or
        exists (
          select 1 from public.tutor_offerings tof
          join public.subjects s on s.id = tof.subject_id
          where tof.tutor_id = tp.id
            and unaccent(lower(s.name_az)) like '%' || unaccent(lower(trim(p_query))) || '%'
        )
      )
      and (
        p_city_slug is null or p_city_slug = '' or c.slug = p_city_slug
      )
      and (
        p_format is null or p_format = any(tp.teaching_formats)
      )
      and (
        p_district_slug is null or p_district_slug = '' or
        exists (
          select 1 from public.tutor_districts td
          join public.districts d on d.id = td.district_id
          where td.tutor_id = tp.id and d.slug = p_district_slug
        )
      )
      and (
        p_metro_slug is null or p_metro_slug = '' or
        exists (
          select 1 from public.tutor_metros tm
          join public.metro_stations ms on ms.id = tm.metro_station_id
          where tm.tutor_id = tp.id and ms.slug = p_metro_slug
        )
      )
      and (
        (
          (p_subject_slug is null or p_subject_slug = '')
          and (p_class_level_slug is null or p_class_level_slug = '')
          and p_min_price is null
          and p_max_price is null
        )
        or exists (
          select 1
          from public.tutor_offerings tof
          join public.subjects s on s.id = tof.subject_id
          join public.class_levels cl on cl.id = tof.class_level_id
          where tof.tutor_id = tp.id
            and (p_subject_slug is null or p_subject_slug = '' or s.slug = p_subject_slug)
            and (p_class_level_slug is null or p_class_level_slug = '' or cl.slug = p_class_level_slug)
            and (p_min_price is null or tof.price_azn >= p_min_price)
            and (p_max_price is null or tof.price_azn <= p_max_price)
        )
      )
  ),
  counted as (
    select *, count(*) over() as total_count
    from filtered
  )
  select
    id,
    slug,
    full_name,
    headline,
    bio,
    education,
    experience_years,
    avatar_url,
    city_name_az,
    teaching_formats,
    teaching_languages,
    min_price_azn,
    max_price_azn,
    avg_rating,
    review_count,
    total_count
  from counted
  order by
    case when p_sort = 'rating_desc' then avg_rating end desc nulls last,
    case when p_sort = 'rating_desc' then review_count end desc nulls last,
    case when p_sort = 'price_asc' then min_price_azn end asc nulls last,
    case when p_sort = 'price_desc' then min_price_azn end desc nulls last,
    case when p_sort = 'experience_desc' then experience_years end desc nulls last,
    case when p_sort = 'newest' then created_at end desc nulls last,
    created_at desc
  limit greatest(p_page_size, 1)
  offset (greatest(p_page, 1) - 1) * greatest(p_page_size, 1);
$$;
