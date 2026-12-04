-- Anonymous practice counters (/practice). Apply by hand in the Neon SQL editor.
-- One row of totals per UTC day. No session ids, rooms, problems, answers, names, IP addresses or user agents.
create table if not exists practice_stats (
  day date primary key,
  sessions_started bigint not null default 0 check (sessions_started >= 0),
  turns_paced bigint not null default 0 check (turns_paced >= 0),
  hints_held bigint not null default 0 check (hints_held >= 0),
  llm_calls bigint not null default 0 check (llm_calls >= 0)   -- model calls reserved today; enforces PRACTICE_LLM_DAILY_CAP
);
