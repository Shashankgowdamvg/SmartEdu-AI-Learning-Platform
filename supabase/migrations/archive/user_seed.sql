-- ============================================================
-- USER-LINKED SEED DATA
-- File: supabase/migrations/00000000000002_user_seed.sql
--
-- HOW TO USE:
-- 1. Start the stack:  docker compose up
-- 2. Sign up at:       http://localhost (or http://localhost:5173)
-- 3. Get your UUID:    psql -h localhost -U postgres -d postgres
--                      SELECT id FROM auth.users LIMIT 1;
-- 4. Replace MY_LOCAL_USER_UUID below with your real UUID
-- 5. Run this file:
--      psql -h localhost -U postgres -d postgres \
--           -f supabase/migrations/00000000000002_user_seed.sql
-- ============================================================

-- !! REPLACE THIS UUID WITH YOUR LOCAL USER'S UUID !!
\set local_user 'MY_LOCAL_USER_UUID'

-- ── PROFILE ──────────────────────────────────────────────────
INSERT INTO public.profiles (id, user_id, display_name, avatar_url, bio, phone, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  :'local_user',
  'hellworld',
  NULL, NULL, NULL,
  '2026-03-28 05:35:40.042895+00',
  '2026-03-28 05:35:40.042895+00'
) ON CONFLICT (user_id) DO NOTHING;


-- ── USER ROLE (admin) ─────────────────────────────────────────
INSERT INTO public.user_roles (id, user_id, role)
VALUES (
  gen_random_uuid(),
  :'local_user',
  'admin'
) ON CONFLICT DO NOTHING;


-- ── ENROLLMENTS ───────────────────────────────────────────────
INSERT INTO public.enrollments (id, user_id, course_id, progress, enrolled_at) VALUES
  (gen_random_uuid(), :'local_user', '1c95ce0d-78f6-4aa4-b841-f1d61e2c4879', 0, '2026-03-28 06:42:59.401356+00'),
  (gen_random_uuid(), :'local_user', '61c6a1ee-dca7-410a-b73b-00501428ffa2', 0, '2026-03-28 06:48:08.345930+00'),
  (gen_random_uuid(), :'local_user', '8c39ae97-4c6d-43c7-9c62-bfdbe35cfcc0', 0, '2026-03-28 06:48:13.822603+00')
ON CONFLICT DO NOTHING;


-- ── EVENT REGISTRATION ────────────────────────────────────────
INSERT INTO public.event_registrations (id, event_id, user_id, registered_at)
VALUES (
  gen_random_uuid(),
  '2342a589-740b-4bed-81cd-1164b506adb6',  -- Python Hackathon
  :'local_user',
  '2026-03-28 06:54:12.546382+00'
) ON CONFLICT DO NOTHING;


-- ── JOB APPLICATIONS ─────────────────────────────────────────
INSERT INTO public.job_applications (id, user_id, placement_id, status, applied_at) VALUES
  (gen_random_uuid(), :'local_user', '3be4cf8b-0f6d-4213-a76f-177becfbfbde', 'applied', '2026-03-28 05:54:58.918834+00'),  -- Atlassian Full Stack
  (gen_random_uuid(), :'local_user', '111f9294-7a1b-4127-a090-1bf842e36a53', 'applied', '2026-03-28 06:04:16.157495+00'),  -- Accenture Management Consultant
  (gen_random_uuid(), :'local_user', 'd227776b-afe4-4ea4-80be-ac38b6a86bbe', 'applied', '2026-03-28 15:51:06.150703+00')   -- ShareChat ML Intern
ON CONFLICT DO NOTHING;


-- ── ASSESSMENT RESULTS ────────────────────────────────────────
INSERT INTO public.assessment_results (id, assessment_id, user_id, score, completed_at) VALUES
  (gen_random_uuid(), '68260bb4-a337-46c8-b462-11bb0d18394c', :'local_user', 67, '2026-03-28 06:35:10.832996+00'),  -- Data Structures
  (gen_random_uuid(), '18854a0c-d3cc-4af0-b717-0c05294b55ee', :'local_user', 33, '2026-03-28 06:35:35.519753+00'),  -- Machine Learning Basics
  (gen_random_uuid(), '8e925316-ce5e-419c-abac-480580801acb', :'local_user', 33, '2026-03-28 06:35:49.949243+00')   -- SQL Mastery
ON CONFLICT DO NOTHING;
