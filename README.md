# RepetitorTap

Azərbaycan üzrə şagirdlər, valideynlər və repetitorlar üçün nəzərdə tutulmuş müasir repetitor axtarış və marketplace platforması.

## Texnologiyalar
- **Framework:** Next.js 16 (App Router, TypeScript)
- **UI:** Tailwind CSS v4 + Lucide React
- **Backend & DB:** Supabase (PostgreSQL, Row-Level Security, Auth, Storage)
- **Validasiya:** Zod

## Quraşdırma və Başlatma

### 1. Asılılıqları quraşdırın
```bash
npm install
```

### 2. Ətraf mühit dəyişənlərini təyin edin
`.env.example` faylını `.env.local` olaraq kopyalayın və Supabase layihənizin məlumatlarını əlavə edin:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Supabase Verilənlər Bazasını hazırlayın
Supabase SQL Editor-da aşağıdakı faylları ardıcıllıqla icra edin:
1. `supabase/migrations/0001_init_schema.sql` — Cədvəllər, indekslər, triggerlər və `search_tutors` RPC funksiyası
2. `supabase/migrations/0002_rls_policies.sql` — RLS təhlükəsizlik siyasətləri və `tutor-avatars` Storage bucket-i
3. `supabase/migrations/0003_seed_azerbaijan.sql` — Fənlər, şəhərlər, Bakı rayonları, metro stansiyaları və sinif səviyyələri
4. *(İstəyə bağlı - test üçün)* `supabase/seed_demo.sql` — Nümunə repetitor profilləri və rəylər

Admin hesabı təyin etmək üçün qeydiyyatdan keçmiş istifadəçinin rolunu SQL Editor-da yeniləyin:
```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@repetitortap.az');
```

### 4. Layihəni işə salın
```bash
npm run dev
```
Brauzerdə `http://localhost:3000` ünvanını açın.
