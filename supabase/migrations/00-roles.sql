-- These two roles must exist before the image's migrate.sh runs.
-- DO NOT create 'authenticator' here — the image's init-scripts create it,
-- and a duplicate would crash postgres.
CREATE ROLE supabase_admin WITH LOGIN SUPERUSER PASSWORD 'client123';
CREATE ROLE supabase_auth_admin WITH LOGIN SUPERUSER PASSWORD 'client123';
