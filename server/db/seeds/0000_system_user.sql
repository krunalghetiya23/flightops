-- Canonical system owner for platform/reference-seeded rows.
--
-- Rows that a domain seed owns via a users foreign key (e.g. cards.created_by_id,
-- posts.author_id) need an owner that already exists when that seed runs. This
-- 0000 reference seed creates a stable `seed_system` user so:
--   * migrate.ts (deploy) inserts it BEFORE any owned-row seed — no FK violation,
--   * applySeeds (preview) does the same,
--   * the seed-FK gate sees a valid target for `created_by_id='seed_system'`.
--
-- Not a login: password_hash is a non-bcrypt sentinel, so no one can authenticate
-- as it. Omitted columns (role, must_change_password, timestamps) take their
-- schema defaults. Idempotent: safe to re-run on every deploy.
INSERT INTO "users" ("id", "email", "password_hash") VALUES
  ('seed_system', 'system@seed.local', '!')
ON CONFLICT ("id") DO NOTHING;
