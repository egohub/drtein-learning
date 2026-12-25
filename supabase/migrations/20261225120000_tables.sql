-- Tables. Text in two languages is jsonb: { "my": ..., "en": ... }.
-- Nobody gets access here; 20261225120100_access.sql opens what each role may read and write.
create schema private;
create domain public.bilingual as jsonb check (value is null or (value ? 'my' and value ? 'en'));

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  name text not null default '' check (length(name) <= 120),
  suspended boolean not null default false,
  joined_at timestamptz not null default now()
);

create table public.staff (
  user_id uuid primary key references public.profiles on delete cascade,
  name text not null check (name <> ''),
  role text not null check (role in ('owner', 'editor', 'finance', 'support')),
  active boolean not null default true
);
-- The owner can do everything, so it isn't listed.
create table public.role_permissions (
  role text check (role in ('editor', 'finance', 'support')),
  permission text check (permission in ('payments', 'content', 'students', 'reports', 'settings')),
  primary key (role, permission)
);
insert into public.role_permissions values ('editor', 'content'), ('finance', 'payments'), ('finance', 'reports'), ('support', 'students');

-- Catalogue
create table public.categories (id text primary key, name public.bilingual not null, sort int not null default 0);
create table public.topics (id text primary key, name public.bilingual not null, sort int not null default 0);
create table public.instructors (id text primary key, name public.bilingual not null, degrees text, bio public.bilingual, sort int not null default 0);
create table public.courses (
  id text primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title public.bilingual not null,
  summary public.bilingual not null,
  objectives public.bilingual,
  category text not null references public.categories,
  instructor_id text not null references public.instructors,
  access text not null check (access in ('purchase', 'free', 'subscription')),
  price int not null default 0 check (price >= 0),
  status text not null default 'draft' check (status in ('draft', 'soon', 'available')),
  curve text not null default 'ecg',
  tone text not null default 'dark',
  sort int not null default 0,
  check (access <> 'purchase' or price > 0)
);
create table public.sections (id text primary key, course_id text not null references public.courses, title public.bilingual not null, sort int not null default 0);
create index on public.sections (course_id);
create table public.lessons (id text primary key, section_id text not null references public.sections, title public.bilingual not null, duration int not null check (duration > 0), sort int not null default 0);
create index on public.lessons (section_id);
-- Kept apart from the lesson, because the curriculum is public and the video isn't.
create table public.lesson_videos (lesson_id text primary key references public.lessons on delete cascade, video_id text not null);
create table public.ebooks (id text primary key, course_id text not null references public.courses, title public.bilingual not null, summary public.bilingual not null, status text not null default 'draft' check (status in ('draft', 'available')), sort int not null default 0);
create index on public.ebooks (course_id);
create table public.ebook_contents (ebook_id text primary key references public.ebooks on delete cascade, content jsonb not null);

create table public.questions (
  id text primary key,
  topic text not null references public.topics,
  type text not null check (type in ('single', 'multiple', 'boolean', 'short')),
  stem public.bilingual not null,
  options jsonb,
  answer jsonb not null,
  explanation public.bilingual not null,
  status text not null default 'active' check (status in ('active', 'retired')),
  sort int not null default 0
);
create index on public.questions (topic);
create table public.exams (
  id text primary key,
  course_id text not null references public.courses,
  title public.bilingual not null,
  count int not null check (count between 1 and 200),
  minutes int not null check (minutes between 1 and 300),
  pass_percent int not null check (pass_percent between 1 and 100),
  max_attempts int not null check (max_attempts between 1 and 20),
  status text not null default 'draft' check (status in ('draft', 'available')),
  sort int not null default 0
);
create unique index one_open_exam_per_course on public.exams (course_id) where status = 'available';
create table public.exam_questions (exam_id text references public.exams on delete cascade, question_id text references public.questions, primary key (exam_id, question_id));
create index on public.exam_questions (question_id);

