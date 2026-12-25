create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pronouns text,
  headline text,
  about text,
  location text,
  education text,
  linkedin_url text,
  profile_image_url text,
  cv_url text,
  linkedin_connections text,
  linkedin_status text,
  linkedin_dashboard text,
  linkedin_activity text,
  show_linkedin_stats boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text,
  employment_type text,
  period text,
  duration text,
  location text,
  location_type text,
  description text,
  skills text,
  media_url text,
  media_type text,
  display_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  school text not null,
  field text,
  period text,
  skills text,
  media_url text,
  display_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text,
  issued_date text,
  credential_id text,
  skills text,
  attachment_label text,
  media_url text,
  media_type text,
  display_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text,
  date text,
  association text,
  description text,
  attachment_label text,
  category text,
  media_url text,
  media_type text,
  display_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  period text,
  association text,
  description text,
  media_url text,
  display_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  technologies text,
  thumbnail_url text,
  github_url text,
  demo_url text,
  display_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documentations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  date date,
  location text,
  media_url text,
  media_type text,
  thumbnail_url text,
  is_published boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.website_settings (
  id integer primary key default 1,
  site_title text,
  site_description text,
  theme_default text,
  show_linkedin_stats boolean not null default true,
  maintenance_mode boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint website_settings_singleton check (id = 1)
);

alter table public.profiles enable row level security;
alter table public.experiences enable row level security;
alter table public.education enable row level security;
alter table public.certifications enable row level security;
alter table public.achievements enable row level security;
alter table public.organizations enable row level security;
alter table public.projects enable row level security;
alter table public.documentations enable row level security;
alter table public.website_settings enable row level security;

-- Public visitors may read published content only.
create policy "public_read_profiles" on public.profiles for select using (true);
create policy "public_read_experiences" on public.experiences for select using (is_published);
create policy "public_read_education" on public.education for select using (is_published);
create policy "public_read_certifications" on public.certifications for select using (is_published);
create policy "public_read_achievements" on public.achievements for select using (is_published);
create policy "public_read_organizations" on public.organizations for select using (is_published);
create policy "public_read_projects" on public.projects for select using (is_published);
create policy "public_read_documentations" on public.documentations for select using (is_published);
create policy "public_read_settings" on public.website_settings for select using (true);

-- Replace this UUID with the owner's authenticated Supabase Auth user ID.
-- The policy below intentionally fails closed until configured.
create or replace function public.is_owner() returns boolean language sql stable security definer as $$
  select auth.uid() = '00000000-0000-0000-0000-000000000000';
$$;

create policy "owner_all_profiles" on public.profiles for all using (public.is_owner()) with check (public.is_owner());
create policy "owner_all_experiences" on public.experiences for all using (public.is_owner()) with check (public.is_owner());
create policy "owner_all_education" on public.education for all using (public.is_owner()) with check (public.is_owner());
create policy "owner_all_certifications" on public.certifications for all using (public.is_owner()) with check (public.is_owner());
create policy "owner_all_achievements" on public.achievements for all using (public.is_owner()) with check (public.is_owner());
create policy "owner_all_organizations" on public.organizations for all using (public.is_owner()) with check (public.is_owner());
create policy "owner_all_projects" on public.projects for all using (public.is_owner()) with check (public.is_owner());
create policy "owner_all_documentations" on public.documentations for all using (public.is_owner()) with check (public.is_owner());
create policy "owner_all_settings" on public.website_settings for all using (public.is_owner()) with check (public.is_owner());

insert into public.profiles (
  name, pronouns, headline, about, location, education, linkedin_url,
  linkedin_connections, linkedin_status, linkedin_dashboard, linkedin_activity
) values (
  'M. Verdian Yuda Kelana',
  'He/Him',
  'A fresh graduate in Accounting | Experienced in basic accounting & administration | Ready to learn and grow professionally | “Think with clarity, act with integrity, grow with consistency.”',
  'I am a graduate of a Vocational High School majoring in Accounting and Financial Institutions. I have a strong interest in finance and administration, and I continuously work on developing my skills in financial analysis and management.

Throughout my education, I have been active in organizations that have helped me enhance my leadership and teamwork abilities. These experiences have sharpened my organizational management, communication, and coordination skills within a team.

With this academic background and organizational experience, I am accustomed to working in a structured, responsible, and highly dedicated manner to achieve goals.',
  'Kota Tegal, Jawa Tengah, Indonesia',
  'SMK Muhammadiyah Lebaksiu',
  'https://www.linkedin.com/in/vrdanyda',
  '375 koneksi',
  'Terbuka untuk bekerja · Khusus perekrut — Lebaksiu | Di Kantor · Gabungan · Jarak Jauh',
  '0 kunjungan profil | 0 tayangan posting (7 hari terakhir) | 2 tampilan dalam pencarian',
  '378 pengikut — Anda belum memposting'
);

insert into public.website_settings (id, site_title, site_description, theme_default)
values (1, 'M. Verdian Yuda Kelana', 'Personal portfolio of M. Verdian Yuda Kelana', 'dark');

