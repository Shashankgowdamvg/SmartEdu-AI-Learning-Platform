CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

DO $$ BEGIN
  CREATE TYPE user_role_enum AS ENUM ('admin', 'student', 'instructor');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- TABLE: profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name  TEXT,
  avatar_url    TEXT,
  bio           TEXT,
  phone         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: user_roles
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_roles (
  id       UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id  UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role     user_role_enum NOT NULL DEFAULT 'student'
);

-- ============================================================
-- TABLE: courses
-- ============================================================
CREATE TABLE IF NOT EXISTS public.courses (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT NOT NULL,
  description  TEXT,
  category     TEXT,
  difficulty   TEXT,
  image_url    TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: course_modules
-- ============================================================
CREATE TABLE IF NOT EXISTS public.course_modules (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id    UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  content      TEXT,
  order_index  INTEGER DEFAULT 0,
  duration     TEXT
);

-- ============================================================
-- TABLE: enrollments
-- ============================================================
CREATE TABLE IF NOT EXISTS public.enrollments (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id    UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  progress     INTEGER DEFAULT 0,
  enrolled_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: assessments
-- ============================================================
CREATE TABLE IF NOT EXISTS public.assessments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  category    TEXT,
  difficulty  TEXT,
  duration    TEXT,
  questions   JSONB DEFAULT '[]',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: assessment_results
-- ============================================================
CREATE TABLE IF NOT EXISTS public.assessment_results (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assessment_id  UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score          INTEGER,
  completed_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: events
-- ============================================================
CREATE TABLE IF NOT EXISTS public.events (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT NOT NULL,
  date         TEXT,
  time         TEXT,
  location     TEXT,
  attendees    INTEGER DEFAULT 0,
  type         TEXT,
  description  TEXT
);

-- ============================================================
-- TABLE: event_registrations
-- ============================================================
CREATE TABLE IF NOT EXISTS public.event_registrations (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id       UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  registered_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: placements
-- ============================================================
CREATE TABLE IF NOT EXISTS public.placements (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name  TEXT NOT NULL,
  role          TEXT,
  location      TEXT,
  job_type      TEXT,
  salary        TEXT,
  description   TEXT,
  company_url   TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: job_applications
-- ============================================================
CREATE TABLE IF NOT EXISTS public.job_applications (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  placement_id  UUID NOT NULL REFERENCES public.placements(id) ON DELETE CASCADE,
  status        TEXT DEFAULT 'applied',
  applied_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: study_groups
-- ============================================================
CREATE TABLE IF NOT EXISTS public.study_groups (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,
  members      INTEGER DEFAULT 0,
  active       BOOLEAN DEFAULT true,
  topic        TEXT,
  description  TEXT,
  created_by   UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: study_group_members
-- ============================================================
CREATE TABLE IF NOT EXISTS public.study_group_members (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id  UUID NOT NULL REFERENCES public.study_groups(id) ON DELETE CASCADE,
  user_id   UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: chat_messages
-- ============================================================
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placements            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_groups          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_group_members   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages         ENABLE ROW LEVEL SECURITY;

-- profiles: users can read all, update own
CREATE POLICY "profiles_select_all"  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own"  ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "profiles_insert_own"  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- user_roles: read own
CREATE POLICY "user_roles_select_own" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);

-- courses: everyone can read
CREATE POLICY "courses_select_all" ON public.courses FOR SELECT USING (true);

-- course_modules: everyone can read
CREATE POLICY "course_modules_select_all" ON public.course_modules FOR SELECT USING (true);

-- enrollments: users manage own
CREATE POLICY "enrollments_select_own" ON public.enrollments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "enrollments_insert_own" ON public.enrollments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "enrollments_update_own" ON public.enrollments FOR UPDATE USING (auth.uid() = user_id);

-- assessments: everyone can read
CREATE POLICY "assessments_select_all" ON public.assessments FOR SELECT USING (true);

-- assessment_results: users manage own
CREATE POLICY "assessment_results_select_own" ON public.assessment_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "assessment_results_insert_own" ON public.assessment_results FOR INSERT WITH CHECK (auth.uid() = user_id);

-- events: everyone can read
CREATE POLICY "events_select_all" ON public.events FOR SELECT USING (true);

-- event_registrations: users manage own
CREATE POLICY "event_registrations_select_own" ON public.event_registrations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "event_registrations_insert_own" ON public.event_registrations FOR INSERT WITH CHECK (auth.uid() = user_id);

-- placements: everyone can read
CREATE POLICY "placements_select_all" ON public.placements FOR SELECT USING (true);

-- job_applications: users manage own
CREATE POLICY "job_applications_select_own" ON public.job_applications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "job_applications_insert_own" ON public.job_applications FOR INSERT WITH CHECK (auth.uid() = user_id);

-- study_groups: everyone can read
CREATE POLICY "study_groups_select_all" ON public.study_groups FOR SELECT USING (true);
CREATE POLICY "study_groups_insert_auth" ON public.study_groups FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- study_group_members: users manage own
CREATE POLICY "study_group_members_select_all" ON public.study_group_members FOR SELECT USING (true);
CREATE POLICY "study_group_members_insert_own" ON public.study_group_members FOR INSERT WITH CHECK (auth.uid() = user_id);

-- chat_messages: users manage own
CREATE POLICY "chat_messages_select_own" ON public.chat_messages FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "chat_messages_insert_own" ON public.chat_messages FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- AUTO-CREATE PROFILE ON SIGNUP TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- SEED DATA (sample data so the app has something to show)
-- ============================================================

INSERT INTO public.courses (title, description, category, difficulty, image_url) VALUES
  ('Introduction to Python', 'Learn Python fundamentals from scratch', 'Programming', 'Easy', null),
  ('Data Structures & Algorithms', 'Master DSA for interviews', 'Programming', 'Medium', null),
  ('Machine Learning Basics', 'Hands-on ML with scikit-learn', 'AI/ML', 'Hard', null),
  ('Web Development with React', 'Build modern web apps with React', 'Web', 'Medium', null),
  ('Business and Marketing', 'Master modern marketing strategies', 'Business', 'Easy', null),
  ('Personal Development', 'Build soft skills and leadership', 'Soft Skills', 'Easy', null)
ON CONFLICT DO NOTHING;

INSERT INTO public.assessments (title, category, difficulty, duration, questions) VALUES
  ('Python Fundamentals', 'Programming', 'Easy', '30 min', '[]'),
  ('Data Structures', 'Programming', 'Medium', '45 min', '[]'),
  ('Machine Learning Basics', 'AI/ML', 'Hard', '30 min', '[]'),
  ('Web Development', 'Web', 'Medium', '60 min', '[]')
ON CONFLICT DO NOTHING;

INSERT INTO public.events (title, date, time, location, attendees, type, description) VALUES
  ('Hackathon 2026', '2026-04-15', '09:00', 'Online', 100, 'Hackathon', '48-hour coding challenge to build innovative solutions'),
  ('Resume Writing Webinar', '2026-04-20', '18:00', 'Online', 30, 'Webinar', 'Expert tips on crafting ATS-friendly resumes'),
  ('Cloud Platforms Workshop', '2026-05-01', '10:00', 'Bangalore', 60, 'Workshop', 'Deep dive into AWS, Azure, and GCP cloud platforms'),
  ('Data Science Meetup', '2026-05-10', '17:00', 'Online', 75, 'Meetup', 'Network with data scientists and discuss industry trends')
ON CONFLICT DO NOTHING;

INSERT INTO public.placements (company_name, role, location, job_type, salary, description, company_url) VALUES
  ('TCS', 'Software Engineer', 'Bangalore', 'Full-time', '6-8 LPA', 'Looking for graduates with strong programming skills', 'https://www.tcs.com'),
  ('Infosys', 'Data Analyst', 'Hyderabad', 'Full-time', '5-7 LPA', 'Analyze data assets and create insights', 'https://www.infosys.com'),
  ('Wipro', 'UI Developer', 'Pune', 'Full-time', '5-8 LPA', 'Build user-friendly interfaces for web and mobile', 'https://careers.wipro.com'),
  ('Flipkart', 'ML Engineer', 'Bangalore', 'Full-time', '15-20 LPA', 'Build and deploy machine learning models', 'https://careers.flipkart.com')
ON CONFLICT DO NOTHING;

INSERT INTO public.study_groups (name, members, active, topic, description) VALUES
  ('Python Study Group', 12, true, 'Data Structures', 'Practice Python DSA problems together'),
  ('Web Dev Team', 8, true, 'React Hooks', 'Master React hooks and patterns'),
  ('ML Enthusiasts', 15, false, 'Neural Networks', 'Explore deep learning concepts'),
  ('DSA Practice', 20, true, 'Graph Algorithms', 'Daily DSA problem solving')
ON CONFLICT DO NOTHING;
