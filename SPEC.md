# CourseGraph — Spec v1

## One-liner

A prerequisite-aware semester planner for one university's CS major. Pick courses, drop them
into semesters, and see immediately when a prerequisite, offering season, or credit load breaks.

## Who it's for

CS students at a single university who currently plan registration with a PDF checklist, a
spreadsheet, and guesswork. v1 targets one catalog year at one school.

## Core loop

1. Open the planner (no signup, no account).
2. Pick a term, add courses from the catalog.
3. The plan checker flags unmet prerequisites, wrong-term offerings, duplicates, and overloads.
4. Degree progress shows which requirement groups are complete.
5. Share the plan as a URL; return later and it's still there.

## v1 scope

- One university, one CS catalog year, semester system
- 8 fall/spring terms starting at catalog year
- Course requirements: core (all) + electives (choose N)
- Prerequisite expressions: course, AND, OR
- Corequisites supported by the engine
- Live validation, requirement progress, shareable URL, localStorage persistence
- Static site: no backend, no database, no accounts

## Non-goals (v1)

- Multiple majors/minors, transfer credit, grade rules ("C or better")
- Quarter calendars, summer terms, part-time schedules
- Live catalog scraping or auto-updates
- Auto-generated schedules
- Accounts, cloud sync, mobile app
- GPA calculation, professor reviews, seat availability

## Data model

- `Course`: code, title, credits, offered seasons, prereqs, coreqs
- `Prerequisite`: `course` | `all` | `any` (recursive expression tree)
- `RequirementGroup`: `all` or `choose N` from a course pool
- `Plan`: ordered `Term[]`, each with a season, year, and course codes
- Catalog is versioned data, validated at build time

## Validation rules

Errors:

- Unknown course code
- Duplicate course across terms
- Prerequisite not completed in an earlier term
- Corequisite not in the same term or earlier
- Course not offered in the selected season

Warnings:

- More than 18 credits in one term

Requirement progress is reported separately, not as an error, because a plan is expected to be
partial while it is being built.

## Architecture

```
app/page.tsx            static entry
components/planner.tsx  interactive planner state + layout
lib/types.ts            domain types
lib/prereq.ts           prerequisite evaluation and formatting
lib/catalog.ts          catalog index + integrity checks (dupes, refs, cycles)
lib/plan.ts             plan analysis: issues, credits, requirement progress
lib/share.ts            URL-safe plan encoding/decoding
lib/demo-catalog.ts     sample catalog (swapped for the real school's data)
```

- **Pure engine.** `analyzePlan(catalog, plan)` is a pure function; the UI is a thin shell.
- **Static export.** `next build` emits `out/`; host it anywhere for free.
- **No backend.** Plans live in the URL hash, with localStorage as a convenience.
- **Catalog as data.** Real catalog ingestion produces the same `Catalog` object.

## Success metrics (first month)

- 10 classmates create a plan
- 3 share a plan link
- 1 piece of feedback that changes the catalog or validation rules

## Milestones

1. Engine + demo catalog + tests (this week)
2. Planner UI + URL sharing (this week)
3. Real university catalog encoded (after catalog links are provided)
4. Classmate feedback round + fixes
5. Launch post in the school community

## Risks

- **Catalog accuracy.** Label the app unofficial, link the official catalog, add a "report an
  error" link. Never present it as advising.
- **Catalog drift.** Version catalog data by year; make updating it a documented data task.
- **Scope creep.** Multiple majors, quarters, and live scraping are explicitly out of v1.
- **Low traffic.** Campus distribution is the plan; a tool that saves students 30 minutes and a
  missed prerequisite is worth posting.

## Launch plan

- Deploy static build to Vercel/Cloudflare Pages
- Post in the university CS Discord/subreddit with a 30-second GIF
- Ask 5 classmates to plan their next two semesters and watch them do it
- Iterate on the top 3 confusions before adding features
