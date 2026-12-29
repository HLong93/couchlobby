-- CouchLobby / weekend only. No per-visitor rows, event timestamps or raw payloads.
CREATE TABLE IF NOT EXISTS weekend_funnel_daily (
  day TEXT NOT NULL,
  release TEXT NOT NULL,
  variant TEXT NOT NULL,
  event TEXT NOT NULL,
  surface TEXT NOT NULL,
  cta_kind TEXT NOT NULL,
  hits INTEGER NOT NULL,
  PRIMARY KEY (day, release, variant, event, surface, cta_kind)
) WITHOUT ROWID;
