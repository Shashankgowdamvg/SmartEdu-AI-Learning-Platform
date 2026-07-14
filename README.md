# SmartEdu — AI-Powered Learning Platform

SmartEdu is a full-stack learning management system (LMS) built with React and Supabase. It provides students with courses, assessments, study groups, events, placement listings, and an AI-powered chatbot tutor (SmartBot) powered by SelfTrained model.

## Features

- **Courses** — Browse and enrol in courses across Computer Science, Business, and Personal Development
- **Course Modules** — Structured beginner-level content for every course
- **Assessments** — Timed quizzes with instant scoring
- **Study Groups** — Collaborative peer learning groups
- **Events** — Workshops, hackathons, and webinars with registration
- **Placements** — Job and internship listings with one-click apply
- **SmartBot** — AI chatbot tutor powered by SelfTrained model.
- **Admin Panel** — Manage courses, users, and platform content
- **Authentication** — Email/password signup and login via Supabase Auth

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| Backend / Auth / DB | Supabase (PostgreSQL + Row Level Security) |
| AI Chatbot | SelfTrained Model|
| Chat Service | Node.js + Express |
| Routing | React Router v6 |
| Data Fetching | TanStack Query (React Query) |

---

## Getting Started (Fresh Machine)

### Prerequisites

- [Node.js 18+](https://nodejs.org)
- [Git](https://git-scm.com)

---

### Step 1 — Clone the repository

```bash
git clone https://github.com/your-username/smartedu.git
cd smartedu
```

---

### Step 2 — Create your Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New Project**, give it a name (e.g. `smartedu`), set a database password, choose a region
3. Wait ~2 minutes for the project to provision

---

### Step 3 — Run the database migrations

In your Supabase dashboard go to **SQL Editor** and run the following files **in order**:

**Run 1 — Schema** (creates all tables, RLS policies, triggers):
- Copy the contents of `supabase/migrations/20260101000001_schema.sql` → paste → **Run**

**Run 2 — Seed data** (courses, assessments, events, placements, study groups, course modules):
- Copy the contents of `supabase/migrations/20260101000002_seed.sql` → paste → **Run**

Both will return "Success. No rows returned" — that is expected.

---

### Step 4 — Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env

VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key-here
VITE_SUPABASE_PROJECT_ID=your-project-id

VITE_CHAT_SERVICE_URL=http://localhost:3100
```

---

### Step 5 — Install dependencies

```bash
# Frontend
npm install

# Chat service
cd chat-service && npm install && cd ..
```

---

### Step 6 — Run the app

Open **two terminals**:

**Terminal 1 — Chat service:**
```bash
cd chat-service
# Running on http://localhost:3100
```

**Terminal 2 — Frontend:**
```bash
npm run dev
# http://localhost:8080
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

---

### Step 7 — Create your account and set admin role

1. Go to `/signup` and create an account
2. If email confirmation blocks login, disable it in Supabase: **Authentication → Settings → disable "Enable email confirmations"**
3. To grant yourself admin access, go to **Supabase SQL Editor** and run:

```sql
INSERT INTO public.user_roles (user_id, role)
VALUES ('your-user-uuid', 'admin');
```

Find your UUID at **Supabase dashboard → Authentication → Users**.

---

## Project Structure

```
smartedu/
├── src/
│   ├── components/        # Reusable UI components (Navbar, Sidebar, etc.)
│   ├── contexts/          # React context (AuthContext with isAdmin)
│   ├── integrations/      # Supabase client setup
│   ├── pages/             # Route-level pages (Dashboard, Courses, Admin, etc.)
│   └── main.tsx
├── chat-service/          # Node.js/Express AI chat backend (Groq)
│   └── index.js
├── supabase/
│   └── migrations/
│       ├── 20260101000001_schema.sql   # All tables + RLS policies
│       └── 20260101000002_seed.sql     # Courses, modules, seed data
├── .env.example           # Environment variable template
└── index.html
```

## Database Schema

14 tables with Row Level Security enabled:

| Table | Purpose |
|-------|---------|
| `profiles` | User display names and avatars |
| `user_roles` | admin / student / instructor roles |
| `courses` | Course catalogue |
| `course_modules` | Module content per course |
| `enrollments` | User course enrolments |
| `assessments` | Quiz definitions with questions |
| `assessment_results` | User quiz scores |
| `events` | Workshops, hackathons, webinars |
| `event_registrations` | User event sign-ups |
| `placements` | Job and internship listings |
| `job_applications` | User job applications |
| `study_groups` | Peer learning groups |
| `study_group_members` | Group membership |
| `chat_messages` | SmartBot conversation history |
