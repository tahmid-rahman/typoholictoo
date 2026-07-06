# Typoholic

A typing practice app in the spirit of MonkeyType — with a built-in mentor
that watches how you type, teaches you through a structured curriculum, and
tells you exactly what to fix next.

## Getting started

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Feature overview

**Test modes** — time, word count, quote, custom text. `1`–`4` to switch, `Tab` to restart, `?` for shortcuts.

**Mentor engine** (`src/engine/mentor.js`) — rule-based analysis of per-key
error rates, slow bigrams, rhythm/consistency, focus fade, and excessive
backspacing. One clear insight + a targeted practice drill per test. Tone is
configurable (Encouraging / Neutral / Drill Sergeant), each with genuinely
different phrasing.

**Learn — guided curriculum** (`src/data/lessons.js`, `src/components/Learn.jsx`)
— 18 lessons across 6 groups (Foundations → Reaching Up → Reaching Down →
Numbers & Symbols → Real Words → Speed & Endurance), unlocked sequentially.
Each lesson generates content scoped to specific keys (home row, top row,
punctuation, symbols, capitalization, etc.), grades you against an accuracy
threshold, awards 0–3 stars, and gives teacher-voice pass/fail feedback in
the same tone you picked for the mentor.

**Accounts & progress tracking** (`src/lib/authClient.js`) — sign up / log in,
with history, personal bests, streak, weak-spot profile, and lesson progress
all tracked per account. Currently backed by `localStorage` (see "Backend
integration" below for wiring up a real one) — but the UX, session handling,
and data model are all real and ready to swap in.

**Daily challenge** — same seeded word list for everyone each day.

**Dashboard** — WPM trend, personal bests, weekly mentor summary, and a
**keyboard heatmap** visualizing your error rate key-by-key at a glance.

**Settings** — 12 color themes, 5 sound packs (including a synthesized
typewriter and arcade pack — all generated via Web Audio, no audio files),
mentor tone, punctuation/numbers toggles.

**Shareable results** — exports the results card as a PNG.

**Motion** — Framer Motion for view/modal transitions, the mentor and lesson
feedback cards, button micro-interactions, confetti on a new PB. GSAP for the
results-screen count-up numbers and the daily-challenge banner shimmer.

## Backend integration

Everything under `src/lib/authClient.js` and the namespaced functions in
`src/engine/storage.js` currently run against `localStorage`, but the
function signatures already match a real backend's shape — swapping the
*implementation* is all that's needed. Two concrete options:

### Option A — Supabase (recommended, matches the original PRD's tech stack)

Create a project at supabase.com. You'll get a project URL like
`https://<project-ref>.supabase.co` and an anon public API key.

**Auth** (replaces `src/lib/authClient.js`):
| Function | Method & URL |
|---|---|
| `signUp` | `POST https://<project-ref>.supabase.co/auth/v1/signup` |
| `signIn` | `POST https://<project-ref>.supabase.co/auth/v1/token?grant_type=password` |
| `signOut` | `POST https://<project-ref>.supabase.co/auth/v1/logout` |
| `getCurrentUser` | `GET https://<project-ref>.supabase.co/auth/v1/user` (with the stored access token as `Authorization: Bearer <token>`) |

All requests need header `apikey: <your-anon-key>`.

**Progress data** (replaces the `get*`/`update*` functions in `storage.js`):
Supabase auto-generates a REST API (PostgREST) over your Postgres tables at
`https://<project-ref>.supabase.co/rest/v1/<table>`. Create tables `history`,
`bests`, `streaks`, `weakspots`, `lesson_progress`, `prefs`, each with a
`user_id` column, and a Row Level Security policy of `user_id = auth.uid()`
so users can only read/write their own rows. Example:
`GET https://<project-ref>.supabase.co/rest/v1/history?user_id=eq.<uid>&order=date.desc`

### Option B — Firebase

**Auth** (REST API, no SDK required):
| Function | Method & URL |
|---|---|
| `signUp` | `POST https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=<API_KEY>` |
| `signIn` | `POST https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=<API_KEY>` |
| `getCurrentUser` | `POST https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=<API_KEY>` |

**Progress data** — Firestore REST API:
`https://firestore.googleapis.com/v1/projects/<project-id>/databases/(default)/documents/users/<uid>/history`

Either way, the migration is localized to two files: `src/lib/authClient.js`
(auth calls) and `src/engine/storage.js` (swap the `localStorage` read/writes
for `fetch()` calls to the endpoints above, keyed by the same `ns` /
`user_id` value already threaded through the whole app).

## Bugs fixed since the first draft

- **Stale WPM sampler** — the live WPM chart read from a `setInterval`
  closure captured at test start, so it silently reported 0 all test. Now
  ref-based, and works in every mode (word-count mode had no chart at all
  before).
- **Word buffer exhaustion** in time mode for fast typists — buffer now
  extends dynamically.
- **Caret mispositioning on overtype** — fixed by rendering overtyped
  characters as individually measurable spans.
- **"New test" after a drill/daily challenge got stuck in the detour**
  instead of returning to your normal mode — now tracked and restored.
- **No backspace across word boundaries** — you can now correct the
  previous word, unless it was already marked correct.

## What's still a local stand-in, not production-grade

The auth system hashes passwords client-side (SHA-256 + salt) before storing
them in `localStorage` — fine for prototyping the UX, but real auth needs to
happen server-side. See "Backend integration" above.

## Project structure

```
src/
  data/
    words.js               word list, quotes, daily-challenge generator
    themes.js               12 curated themes
    lessons.js               18-lesson curriculum + unlock/star logic
  lib/
    authClient.js            local auth stand-in (see Backend integration)
  engine/
    useTypingTest.js         core test state machine
    mentor.js                 rule-based analysis, tones, drills, weekly summary, lesson feedback
    storage.js                 namespaced localStorage persistence (per-user)
    sound.js                   5 synthesized sound packs (Web Audio)
  components/
    Header.jsx                 nav, mode tabs, user menu
    TestScreen.jsx              live typing area
    ResultsScreen.jsx           stats, share card, mentor/lesson feedback
    MentorCard.jsx               mentor insight UI
    Learn.jsx                    lesson curriculum map
    Dashboard.jsx                 progress, weekly summary, keyboard heatmap
    KeyboardHeatmap.jsx           per-key error-rate visualization
    SettingsModal.jsx              themes, sound packs, tone, toggles
    ShortcutsModal.jsx             keyboard shortcuts reference
    CustomTextModal.jsx            paste-your-own-text entry
    DailyChallengeBanner.jsx       daily challenge entry point
    AuthModal.jsx                   sign up / log in
  App.jsx                       wires it all together
```
