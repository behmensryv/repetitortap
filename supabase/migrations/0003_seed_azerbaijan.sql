-- RepetitorTap Azerbaijani Reference Seed Data (Subjects, Cities, Districts, Baku Metros, Class Levels)

-- 1. Subjects
insert into public.subjects (name_az, slug, icon_name, sort_order) values
  ('Riyaziyyat', 'riyaziyyat', 'Calculator', 1),
  ('İngilis dili', 'ingilis-dili', 'Languages', 2),
  ('Azərbaycan dili', 'azerbaycan-dili', 'BookOpen', 3),
  ('Fizika', 'fizika', 'Atom', 4),
  ('Kimya', 'kimya', 'FlaskConical', 5),
  ('Biologiya', 'biologiya', 'Dna', 6),
  ('İnformatika', 'informatika', 'Laptop', 7),
  ('Tarix', 'tarix', 'Landmark', 8),
  ('Coğrafiya', 'cografiya', 'Globe', 9),
  ('Ədəbiyyat', 'edebiyyat', 'Feather', 10),
  ('Rus dili', 'rus-dili', 'MessageSquare', 11),
  ('Alman dili', 'alman-dili', 'Languages', 12),
  ('İbtidai sinif', 'ibtidai-sinif', 'Backpack', 13),
  ('Məntiq', 'mentiq', 'Brain', 14),
  ('IELTS / TOEFL', 'ielts-toefl', 'Award', 15),
  ('SAT', 'sat', 'GraduationCap', 16)
on conflict (slug) do update set
  name_az = excluded.name_az,
  icon_name = excluded.icon_name,
  sort_order = excluded.sort_order;

-- 2. Cities
insert into public.cities (name_az, slug, sort_order) values
  ('Bakı', 'baki', 1),
  ('Sumqayıt', 'sumqayit', 2),
  ('Xırdalan', 'xirdalan', 3),
  ('Gəncə', 'gence', 4),
  ('Mingəçevir', 'mingecevir', 5),
  ('Şəki', 'seki', 6),
  ('Lənkəran', 'lenkeran', 7),
  ('Naxçıvan', 'naxcivan', 8),
  ('Quba', 'quba', 9)
on conflict (slug) do update set
  name_az = excluded.name_az,
  sort_order = excluded.sort_order;

-- 3. Baku Districts (Rayonlar)
with baki as (select id from public.cities where slug = 'baki')
insert into public.districts (city_id, name_az, slug, sort_order)
select baki.id, d.name_az, d.slug, d.sort_order
from baki, (values
  ('Yasamal', 'yasamal', 1),
  ('Nərimanov', 'nerimanov', 2),
  ('Nəsimi', 'nesimi', 3),
  ('Səbail', 'sebail', 4),
  ('Xətai', 'xetai', 5),
  ('Binəqədi', 'bineqedi', 6),
  ('Nizami', 'nizami', 7),
  ('Sabunçu', 'sabuncu', 8),
  ('Suraxanı', 'suraxani', 9),
  ('Xəzər', 'xezer', 10),
  ('Qaradağ', 'qaradag', 11),
  ('Pirallahı', 'pirallahi', 12)
) as d(name_az, slug, sort_order)
on conflict (city_id, slug) do update set
  name_az = excluded.name_az,
  sort_order = excluded.sort_order;

-- Sumqayit & Gence districts/zones
with sumqayit as (select id from public.cities where slug = 'sumqayit')
insert into public.districts (city_id, name_az, slug, sort_order)
select sumqayit.id, d.name_az, d.slug, d.sort_order
from sumqayit, (values
  ('Mərkəz (Sumqayıt)', 'sumqayit-merkez', 1),
  ('Corat', 'corat', 2),
  ('Saray', 'saray', 3)
) as d(name_az, slug, sort_order)
on conflict (city_id, slug) do nothing;

with gence as (select id from public.cities where slug = 'gence')
insert into public.districts (city_id, name_az, slug, sort_order)
select gence.id, d.name_az, d.slug, d.sort_order
from gence, (values
  ('Kəpəz', 'kepez', 1),
  ('Nizami (Gəncə)', 'gence-nizami', 2)
) as d(name_az, slug, sort_order)
on conflict (city_id, slug) do nothing;

-- 4. Baku Metro Stations
with baki as (select id from public.cities where slug = 'baki')
insert into public.metro_stations (city_id, name_az, slug, line_color, sort_order)
select baki.id, m.name_az, m.slug, m.line_color, m.sort_order
from baki, (values
  ('İçərişəhər', 'iceriseher', 'red', 1),
  ('Sahil', 'sahil', 'red', 2),
  ('28 May', '28-may', 'red', 3),
  ('Gənclik', 'genclik', 'red', 4),
  ('Nəriman Nərimanov', 'neriman-nerimanov', 'red', 5),
  ('Ulduz', 'ulduz', 'red', 6),
  ('Koroğlu', 'koroglu', 'red', 7),
  ('Qara Qarayev', 'qara-qarayev', 'red', 8),
  ('Neftçilər', 'neftciler', 'red', 9),
  ('Xalqlar Dostluğu', 'xalqlar-dostlugu', 'red', 10),
  ('Əhmədli', 'ehmedli', 'red', 11),
  ('Həzi Aslanov', 'hezi-aslanov', 'red', 12),
  ('Xətai', 'metro-xetai', 'green', 13),
  ('Cəfər Cabbarlı', 'cefer-cabbarli', 'green', 14),
  ('Nizami', 'metro-nizami', 'green', 15),
  ('Elmlər Akademiyası', 'elmler-akademiyasi', 'green', 16),
  ('İnşaatçılar', 'insaatcilar', 'green', 17),
  ('20 Yanvar', '20-yanvar', 'green', 18),
  ('Memar Əcəmi', 'memar-ecemi', 'green', 19),
  ('Nəsimi', 'metro-nesimi', 'green', 20),
  ('Azadlıq prospekti', 'azadliq-prospekti', 'green', 21),
  ('Dərnəgül', 'dernegul', 'green', 22),
  ('Avtovağzal', 'avtovagzal', 'purple', 23),
  ('8 Noyabr', '8-noyabr', 'purple', 24),
  ('Xocəsən', 'xocesen', 'purple', 25)
) as m(name_az, slug, line_color, sort_order)
on conflict (city_id, slug) do update set
  name_az = excluded.name_az,
  line_color = excluded.line_color,
  sort_order = excluded.sort_order;

-- 5. Class / Exam Levels
insert into public.class_levels (name_az, slug, sort_order) values
  ('Məktəbəqədər hazırlıq', 'mektebeqeder', 1),
  ('İbtidai sinif (1–4-cü sinif)', 'ibtidai-sinif', 2),
  ('Orta məktəb (5–9-cu sinif)', '5-9-cu-sinif', 3),
  ('Abituriyent (10–11-ci sinif / DİM)', 'abituriyent', 4),
  ('Tələbə / Magistratura', 'magistratura', 5),
  ('MİQ (Müəllimlərin işə qəbulu)', 'miq', 6),
  ('Böyüklər üçün', 'boyukler', 7)
on conflict (slug) do update set
  name_az = excluded.name_az,
  sort_order = excluded.sort_order;
