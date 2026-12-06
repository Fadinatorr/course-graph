# CourseGraph

A prerequisite-aware semester planner for **Bahria University Islamabad (E-8) — BS Computer
Science, 2025 intake**, with the **Cyber Security specialization**.

Add courses to semesters and see immediately when a prerequisite, duplicate, or credit load breaks.
Built as a **fully static site**: no accounts, no backend, and the whole plan lives in the URL.

**Live:** https://fadinatorr.github.io/course-graph/

> **Status:** v1.1. The planner covers **28 courses / 91 of the degree's 132 credits**: the
> computing core, capstone, internship, and choose 8 of 16 Cyber Security electives. Math, general
> education, Quran, professional certification, and IDS optional courses are not included yet.
> Offering seasons are not published, so they are marked "verify in CMS" instead of guessed.

## Features

- Plan the published 8-semester roadmap or build your own
- Live prerequisite checking (AND/OR expressions, corequisites)
- Cyber Security specialization progress: choose 8 of 16 electives
- Duplicate-course and credit-overload detection
- Requirement progress: computing/CS core, support prerequisite, specialization, capstone, field experience
- Shareable URLs and localStorage persistence, with no backend
- Catalog integrity checks at build time: duplicate codes, unknown references, prerequisite cycles
- 43 engine tests, CI workflow, static deployment

## What's included

| Group | Courses | Credits |
| --- | --- | --- |
| Computing & CS core | CSC 113, CSC 114, CSC 210, CEN 122, CSC 309, CSC 221, CSC 220, CSC 320, SEN 220, CEN 327, CSC 321, CSC 315, CEN 223, AIC 201, CSC 407, CSC 490 | 55 |
| Support prerequisite | GSC 114 | 3 |
| Cyber Security specialization | Choose 8 of 16 (below) | 24 |
| Capstone | FYP 400-I, FYP 400-II | 6 |
| Field experience | SDW 498 | 3 |
| **Suggested plan** | **28 courses** | **91** |

Theory and lab rows are combined into one planned course (e.g. CSC 113 + CSL 113 = 4 credits).
The capstone is split into two 3-credit halves because the roadmap lists two FYP semesters under the
same code.

### Cyber Security electives (choose 8)

CCS 380 Information Assurance · NIC 386 Network Security · CCS 382 Secure Software Design and
Development · CCS 383 Digital Forensics and Incident Response · CCS 384 Applied Cryptography ·
CCS 385 Vulnerability Assessment and Penetration Testing · CCS 386 Ethics in Cyber Security ·
CCS 387 Cloud Security · CCS 388 Embedded Systems Security · CCS 389 Artificial Intelligence for
Cyber Security · IOT 390 IoT Security · CCS 391 Open-Source Intelligence Techniques ·
CCS 392 Cyber Security Policy and Governance · CCS 393 Quantum Security · CCS 394 Blockchain and
Web 3 Security · CCS 395 Wireless and Mobile Security.

**Not yet included:** GSC 221 Discrete Mathematics, GSC 122 Probability and Statistics, GSC 110
Calculus, GSC 121 Linear Algebra, English/Pakistan Studies/Islamic Studies/social science courses,
Quran courses, professional certification, and the IDS optional course. The catalog is 36 courses
because it includes all 16 specialization options; a completed plan uses 8 of them.

## Data source

Based on Bahria University's public BS Computer Science roadmap (semester tables and the Cyber
Security specialization table), the Islamabad BSCS program page, and the Fall 2025 prospectus:

- https://bahria.edu.pk/Home/AcademicRoadmapDetails?roadmapId=41
- https://www.bahria.edu.pk/page/PageTemplate4?pageContentId=4688&WebsiteID=2
- https://www.bahria.edu.pk/content/Downloads/8a20d607-4bfc-4e6b-859f-e8d369dac187.pdf

The student CMS requires a login and was not scraped. The roadmap does not publish offering seasons
or prerequisites for the specialization pool, so those fields are omitted rather than invented; the
UI shows "Offering: check CMS" for those courses. The campus label follows the student's enrollment
at Islamabad E-8; verify every requirement with your official scheme of studies and advisor.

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
npm test           # 43 engine tests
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
lib/bahria-catalog.ts        Bahria E-8 BSCS 2025 core + Cyber Security catalog
lib/demo-catalog.ts          small sample catalog used by tests
```

The UI calls one pure function, `analyzePlan(catalog, plan)`. Everything that matters is testable
without a browser, and swapping the catalog does not touch the engine or the UI.

### Validation rules

Errors: unknown course, duplicate course, unmet prerequisite, unmet corequisite, course not
offered that season (only when offering data exists).

Warnings: more than 18 credits in one term.

Requirement progress is reported separately because a plan is expected to be partial while it is
being built. Choose-8 progress is satisfied once eight distinct electives are planned.

## Adding courses or a new catalog

1. Edit `lib/bahria-catalog.ts` (or create a new `Catalog` object).
2. Add the course code to a requirement group, and add prerequisites only when the official scheme
   lists them.
3. Run `npm test` and `npm run build`; `validateCatalog` fails the build on bad references or cycles.
4. Update the disclaimer in the catalog and the README.

Catalog ingestion (scraping/parsing) is deliberately out of scope. Data is versioned by catalog
year, and offering seasons should only be added when confirmed.

## Deploy

The app is a static export: `npm run build` writes `out/`.

### GitHub Pages

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds with `GITHUB_PAGES=true`
(base path `/course-graph`) and publishes `out/` to GitHub Pages. The workflow also runs the tests,
typecheck, and catalog validation before deploying.

The site is served at:

```
https://fadinatorr.github.io/course-graph/
```

### Other hosts

Upload `out/` to Cloudflare Pages, Netlify, or Vercel. Those hosts serve from the root, so build
without `GITHUB_PAGES` set. No environment variables or server settings are required.

## Feedback

Found a wrong prerequisite, a missing course, or something confusing? Open an issue:

https://github.com/Fadinatorr/course-graph/issues

When reporting catalog data, include the course code and a screenshot or link from your official
scheme so it can be verified.

## Roadmap

- [x] Encode the Bahria 2025 core catalog
- [x] Add the Cyber Security specialization (choose 8 of 16)
- [ ] Confirm the scheme and E-8 campus against the student CMS
- [ ] Add math, general education, Quran, professional certification, and IDS optional courses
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
