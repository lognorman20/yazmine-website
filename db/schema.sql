-- One row per person. "Subscribed" is derived per channel: consent_at set and opted_out_at null.
CREATE TABLE IF NOT EXISTS contacts (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name          text,
  email               text UNIQUE,
  phone               text UNIQUE,
  email_consent_at    timestamptz,
  email_opted_out_at  timestamptz,
  kit_subscriber_id   bigint,
  kit_synced_at       timestamptz,
  kit_sync_pending    boolean NOT NULL DEFAULT false,
  sms_consent_at      timestamptz,
  sms_consent_ip      inet,
  sms_consent_text    text,
  sms_opted_out_at    timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT contacts_has_channel CHECK (email IS NOT NULL OR phone IS NOT NULL)
);
