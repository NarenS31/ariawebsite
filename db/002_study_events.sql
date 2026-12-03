-- Adult validation study (/study). Apply by hand in the Neon SQL editor. Separate from interest_signups: no emails, no names, no IP, no user agent.
-- participant_id is a random UUID minted by the server when someone consents; it is not linkable to a person by anything stored here.

create table if not exists study_participants (
  participant_id uuid primary key,
  created_at timestamptz not null default now(),
  condition text not null check (condition in ('aria_pace', 'immediate_baseline')),
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  age_18_plus_attested boolean not null check (age_18_plus_attested = true)
);

-- One row per problem attempted (solved or skipped), written when the participant submits the two ratings.
create table if not exists study_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  participant_id uuid not null references study_participants (participant_id) on delete cascade,
  condition text not null check (condition in ('aria_pace', 'immediate_baseline')),
  problem_id text not null check (char_length(problem_id) between 1 and 40),
  problem_index smallint not null check (problem_index between 0 and 50),
  keystroke_pause_ms integer check (keystroke_pause_ms between 0 and 3600000),   -- longest gap between keystrokes before the first submission; covariate only
  first_response_ms integer check (first_response_ms between 0 and 3600000),
  time_on_task_ms integer not null check (time_on_task_ms between 0 and 7200000),
  solved boolean not null,
  attempts smallint not null check (attempts between 0 and 200),
  first_attempt_correct boolean,
  risk_at_first_attempt double precision check (risk_at_first_attempt between 0 and 1),
  hint_triggered_by text check (hint_triggered_by in ('system', 'user_request')),  -- who triggered the first hint on this problem; null = no hint
  system_hints smallint not null default 0 check (system_hints between 0 and 20),
  user_hints smallint not null default 0 check (user_hints between 0 and 20),
  helpfulness_1_5 smallint not null check (helpfulness_1_5 between 1 and 5),
  annoyance_1_5 smallint not null check (annoyance_1_5 between 1 and 5),
  unique (participant_id, problem_index)
);

create index if not exists study_events_participant_idx on study_events (participant_id);
create index if not exists study_events_condition_idx on study_events (condition);