insert into public.education (school, field, period, skills, display_order, is_published)
values ('SMK Muhammadiyah Lebaksiu', 'Akuntansi dan Keuangan Lembaga', 'Jun 2022–Mei 2025', 'Accounting, Microsoft Excel, dan +2 keahlian', 1, true);

insert into public.experiences (
  title, organization, employment_type, period, duration, location, location_type, description, skills, display_order, is_published
) values (
  'Accounting Intern',
  'Universitas Muhammadiyah Tegal',
  'Magang',
  'Jan 2024 - Apr 2024',
  '4 bln',
  'Tegal, Jawa Tengah, Indonesia',
  'Di lokasi',
  'During my internship at STIKes Muhammadiyah Tegal, I was actively involved in various administrative, financial, and institutional collaboration activities. I assisted in preparing and organizing the workspace before and after operational hours, including cleaning and arranging desks to maintain a neat and productive environment.

I was responsible for sorting and organizing financial transaction records from 2023 and 2024, journaling cash inflows and outflows, and compiling transaction data using Microsoft Excel. I also contributed to library management by labeling, organizing, and arranging books systematically on shelves according to their classification numbers.

In support of academic and outreach activities, I monitored module assignments from BBGP Central Java that focused on impactful student programs, input and organized New Student Admission (PMB) data, and prepared stamped documents such as academic transcripts and event invitation letters.

Additionally, I was involved in logistical preparation for outreach events, including packing materials and assisting in the preparation and submission of collaboration documents between STIKes Muhammadiyah Tegal and Universitas Muhammadiyah Prof. Dr. HAMKA (UHAMKA). I also participated in creating Pre-test and Post-test assessments for a community service program aimed at enhancing literacy and health knowledge, and I was responsible for evaluating and compiling the results.

Lastly, I documented the collaborative activities between STIKes Muhammadiyah Tegal and Kalibakung Herbal Tourism (Wisata Kesehatan Jamu/WKJ), contributing to the reporting and public presentation of the program.',
  'Akuntansi, Microsoft Excel, dan +2 keahlian',
  1,
  true
);

insert into public.certifications (title, issuer, issued_date, credential_id, skills, attachment_label, display_order, is_published) values
  ('Mini Course Digital Marketing (1-Month Free)', 'Karier.mu', 'Diterbitkan Jun 2024', '#10438632', 'Digital Marketing, Tools Digital Marketing, +1 keahlian', null, 1, true),
  ('Teacher Talent Free Course', 'Karier.mu', 'Diterbitkan Jun 2024', '#10438683', 'Blended Learning, Understanding Education and its Challenges in the 21st Century', null, 2, true),
  ('Membangun Diri Untuk Karier Profesional', 'Karier.mu', 'Diterbitkan Mei 2024', '#9956659', 'Negotiation, Professional Communication', 'Lampiran: Sertifikat Karier.mu Membangun Diri Untuk Karier Prof...', 3, true),
  ('Introduction to Microsoft Excel', 'Coursera', 'Diterbitkan Des 2023', 'EQC33C5CJNAE', 'Microsoft Excel', 'Lampiran: Sertifikat Coursera Introduction to Microsoft Excel', 4, true),
  ('Investment Risk Management', 'Coursera', 'Diterbitkan Des 2023', '4NN74BSX9EMR', 'Investments, Risk Management', 'Lampiran: Sertifikat Coursera Investment Risk Management', 5, true),
  ('Business Analysis & Process Management', 'Coursera', 'Diterbitkan Des 2023', 'R5DMWRULM2RC', 'Business Analysis, Business Process Management', 'Lampiran: Sertifikat Coursera Business Analysis & Process Manag...', 6, true),
  ('Strategi Membuat Proposal Bisnis dengan Microsoft Word', 'Pijar Mahir', 'Diterbitkan Des 2023', '2023/12/3411/918091', 'Microsoft Word', 'Lampiran: Sertifikat Pijar Mahir Strategi Membuat Proposal Bisnis d...', 7, true);

