# CourseGraph

A prerequisite-aware semester planner for **Bahria University Islamabad's BS Computer Science
(2025 intake)**. Add courses to semesters and see immediately when a prerequisite, credit load, or
duplicate breaks.

Built as a **fully static site**: no accounts, no backend, and the whole plan lives in the URL.

> **Status:** core-catalog v1. The planner includes the published CS core, capstone, and
> internship (18 courses / 61 credits). Specialization electives, math, and general education
> courses are not included yet. Offering seasons are not published, so they are marked
> "verify in CMS" rather than guessed.

## Features

- Plan the published 8-semester Bahria core roadmap or build your own
- Live prerequisite checking (AND/OR expressions, corequisites)
- Duplicate-course and credit-overload detection
- Requirement progress: computing/CS core, support prerequisite, capstone, field experience
- Shareable URLs and localStorage persistence, with no backend
- Catalog integrity checks at build time: duplicate codes, unknown references, prerequisite cycles
- 41 engine tests, CI workflow, static deployment

## What's included

| Group | Courses |
| --- | --- |
| Computing & CS core | CSC 113, CSC 210, CEN 122, CSC 221, CSC 220, CSC 320, SEN 220, CEN 327, CSC 321, CSC 315, CEN 223, AIC 201, CSC 407, CSC 490 |
| Support prerequisite | GSC 114 |
| Capstone | FYP 400-I, FYP 400-II |
| Field experience | SDW 498 |

Theory and lab rows are combined into one planned course (e.g. CSC 113 + CSL 113 = 4 credits).
The capstone is split into two 3-credit halves because the roadmap lists two FYP semesters under
the same code.

**Not yet included:** specialization electives (8 courses / 24 credits), professional
certification, IDS optional, math and supporting courses, general education, and Quran courses.
This is a **core planner**, not a full degree audit.

## Data source

Based on Bahria University's public BS Computer Science roadmap for Islamabad and the Fall 2025
prospectus:

- https://bahria.edu.pk/Home/AcademicRoadmapDetails?roadmapId=41
- https://www.bahria.edu.pk/page/PageTemplate4?pageContentId=4688&WebsiteID=2

The student CMS requires a login and was not scraped. Offering seasons are deliberately omitted
from the catalog instead of being invented; the UI shows "Offering: check CMS" for those courses.
Verify every requirement with your official scheme of studies and advisor.

## Stack

| Layer      | Choice                                          |
| ---------- | ----------------------------------------------- |
| Framework  | Next.js (App Router, TypeScript, static export) |
| Engine     | Pure TypeScript                                 |
| Tests      | Vitest                                          |
| Sharing    | URL-safe base64 in the location hash            |
| Styling    | Plain CSS                                       |

No database, no API routes, no auth. `next build` emits a static `out/` directory.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 41 engine tests
npm run typecheck
npm run build      # static site in out/
```

## Architecture

```
app/page.tsx                 static entry; validates the catalog at build time
components/planner.tsx       state: plan, active term, URL persistence, sharing
components/course-panel.tsx  catalog grouped by requirement + add buttons
components/term-board.tsx    plan check + semester board
lib/types.ts                 domain types
lib/prereq.ts                prerequisite evaluation and formatting
lib/catalog.ts               indexing + structural checks (incl. cycle detection)
lib/plan.ts                  pure plan analysis: issues, credits, requirement progress
lib/share.ts                 encode/decode plans for URLs
lib/bahria-catalog.ts        Bahria Islamabad BSCS 2025 core catalog
lib/demo-catalog.ts          small sample catalog used by tests
```

The UI calls one pure function, `analyzePlan(catalog, plan)`. Everything that matters is testable
without a browser, and swappng the catalog does not touch the engine or the UI.

### Validation rules

Errors: unknown course, duplicate course, unmet prerequisite, unmet corequisite, course not
offered that season (only when offering data exists).

Warnings: more than 18 credits in one term.

Requirement progress is reported separately because a plan is expected to be partial while it is
being built.

## Adding courses or a new catalog

1. Edit `lib/bahria-catalog.ts` (or create a new `Catalog` object).
2. Add the course code to a requirement group, and add prerequisites if the official scheme lists them.
3. Run `npm test` and `npm run build`; `validateCatalog` fails the build on bad references or cycles.
4. Update the disclaimer in the catalog and the README.

Catalog ingestion (scraping/parsing) is deliberately out of scope. Data is versioned by catalog
year, and offering seasons should only be added when confirmed.

## Deploy

```bash
npm run build
# upload out/ to Cloudflare Pages, Netlify, GitHub Pages, or Vercel
```

No environment variables or server settings are required.

## Roadmap

- [ ] Confirm the scheme and campus against the student CMS
- [ ] Add the chosen specialization's 8 electives
- [ ] Add math / general education courses for a full degree audit
- [ ] Verify and encode offering seasons from CMS data
- [ ] Classmate feedback round
- [ ] Drag-and-drop between terms
- [ ] "What if I fail/retake this course" simulation
- [ ] Multiple catalog years and campuses
- [ ] Request-level tests (Playwright)

## Disclaimer

CourseGraph is an unofficial planning aid, not academic advising. It is not affiliated with or
endorsed by Bahria University. Course data was transcribed from public university documents and
may contain errors or lag behind the official scheme. Always verify with your official catalog,
CMS, and advisor.
