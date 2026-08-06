-- ── Admin users ───────────────────────────────────────────────
-- Stores which Firebase UIDs are granted admin access.
-- Add admins manually:
--   INSERT INTO admin_users (firebase_uid) VALUES ('YOUR_FIREBASE_UID');

CREATE TABLE IF NOT EXISTS admin_users (
    firebase_uid    VARCHAR(128)    PRIMARY KEY REFERENCES users(firebase_uid) ON DELETE CASCADE,
    granted_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);