insert into public.achievements (title, issuer, date, association, description, attachment_label, display_order, is_published) values
  ('Gold Medalist of National Economics Olympiad 2025', 'Universitas Muhammadiyah Yogyakarta', 'Feb 2025', 'SMK Muhammadiyah Lebaksiu', null, 'Lampiran: Sertifikat NEO 2025 .jpg', 1, true),
  ('2nd Winner in the Aqidah and Akhlak Olympiad', 'HIMA PAI Universitas Alma Ata Yogyakarta', 'Jan 2025', 'SMK Muhammadiyah Lebaksiu', null, null, 2, true),
  ('750 BEST YOUNG LEADERS — Future Agile Leader Program (FALP) Batch 4', 'IPB University', 'Des 2024', 'SMK Muhammadiyah Lebaksiu', 'FALP (Future Agile Leader Program) is an initiative by the Alumni Association (HA) of IPB University to enhance leadership skills among young people, particularly high school students. The program aims to identify and develop leadership potential through various activities and mentoring, with participants receiving guidance from IPB alumni.

A key highlight of FALP is the Leadership Camp, where participants can earn the "Golden Ticket"—a special quota for IPB University admission without an entrance exam. The program also encourages collaboration, networking, and personal growth.

FALP is a collaboration between IPB University and its Alumni Association, serving as a leadership incubator for Indonesia''s youth to develop into future leaders.', 'Lampiran: 750 Best Young Leader FALP Batch 4.jpg', 3, true),
  ('Pelajar Penggerak Merah Putih Batch 1', 'Kementerian Pendidikan Dasar dan Menengah', 'Des 2024', 'SMK Muhammadiyah Lebaksiu', 'Pelajar Penggerak Merah Putih is a platform for student movements to enhance skills and network with students across Indonesia in facing the challenges of the current and future era, by motivating each other and becoming the front line in accessing information about student character development programs, achievement programs, as well as information on scholarships/financial aid for secondary and higher education.', 'Lampiran: Pelajar Penggerak Merah Putih Angkatan 1.jpg', 4, true),
  ('Selected Participant in the Essay Category – CCAPBN 2024', 'Kementerian Keuangan Republik Indonesia', 'Okt 2024', 'SMK Muhammadiyah Lebaksiu', 'I was selected as a participant in the Essay Category of the 2024 APBN Essay and Poster Competition (CCAPBN). This recognition highlights my ability to express ideas effectively through scientific writing. In this competition, I contributed an essay focusing on the role of the APBN in shaping the future of Indonesia''s youth, with particular emphasis on the theme "The Role of #UangKita in Realizing the Golden Generation of 2045."', 'Lampiran: Kategori Essai CCAPBN 2024.jpg', 5, true),
  ('Selected Participant in the Poster Category – CCAPBN 2024', 'Kementerian Keuangan Republik Indonesia', 'Okt 2024', 'SMK Muhammadiyah Lebaksiu', 'I was selected as a participant in the Poster Category of the 2024 APBN Essay and Poster Competition (CCAPBN). This recognition reflects my creativity and ability to communicate complex ideas visually. My poster was designed to explain the impact of APBN on Indonesia''s youth and how it can contribute to the realization of the Golden Generation of 2045, in line with the competition''s theme "The Role of #UangKita in Realizing the Golden Generation of 2045."', 'Lampiran: Kategori Poster CCAPBN 2024.jpg', 6, true),
  ('2nd Runner-up of Indonesian Language Olympiad', 'HIMA Teknologi Universitas Terbuka', 'Jul 2024', 'SMK Muhammadiyah Lebaksiu', null, null, 7, true),
  ('Silver Medalist Economics Olympiad', 'HIMA PPKn FIS-H Universitas Negeri Makassar', 'Mar 2024', 'SMK Muhammadiyah Lebaksiu', null, null, 8, true),
  ('1st Winner of Digital Poster Competition', 'Universitas Kudus', 'Feb 2024', 'SMK Muhammadiyah Lebaksiu', null, null, 9, true),
  ('2nd Winner Islamic Cultural History Olympiad', 'UKM PIQSI UIN Prof. K.H. Saifuddin Zuhri', 'Jan 2024', 'SMK Muhammadiyah Lebaksiu', null, null, 10, true);

insert into public.organizations (name, role, period, association, description, display_order, is_published) values
  ('Pimpinan Ranting Ikatan Pelajar Muhammadiyah SMK Muhammadiyah Lebaksiu', 'Sekretaris II', 'Mar 2024–Mar 2025', 'SMK Muhammadiyah Lebaksiu', 'As an active member of Ikatan Pelajar Muhammadiyah (Muhammadiyah Student Association), I was entrusted with managing incoming and outgoing correspondence to maintain clear and organized communication across the organization. I also prepared activity reports, documented meeting minutes, and archived organizational agendas for future reference and evaluation.

In supporting the execution of various programs, I took part in scheduling meetings, summarizing key discussion points, and coordinating with different teams to ensure smooth operations.

I handled membership data and kept consistent communication with members to build strong internal connections. Important documents were also organized and stored systematically, allowing for quick and easy access when needed.', 1, true),
  ('Gerakan Kepanduan Hizbul Wathan Qobilah SMK Muhammadiyah Lebaksiu', 'Ketua Putra', 'Feb 2024–Feb 2025', 'SMK Muhammadiyah Lebaksiu', 'I made strategic decisions and led activities in line with the vision of Hizbul Wathan. Additionally, I planned and coordinated various programs to support the development of members'' character.

As a leader, I strived to be a positive role model, supported discipline, and encouraged members to continuously grow. I also fostered collaborations with schools and external organizations to create opportunities and expand networks for the members.

Moreover, I regularly evaluated the programs and prepared activity reports to ensure that each program was running smoothly and making a positive impact.', 2, true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800,
  array['image/jpeg','image/png','image/webp','image/avif','application/pdf','video/mp4','video/webm']
) on conflict (id) do update set public = true, file_size_limit = 52428800;
