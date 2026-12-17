-- Optional Demo Data & Admin Promotion Helper for RepetitorTap
-- Run this in Supabase SQL Editor ONLY in development/staging environments.

-- 1) To promote an existing registered user to Admin, replace the email and run:
-- update public.profiles
-- set role = 'admin'
-- where id = (select id from auth.users where email = 'admin@repetitortap.az');

-- 2) Demo Tutors & Reviews (creates 4 approved tutors + 3 approved reviews)
do $$
declare
  u1 uuid := '11111111-1111-4111-8111-111111111101';
  u2 uuid := '11111111-1111-4111-8111-111111111102';
  u3 uuid := '11111111-1111-4111-8111-111111111103';
  u4 uuid := '11111111-1111-4111-8111-111111111104';
  u_parent uuid := '11111111-1111-4111-8111-111111111105';
  baki_id uuid;
  sumqayit_id uuid;
  t1 uuid;
  t2 uuid;
  t3 uuid;
  t4 uuid;
begin
  select id into baki_id from public.cities where slug = 'baki';
  select id into sumqayit_id from public.cities where slug = 'sumqayit';

  -- Create minimal auth.users entries if missing (password login not needed for demo display)
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values
    (u1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'leyla.memmedova@demo.repetitortap.az', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"role":"tutor","full_name":"Leyla Məmmədova"}', now(), now()),
    (u2, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'resad.eliyev@demo.repetitortap.az', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"role":"tutor","full_name":"Rəşad Əliyev"}', now(), now()),
    (u3, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'nigar.hesenova@demo.repetitortap.az', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"role":"tutor","full_name":"Nigar Həsənova"}', now(), now()),
    (u4, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'tural.quliyev@demo.repetitortap.az', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"role":"tutor","full_name":"Tural Quliyev"}', now(), now()),
    (u_parent, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'valideyn@demo.repetitortap.az', crypt('DemoPass123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"role":"student_parent","full_name":"Aygün Kərimova"}', now(), now())
  on conflict (id) do nothing;

  insert into public.tutor_profiles (user_id, slug, full_name, headline, bio, education, experience_years, phone_number, whatsapp_number, city_id, teaching_formats, teaching_languages, status)
  values
    (
      u1,
      'leyla-memmedova',
      'Leyla Məmmədova',
      'DİM və Abituriyentlər üçün Riyaziyyat üzrə 12 illik təcrübəli repetitor',
      'Bakı Dövlət Universitetinin Mexanika-riyaziyyat fakültəsini fərqlənmə ilə bitirmişəm. 12 ildir abituriyentləri DİM qəbul imtahanlarına və 5–9-cu sinif şagirdlərini buraxılış imtahanlarına hazırlayıram. Hər şagird üçün fərdi proqram və aylıq sınaq təhlili tətbiq edirəm.',
      'Bakı Dövlət Universiteti — Riyaziyyat müəllimliyi (Magistr)',
      12,
      '+994503214567',
      '994503214567',
      baki_id,
      array['online','in_person_tutor']::public.teaching_format[],
      array['az','ru']::text[],
      'approved'
    ),
    (
      u2,
      'resad-eliyev',
      'Rəşad Əliyev',
      'IELTS 8.5 | İngilis dili və Akademik yazı üzrə mütəxəssis',
      'ADU məzunuyam, 8 illik pedaqoji təcrübəm var. Sıfırdan danışığa, abituriyent hazırlığına və IELTS imtahanına sistemli şəkildə hazırlaşdırıram. Dərslər interaktiv materiallar və real imtahan tapşırıqları üzərində qurulur.',
      'Azərbaycan Dillər Universiteti — İngilis dili filologiyası',
      8,
      '+994554128899',
      '994554128899',
      baki_id,
      array['online','in_person_tutor','in_person_student']::public.teaching_format[],
      array['az','en']::text[],
      'approved'
    ),
    (
      u3,
      'nigar-hesenova',
      'Nigar Həsənova',
      'Azərbaycan dili, Ədəbiyyat və İbtidai sinif hazırlığı',
      'ADPU məzunuyam. İbtidai sinif şagirdlərinin ev tapşırıqlarına dəstək, oxu-yazı bacarıqlarının inkişafı, həmçinin yuxarı siniflər üçün Azərbaycan dili və Ədəbiyyat fənlərindən DİM proqramı üzrə hazırlıq keçirəm.',
      'Azərbaycan Dövlət Pedaqoji Universiteti — Filologiya',
      9,
      '+994705552233',
      '994705552233',
      baki_id,
      array['in_person_tutor','in_person_student']::public.teaching_format[],
      array['az']::text[],
      'approved'
    ),
    (
      u4,
      'tural-quliyev',
      'Tural Quliyev',
      'Fizika və İnformatika — Abituriyent və MİQ hazırlığı',
      'ADA Universiteti və BDU-da təhsil almışam. Fizika və İnformatika fənləri üzrə həm onlayn, həm də Sumqayıt və Bakıda əyani dərslər keçirəm. Məsələ həlli texnikaları və DİM test bankı üzrə intensiv məşğələlər.',
      'BDU — Fizika, ADA Universiteti — Kompüter Elmləri',
      6,
      '+994517774411',
      '994517774411',
      sumqayit_id,
      array['online','in_person_tutor']::public.teaching_format[],
      array['az','en']::text[],
      'approved'
    )
  on conflict (user_id) do nothing;

  select id into t1 from public.tutor_profiles where user_id = u1;
  select id into t2 from public.tutor_profiles where user_id = u2;
  select id into t3 from public.tutor_profiles where user_id = u3;
  select id into t4 from public.tutor_profiles where user_id = u4;

  -- Offerings
  insert into public.tutor_offerings (tutor_id, subject_id, class_level_id, price_azn, lesson_duration_min)
  select t1, (select id from public.subjects where slug = 'riyaziyyat'), (select id from public.class_levels where slug = 'abituriyent'), 20, 90
  where t1 is not null
  on conflict do nothing;

  insert into public.tutor_offerings (tutor_id, subject_id, class_level_id, price_azn, lesson_duration_min)
  select t1, (select id from public.subjects where slug = 'riyaziyyat'), (select id from public.class_levels where slug = '5-9-cu-sinif'), 15, 60
  where t1 is not null
  on conflict do nothing;

  insert into public.tutor_offerings (tutor_id, subject_id, class_level_id, price_azn, lesson_duration_min)
  select t2, (select id from public.subjects where slug = 'ingilis-dili'), (select id from public.class_levels where slug = 'abituriyent'), 18, 60
  where t2 is not null
  on conflict do nothing;

  insert into public.tutor_offerings (tutor_id, subject_id, class_level_id, price_azn, lesson_duration_min)
  select t2, (select id from public.subjects where slug = 'ielts-toefl'), (select id from public.class_levels where slug = 'boyukler'), 30, 90
  where t2 is not null
  on conflict do nothing;

  insert into public.tutor_offerings (tutor_id, subject_id, class_level_id, price_azn, lesson_duration_min)
  select t3, (select id from public.subjects where slug = 'azerbaycan-dili'), (select id from public.class_levels where slug = 'abituriyent'), 15, 60
  where t3 is not null
  on conflict do nothing;

  insert into public.tutor_offerings (tutor_id, subject_id, class_level_id, price_azn, lesson_duration_min)
  select t3, (select id from public.subjects where slug = 'ibtidai-sinif'), (select id from public.class_levels where slug = 'ibtidai-sinif'), 12, 60
  where t3 is not null
  on conflict do nothing;

  insert into public.tutor_offerings (tutor_id, subject_id, class_level_id, price_azn, lesson_duration_min)
  select t4, (select id from public.subjects where slug = 'fizika'), (select id from public.class_levels where slug = 'abituriyent'), 16, 90
  where t4 is not null
  on conflict do nothing;

  insert into public.tutor_offerings (tutor_id, subject_id, class_level_id, price_azn, lesson_duration_min)
  select t4, (select id from public.subjects where slug = 'informatika'), (select id from public.class_levels where slug = 'abituriyent'), 20, 90
  where t4 is not null
  on conflict do nothing;

  -- Districts & Metros
  insert into public.tutor_districts (tutor_id, district_id)
  select t1, id from public.districts where slug in ('yasamal', 'nesimi') and t1 is not null
  on conflict do nothing;

  insert into public.tutor_metros (tutor_id, metro_station_id)
  select t1, id from public.metro_stations where slug in ('elmler-akademiyasi', 'insaatcilar') and t1 is not null
  on conflict do nothing;

  insert into public.tutor_districts (tutor_id, district_id)
  select t2, id from public.districts where slug in ('nerimanov', 'sebail') and t2 is not null
  on conflict do nothing;

  insert into public.tutor_metros (tutor_id, metro_station_id)
  select t2, id from public.metro_stations where slug in ('28-may', 'genclik', 'sahil') and t2 is not null
  on conflict do nothing;

  insert into public.tutor_districts (tutor_id, district_id)
  select t3, id from public.districts where slug in ('xetai', 'nizami') and t3 is not null
  on conflict do nothing;

  insert into public.tutor_metros (tutor_id, metro_station_id)
  select t3, id from public.metro_stations where slug in ('ehmedli', 'xalqlar-dostlugu') and t3 is not null
  on conflict do nothing;

  -- Approved Reviews
  insert into public.reviews (tutor_id, author_id, author_name, rating, comment, status)
  values
    (t1, u_parent, 'Aygün Kərimova', 5, 'Oğlum DİM imtahanında riyaziyyatdan 92 bal topladı. Leyla müəllimə çox səbirli və tələbkardır, tövsiyə edirəm.', 'approved'),
    (t2, u_parent, 'Aygün Kərimova', 5, 'Qısa müddətdə IELTS 7.0 nəticəsi əldə etdim. Dərslər çox sistemli və maraqlı keçir.', 'approved'),
    (t3, u_parent, 'Aygün Kərimova', 5, 'İbtidai sinifdə oxuyan qızımın yazı və oxu bacarıqları ilk aydan hiss olunacaq dərəcədə yaxşılaşdı.', 'approved')
  on conflict (tutor_id, author_id) do nothing;
end $$;
