# CourseGraph — Spec v1.1

## One-liner

A prerequisite-aware semester planner for Bahria University Islamabad (E-8) BS Computer Science,
2025 intake, with the Cyber Security specialization. Pick courses, drop them into semesters, and
see immediately when a prerequisite, duplicate, or credit load breaks.

## Who it's for

Bahria University Islamabad E-8 CS students who started in Fall 2025 and currently plan
registration with the official roadmap, a spreadsheet, and guesswork. v1 targets one campus, one
intake, and one specialization.

## Core loop

1. Open the planner (no signup, no account).
2. Pick a term, add courses from the catalog.
3. The plan checker flags unmet prerequisites, duplicates, and overloads.
4. Degree progress shows core, specialization, capstone, and internship completion.
5. Share the plan as a URL; return later and it's still there.

## v1 scope

- One catalog: Bahria University Islamabad E-8, BS CS, 2025–2029
- Computing and CS core, support prerequisite, capstone, internship: 20 courses / 67 credits
- Cyber Security specialization: choose 8 of 16 electives / 24 credits
- Suggested plan: 28 courses / 91 credits
- 8 fall/spring terms starting in Fall 2025
- Prerequisite expressions: course, AND, OR; corequisites supported
- Live validation, requirement progress, shareable URL, localStorage persistence
- Static site: no backend, no database, no accounts

## Non-goals (v1)

- Math: GSC 221 Discrete Mathematics, GSC 122 Probability and Statistics, GSC 110 Calculus,
  GSC 121 Linear Algebra
- English, Pakistan Studies, Islamic Studies, social sciences, and Quran courses
- Professional certification and the IDS optional course
- Other specializations (AI, Data Science, Software Engineering, etc.)
- Offering-season enforcement (not published; the UI says "check CMS")
- Multiple campuses or catalog years
- Transfer credit, grade rules ("C or better"), part-time schedules
- Auto-generated schedules
- Accounts, cloud sync, mobile app
- Seat availability, professor reviews, GPA calculation

## Data model

- `Course`: code, title, credits, optional lab code, optional offered seasons, prereqs, coreqs
- `Prerequisite`: `course` | `all` | `any` (recursive expression tree)
- `RequirementGroup`: `all` or `choose N` from a course pool
- `Plan`: ordered `Term[]`, each with a season, year, and course codes
- `Catalog`: courses, requirements, disclaimer, optional suggested plan
- Catalog is versioned data, validated at build time

Bahria-specific decisions:

- Theory and lab rows are combined (CSC 113 + CSL 113 = 4 credits).
- FYP 400's two semesters are split into FYP 400-I and FYP 400-II; II requires I.
- Operating Systems has no prerequisite in the 2025 scheme (unlike the older prospectus scheme).
- The specialization table publishes 16 Cyber Security electives and eight slots, so the group is
  `choose 8`. The table does not publish elective prerequisites, so none are invented.
- The campus is labeled Islamabad E-8 based on the student's enrollment; the public roadmap is
  published for Islamabad. Verify against the CMS.
- Offering seasons are omitted rather than guessed; validation skips the season check.

## Validation rules

Errors:

- Unknown course code
- Duplicate course across terms
- Prerequisite not completed in an earlier term
- Corequisite not in the same term or earlier
- Course not offered in the selected season (only when offering data is present)

Warnings:

- More than 18 credits in one term

Requirement progress is reported separately because a plan is expected to be partial while it is
being built. A choose-8 group is satisfied once eight distinct electives from its pool are planned.

## Architecture

```
app/page.tsx                 static entry; validates the catalog at build time
components/planner.tsx       plan state, URL persistence, sharing
components/course-panel.tsx  catalog by requirement group
components/term-board.tsx    plan check + semester board
lib/types.ts                 domain types
lib/prereq.ts                prerequisite evaluation and formatting
lib/catalog.ts               catalog integrity checks (refs, dupes, cycles)
lib/plan.ts                  pure plan analysis: issues, credits, progress
lib/share.ts                 URL-safe plan encoding/decoding
lib/bahria-catalog.ts        Bahria E-8 BSCS 2025 core + Cyber Security catalog
lib/demo-catalog.ts          sample catalog for tests
```

- **Pure engine.** `analyzePlan(catalog, plan)` is a pure function; the UI is a thin shell.
- **Static export.** `next build` emits `out/`; host it anywhere for free.
- **No backend.** Plans live in the URL hash, with localStorage as a convenience.
- **Catalog as data.** Adding math/gen-ed courses or another specialization is a data change, not a
  rewrite.

## Data source

- https://bahria.edu.pk/Home/AcademicRoadmapDetails?roadmapId=41 (semester tables and the Cyber
  Security specialization table)
- https://www.bahria.edu.pk/page/PageTemplate4?pageContentId=4688&WebsiteID=2
- https://www.bahria.edu.pk/content/Downloads/8a20d607-4bfc-4e6b-859f-e8d369dac187.pdf

The student CMS requires authentication and was not scraped. Transcribed data may lag behind the
official scheme.

## Success metrics (first month)

- 10 classmates create a plan
- 3 share a plan link
- 1 piece of feedback that changes the catalog or validation rules

## Milestones

1. Engine + demo catalog + tests — done
2. Planner UI + URL sharing — done
3. Encode Bahria 2025 core catalog — done
4. Add the Cyber Security specialization (choose 8 of 16) — done
5. Confirm campus/scheme against the CMS and deploy
6. Classmate feedback round

## Risks

- **Catalog accuracy.** Label the app unofficial, link the official roadmap, show the disclaimer,
  and keep offering data out until verified.
- **Campus differences.** This catalog assumes Islamabad E-8; other campuses may differ and need
  their own catalog object.
- **Incomplete audit.** Math and general education are excluded, so 91 of 132 credits are modeled;
  the UI must not imply the plan is a complete degree check.
- **Catalog drift.** Version data by intake year; updating it is a documented data task.
- **Scope creep.** Other specializations, gen eds, quarters, and CMS scraping are explicitly out of
  v1.
- **Low traffic.** Campus distribution is the plan; a tool that saves students a missed
  prerequisite is worth posting.

## Launch plan

- Deploy the static build to Vercel/Cloudflare Pages
- Post in the Bahria CS Discord/WhatsApp groups with a 30-second GIF
- Ask 5 classmates to plan their next two semesters and watch them do it
- Iterate on the top 3 confusions before adding math/gen-ed courses
