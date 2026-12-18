# Turning on the database and the AI tutor

The live site has no database and no AI key yet, so several features can't work. Visitors see these messages:

- **/join:** "Sign-ups are temporarily unavailable."
- **/activity:** "Sharing is temporarily unavailable. Your answers were not sent."
- **/research/api:** "Could not issue a key right now."
- **/practice:** "No AI is connected". The tutor falls back to scripted questions and can't read photos.

Whoever has the Vercel login for aria-learning.org can fix all of this in about 10 minutes. You need a free Neon account and an Anthropic API key.

Never paste a connection string or API key into a chat, an email, a GitHub issue or a file in the repository. They go in only two places: the Neon dashboard, where you copy them from, and Vercel's Environment Variables, where you paste them.

## 1. Create the database (Neon)

1. Sign in at console.neon.tech and click **New project**.
2. Name it `aria`. Pick the region **AWS US East (N. Virginia)**, which is closest to Vercel's default region, and the latest Postgres version.
3. On the project dashboard, click **Connect**. Make sure **Connection pooling** is on, then copy the connection string. It starts with `postgresql://` and contains `-pooler`.
   Keep it on your clipboard. You'll paste it into Vercel in step 3.

## 2. Create the tables

1. In Neon, open **SQL Editor**.
2. Paste the contents of each file from the repository's `db/` folder and click **Run**. Do one file at a time, in this order:
   1. `db/001_interest_signups.sql`: sign-ups from /join
   2. `db/002_activity_responses.sql`: answers shared from the teacher activity
   3. `db/003_study_events.sql`: the adult study. Its tables are created, but the study stays off on the live site unless someone sets `STUDY_ENABLED=true`, so don't set that.
   4. `db/004_api_keys.sql`: free API keys. Only a hash of each key is stored.
   5. `db/005_practice_stats.sql`: anonymous daily counters for /practice, including the daily cap on AI calls
3. Each run should end without an error. Running a file twice is harmless, because the tables use `create table if not exists`.

If you prefer the terminal, you can do the same from a local copy of the repository instead:
`node --env-file=.env.local scripts/apply-sql.mjs db/001_interest_signups.sql`, and so on for each file.
Running `vercel env pull .env.local` after step 3 gives you `.env.local`. Don't commit that file.

## 3. Add the settings in Vercel

1. Go to vercel.com and open the aria-learning.org project. Then go to **Settings**, then **Environment Variables**.
2. Add these. Tick **Production** and **Preview** for each.

| Name | Value | Needed for |
|---|---|---|
| `DATABASE_URL` | the Neon connection string from step 1 | sign-ups, activity sharing, API keys, practice counters, the AI daily cap |
| `ANTHROPIC_API_KEY` | a key from console.anthropic.com (**API Keys**, then **Create key**) | the AI tutor on /practice |

Optional settings. Leave them out to use the defaults:

| Name | Default | What it does |
|---|---|---|
| `PRACTICE_LLM_DAILY_CAP` | `500` | the most AI calls the tutor makes per day (UTC). After that, /practice goes back to scripted questions until the next day. |
| `PRACTICE_ANTHROPIC_MODEL` | `claude-haiku-5-5` | which Claude model the tutor uses |
| `OPENAI_API_KEY` and `PRACTICE_PROVIDER=openai` | not set | use OpenAI instead of Anthropic, as the fallback the code supports |

3. In the Anthropic console, set a monthly **spend limit** under **Limits** that you're comfortable with. The daily cap above is a second safety net.

## 4. Redeploy

New settings only take effect after a new deployment. Go to **Deployments**, open the menu (⋯) on the latest Production deployment, and choose **Redeploy**.

## 5. Check it worked

Open these in a browser after the deployment finishes:

- `https://aria-learning.org/api/join` should show `{"available":true}`.
- `https://aria-learning.org/api/activity` should show `{"available":true}`.
- `https://aria-learning.org/api/keys` should show `{"available":true}`.
- `https://aria-learning.org/api/practice-stats` should show numbers, not `{"error":"unavailable"}`.
- On /practice, the "No AI is connected" note should be gone. Paste a problem and you should get questions about your own steps.
- On /join, the "temporarily unavailable" notice should be gone, and the Join button should work. If you send a test sign-up, delete it afterwards in Neon: open **Tables**, then `interest_signups`.

If something still says unavailable, check three things. Each name must be spelled exactly as above. Production must be ticked. And you must have redeployed after adding the settings.
