-- Communities (CONTEXT.md, docs/telosgard-communities.md, ADR 0010): a Partner's audience on
-- Telosgard. The code is permanent: Invite Requests and Learners point to it.
CREATE TABLE communities (
  code         TEXT PRIMARY KEY,          -- lowercase a-z 0-9 and hyphens, 3-30 characters
  partner_name TEXT NOT NULL,
  bio_en       TEXT NOT NULL DEFAULT '',
  bio_fr       TEXT NOT NULL DEFAULT '',
  photo_key    TEXT,                      -- R2 key of the Partner's photo, or NULL
  status       TEXT NOT NULL DEFAULT 'active', -- active | paused
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);

-- The Community an Invite Request came through (only when its ref was an active Community's code).
ALTER TABLE invite_requests ADD COLUMN community TEXT;
CREATE INDEX invite_requests_by_community ON invite_requests (community);

-- The Learner's Community, copied from their Invite Request when the account is created.
ALTER TABLE "user" ADD COLUMN "community" text;
