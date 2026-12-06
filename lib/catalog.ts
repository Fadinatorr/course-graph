import { referencedCourses } from "./prereq";
import type { Catalog, Course } from "./types";

export function indexCourses(catalog: Catalog): Map<string, Course> {
  return new Map(catalog.courses.map((course) => [course.code, course]));
}

/**
 * Returns one prerequisite cycle as a path (`A → B → A`), or null when the
 * prerequisite graph is acyclic. Cycles would make a catalog impossible to
 * finish, so this is part of catalog integrity rather than plan checking.
 */
export function findPrereqCycle(catalog: Catalog): string[] | null {
  const byCode = indexCourses(catalog);
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const stack: string[] = [];
  let cycle: string[] | null = null;

  function visit(code: string): void {
    if (cycle) return;
    if (visiting.has(code)) {
      const start = stack.indexOf(code);
      cycle = [...stack.slice(start), code];
      return;
    }
    if (visited.has(code)) return;

    visiting.add(code);
    stack.push(code);

    const course = byCode.get(code);
    if (course) {
      for (const next of referencedCourses(course.prereqs)) {
        visit(next);
      }
    }

    stack.pop();
    visiting.delete(code);
    visited.add(code);
  }

  for (const course of catalog.courses) {
    visit(course.code);
  }

  return cycle;
}

/**
 * Structural checks for catalog data. These run at build time (and in tests)
 * so a bad data import fails loudly instead of producing a subtly wrong plan.
 */
export function validateCatalog(catalog: Catalog): string[] {
  const problems: string[] = [];
  const byCode = indexCourses(catalog);

  const seenCodes = new Set<string>();
  for (const course of catalog.courses) {
    if (seenCodes.has(course.code)) {
      problems.push(`Duplicate course code: ${course.code}`);
    }
    seenCodes.add(course.code);
  }

  for (const course of catalog.courses) {
    if (!course.title.trim()) {
      problems.push(`${course.code} has no title.`);
    }
    if (!Number.isInteger(course.credits) || course.credits <= 0) {
      problems.push(`${course.code} has invalid credits: ${course.credits}.`);
    }
    if (course.offered && course.offered.length === 0) {
      problems.push(`${course.code} has an empty offering list.`);
    }
    for (const ref of referencedCourses(course.prereqs)) {
      if (!byCode.has(ref)) {
        problems.push(`${course.code} requires unknown course ${ref}.`);
      }
    }
    for (const ref of referencedCourses(course.coreqs)) {
      if (!byCode.has(ref)) {
        problems.push(`${course.code} is co-requisite with unknown course ${ref}.`);
      }
    }
  }

  const seenGroups = new Set<string>();
  for (const group of catalog.requirements) {
    if (seenGroups.has(group.id)) {
      problems.push(`Duplicate requirement group id: ${group.id}`);
    }
    seenGroups.add(group.id);

    if (group.courses.length === 0) {
      problems.push(`Requirement group "${group.name}" has no courses.`);
    }
    for (const code of group.courses) {
      if (!byCode.has(code)) {
        problems.push(
          `Requirement group "${group.name}" references unknown course ${code}.`,
        );
      }
    }
    if (
      group.kind === "choose" &&
      (!group.minCourses ||
        !Number.isInteger(group.minCourses) ||
        group.minCourses < 1 ||
        group.minCourses > group.courses.length)
    ) {
      problems.push(
        `Requirement group "${group.name}" has an invalid minCourses value.`,
      );
    }
  }

  const cycle = findPrereqCycle(catalog);
  if (cycle) {
    problems.push(`Prerequisite cycle: ${cycle.join(" → ")}`);
  }

  return problems;
}
