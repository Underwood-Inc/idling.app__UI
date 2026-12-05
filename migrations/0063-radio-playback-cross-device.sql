-- Cross-device Idling Radio playback (station, now playing snapshot, optional synced volume)

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS radio_volume_sync_across_devices BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS radio_playback_state JSONB DEFAULT NULL;

COMMENT ON COLUMN users.radio_volume_sync_across_devices IS
  'When true, radio volume follows radio_playback_state.volume across devices instead of localStorage only.';

COMMENT ON COLUMN users.radio_playback_state IS
  'JSON: stationName, nowPlaying {title,artist,display,streamTitle}, volume (0-1), updatedAt (ISO).';