import { indexCourses } from "./catalog";
import { formatPrereq, prereqSatisfied } from "./prereq";
import type {
  Catalog,
  Issue,
  Plan,
  PlanAnalysis,
  RequirementProgress,
  Season,
  Term,
} from "./types";

export const MAX_TERM_CREDITS = 18;

const SEASON_ORDER: Record<Season, number> = {
  spring: 0,
  summer: 1,
  fall: 2,
};

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function compareTerms(a: Term, b: Term): number {
  return a.year - b.year || SEASON_ORDER[a.season] - SEASON_ORDER[b.season];
}

export function termLabel(term: Term): string {
  return `${capitalize(term.season)} ${term.year}`;
}

export function termCredits(term: Term, catalog: Catalog): number {
  const byCode = indexCourses(catalog);
  return term.courses.reduce(
    (sum, code) => sum + (byCode.get(code)?.credits ?? 0),
    0,
  );
}

/** Eight fall/spring terms by default, starting at the catalog's start year. */
export function emptyPlan(
  catalog: Catalog,
  startYear = catalog.defaultStartYear,
  termCount = 8,
): Plan {
  const terms: Term[] = [];

  for (let index = 0; index < termCount; index += 1) {
    // Fall starts the academic year: Fall 2025, Spring 2026, Fall 2026, ...
    const year = startYear + Math.floor((index + 1) / 2);
    const season: Season = index % 2 === 0 ? "fall" : "spring";
    terms.push({
      id: `${year}-${season}`,
      year,
      season,
      courses: [],
    });
  }

  return { catalogId: catalog.id, terms };
}

/**
 * Pure plan analysis. The UI calls this on every change; tests call it
 * directly. Prerequisites must be completed strictly before the term, while
 * co-requisites may be taken in the same term.
 */
export function analyzePlan(catalog: Catalog, plan: Plan): PlanAnalysis {
  const byCode = indexCourses(catalog);
  const issues: Issue[] = [];
  const terms = [...plan.terms].sort(compareTerms);
  const completedEarlier = new Set<string>();
  const seen = new Map<string, string>();
  const unique = new Set<string>();
  let totalCredits = 0;

  for (const term of terms) {
    const label = termLabel(term);
    const available = new Set([...completedEarlier, ...term.courses]);
    let credits = 0;

    for (const code of term.courses) {
      const course = byCode.get(code);

      if (!course) {
        issues.push({
          severity: "error",
          code: "unknown-course",
          courseCode: code,
          termId: term.id,
          message: `${code} is not in the ${catalog.year} catalog.`,
        });
        continue;
      }

      credits += course.credits;
      if (!unique.has(code)) {
        unique.add(code);
        totalCredits += course.credits;
      }

      if (seen.has(code)) {
        issues.push({
          severity: "error",
          code: "duplicate-course",
          courseCode: code,
          termId: term.id,
          message: `${code} is planned twice (${seen.get(code)} and ${label}).`,
        });
      } else {
        seen.set(code, label);
      }

      if (
        course.offered &&
        course.offered.length > 0 &&
        !course.offered.includes(term.season)
      ) {
        issues.push({
          severity: "error",
          code: "not-offered",
          courseCode: code,
          termId: term.id,
          message: `${code} is not offered in ${label}. Offered: ${course.offered
            .map(capitalize)
            .join(", ")}.`,
        });
      }

      if (course.prereqs && !prereqSatisfied(course.prereqs, completedEarlier)) {
        issues.push({
          severity: "error",
          code: "unmet-prereq",
          courseCode: code,
          termId: term.id,
          message: `${code} requires ${formatPrereq(course.prereqs)} completed before ${label}.`,
        });
      }

      if (course.coreqs && !prereqSatisfied(course.coreqs, available)) {
        issues.push({
          severity: "error",
          code: "unmet-coreq",
          courseCode: code,
          termId: term.id,
          message: `${code} requires ${formatPrereq(course.coreqs)} in ${label} or earlier.`,
        });
      }
    }

    if (credits > MAX_TERM_CREDITS) {
      issues.push({
        severity: "warning",
        code: "credit-overload",
        termId: term.id,
        message: `${label} has ${credits} credits; ${MAX_TERM_CREDITS} is the recommended maximum.`,
      });
    }

    for (const code of term.courses) {
      completedEarlier.add(code);
    }
  }

  const requirements: RequirementProgress[] = catalog.requirements.map(
    (group) => {
      const completedCourses = group.courses.filter((code) => unique.has(code));
      const completedCredits = completedCourses.reduce(
        (sum, code) => sum + (byCode.get(code)?.credits ?? 0),
        0,
      );
      const targetCourses =
        group.kind === "all"
          ? group.courses.length
          : (group.minCourses ?? group.courses.length);

      return {
        id: group.id,
        name: group.name,
        kind: group.kind,
        satisfied:
          group.kind === "all"
            ? completedCourses.length === group.courses.length
            : completedCourses.length >= targetCourses,
        completedCourses,
        completedCredits,
        targetCourses,
        missingCourses:
          group.kind === "all"
            ? group.courses.filter((code) => !unique.has(code))
            : [],
      };
    },
  );

  return {
    issues,
    requirements,
    totalCredits,
    totalCourses: unique.size,
  };
}