-- Money
create table public.plans (only_row boolean primary key default true check (only_row), monthly int not null check (monthly > 0), yearly int not null, check (yearly > 0 and yearly < monthly * 12));
create table public.payment_accounts (method text primary key check (method in ('kbzpay', 'wavepay', 'bank')), name text not null, number text not null);
create table public.coupons (
  code text primary key check (code ~ '^[A-Z0-9-]{3,20}$'),
  kind text not null check (kind in ('percent', 'fixed')),
  amount int not null check (amount > 0 and (kind <> 'percent' or amount <= 90)),
  course_id text references public.courses,
  expires_at date,
  max_uses int check (max_uses > 0),
  active boolean not null default true
);
create sequence private.order_number start 1001;
create table public.orders (
  id text primary key,
  user_id uuid not null references public.profiles,
  course_id text not null references public.courses,
  amount int not null check (amount > 0),
  coupon text references public.coupons on update cascade,
  method text not null check (method in ('kbzpay', 'wavepay', 'bank')),
  status text not null default 'awaiting' check (status in ('awaiting', 'checking', 'approved', 'rejected')),
  reference text,
  receipt_path text,
  reason text check (reason in ('unclear', 'amount', 'reference', 'missing')),
  created_at timestamptz not null default now()
);
create index on public.orders (user_id);
create index on public.orders (status);
create unique index one_open_order_per_course on public.orders (user_id, course_id) where status <> 'approved';
-- The last guard against approving one transfer twice.
create unique index one_approval_per_transfer on public.orders (method, reference) where status = 'approved';
create table public.order_events (id bigint generated always as identity primary key, order_id text not null references public.orders on delete cascade, status text not null, at timestamptz not null default now(), by_staff uuid references public.staff);
create index on public.order_events (order_id);

-- What a student has and does
create table public.enrollments (
  user_id uuid references public.profiles on delete cascade,
  course_id text references public.courses,
  via_plan boolean not null default false, -- Open only while the subscription runs.
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);
create index on public.enrollments (course_id);
create table public.subscriptions (user_id uuid primary key references public.profiles on delete cascade, plan text not null check (plan in ('monthly', 'yearly')), started_at timestamptz not null default now(), ends_at timestamptz not null);
create table public.lesson_progress (
  user_id uuid references public.profiles on delete cascade,
  lesson_id text references public.lessons on delete cascade,
  position int not null default 0,
  watched int not null default 0,
  done_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create index on public.lesson_progress (lesson_id);
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  exam_id text not null references public.exams,
  started_at timestamptz not null default now(),
  deadline timestamptz not null,
  answers jsonb not null default '{}',
  submitted_at timestamptz,
  asked text[] not null,
  right_ids text[],
  percent int,
  passed boolean
);
create index on public.attempts (user_id, exam_id);
create unique index one_running_exam on public.attempts (user_id) where submitted_at is null;
-- The questions as they were when the exam began, answers included. No role can read this table.
create table public.attempt_papers (attempt_id uuid primary key references public.attempts on delete cascade, questions jsonb not null);
create table public.certificates (
  number text primary key,
  user_id uuid not null references public.profiles,
  course_id text not null references public.courses,
  name text not null check (name <> ''),
  completed_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (user_id, course_id)
);
create table public.activity (id bigint generated always as identity primary key, user_id uuid not null references public.profiles on delete cascade, type text not null, course_id text references public.courses on delete cascade, lesson_id text references public.lessons on delete cascade, at timestamptz not null default now());
create index on public.activity (user_id, at desc);
create table public.audit_log (id bigint generated always as identity primary key, at timestamptz not null default now(), by_user uuid, by_name text, action text not null, target jsonb);

-- How many seconds of video may count for each second that passes. The sample player runs fast;
-- set this to 2.5 when a real video service is connected.
create table private.settings (only_row boolean primary key default true check (only_row), max_watch_speed numeric not null default 60);
insert into private.settings default values;
