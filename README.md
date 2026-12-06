# CourseGraph

A prerequisite-aware semester planner for a CS major. Pick courses, assign them to semesters,
and see immediately when a prerequisite, offering season, or credit load breaks.

Built as a **fully static site**: no accounts, no backend, and the whole plan lives in the URL.

> **Status:** v1 against a demo catalog. The engine, UI, sharing, and tests are real; the course
> data is a clearly labeled sample until the target university's catalog is encoded.

## Features

- Add courses to any of 8 fall/spring semesters
- Live prerequisite checking, including AND/OR expressions and corequisites
- Offering-season checks (e.g., a spring-only course scheduled in fall)
- Duplicate-course and credit-overload detection
- Degree progress by requirement group (core + choose-N electives)
- Shareable URLs and localStorage persistence, no backend
- Catalog integrity checks at build time: duplicate codes, unknown references, prerequisite cycles

## Stack

| Layer      | Choice                                      |
| ---------- | ------------------------------------------- |
| Framework  | Next.js (App Router, TypeScript, static export) |
| Validation | Pure TypeScript engine                      |
| Tests      | Vitest                                      |
| Sharing    | URL-safe base64 in the location hash        |
| Styling    | Plain CSS                                   |

No database, no API routes, no auth. `next build` emits a static `out/` directory.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 34 engine tests
npm run typecheck
npm run build      # static site in out/
```

## Architecture

```
app/page.tsx            static entry; validates the catalog at build time
components/planner.tsx  state: plan, active term, URL persistence, sharing
components/course-panel.tsx  catalog grouped by requirement + add buttons
components/term-board.tsx    plan check + semester board
lib/types.ts            domain types
lib/prereq.ts           prerequisite evaluation and formatting
lib/catalog.ts          indexing + structural integrity checks (incl. cycle detection)
lib/plan.ts             pure plan analysis: issues, credits, requirement progress
lib/share.ts            encode/decode plans for URLs
lib/demo-catalog.ts     sample catalog (replace with the real school's data)
```

The UI calls one pure function, `analyzePlan(catalog, plan)`. Everything that matters is testable
without a browser, and swapping the catalog does not touch the engine or the UI.

### Validation rules

Errors: unknown course, duplicate course, unmet prerequisite, unmet corequisite, course not
offered that season.

Warnings: more than 18 credits in one term.

Requirement progress is reported separately because a plan is expected to be partial while it is
being built.

## Using a real catalog

1. Encode the school's CS requirements as a `Catalog` object (same shape as `lib/demo-catalog.ts`).
2. Set the real course codes, credits, offered seasons, prerequisites, and requirement groups.
3. Run `npm test` and `npm run build`; `validateCatalog` fails the build on bad references or cycles.
4. Update the disclaimer in `app/page.tsx` and the README.

Course data should be checked against the official catalog. Catalog ingestion (scraping/parsing)
is deliberately not part of v1; data is versioned by catalog year.

## Deploy

```bash
npm run build
# upload out/ to Cloudflare Pages, Netlify, GitHub Pages, or Vercel
```

No environment variables or server settings are required.

## Roadmap

- [ ] Encode the target university's real CS catalog
- [ ] Classmate feedback round
- [ ] Drag-and-drop between terms
- [ ] Suggested schedule generator
- [ ] "What if I fail/retake this course" simulation
- [ ] Multiple catalog years and majors
- [ ] Request-level tests (Playwright)

## Disclaimer

The included catalog is fictional and for demonstration only. CourseGraph is an unofficial
planning aid, not academic advising. Always verify requirements with your official catalog and
advisor.
