-- Invite Requests (CONTEXT.md, docs/landingPRD.md §5): a Visitor's request to join, answered by the
-- Owner or Support with an Invite Link. No IP address is stored with a request.
CREATE TABLE invite_requests (
  id          TEXT PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,      -- lower-cased
  level       TEXT NOT NULL,             -- new | demo | live
  news        INTEGER NOT NULL DEFAULT 0, -- opted in to product news
  lang        TEXT NOT NULL,             -- en | fr
  ref         TEXT,                      -- ?ref= tag the Visitor arrived with
  created_at  INTEGER NOT NULL,
  answered_at INTEGER,
  invite_id   TEXT
);
CREATE INDEX invite_requests_by_time ON invite_requests (created_at);

-- Short-lived spam counter: requests per hashed IP per hour. Rows older than an hour are deleted.
CREATE TABLE invite_request_rate (
  key          TEXT PRIMARY KEY,         -- SHA-256 of the IP address
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL
);
