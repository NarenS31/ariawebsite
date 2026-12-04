-- Self-serve API keys for /api/pace. Apply by hand in the Neon SQL editor. No login, no names; email is optional and may be left null.
-- Only a SHA-256 hash of the key is stored, so a leaked database cannot reveal working keys. The key itself is shown once, when it is issued.

create table if not exists api_keys (
  id uuid primary key default gen_random_uuid(),
  key_hash text not null unique check (key_hash ~ '^[0-9a-f]{64}$'),
  key_prefix text not null check (char_length(key_prefix) between 8 and 20),   -- first characters of the key, so people can recognise theirs
  label text check (char_length(label) <= 80),
  email text check (email is null or (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  request_count bigint not null default 0 check (request_count >= 0),
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create index if not exists api_keys_created_idx on api_keys (created_at);
