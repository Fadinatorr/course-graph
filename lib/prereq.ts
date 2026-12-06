import type { Prereq } from "./types";

export const courseReq = (code: string): Prereq => ({ kind: "course", code });

export const allOf = (...of: Prereq[]): Prereq => ({ kind: "all", of });

export const anyOf = (...of: Prereq[]): Prereq => ({ kind: "any", of });

export function prereqSatisfied(
  prereq: Prereq,
  completed: ReadonlySet<string>,
): boolean {
  switch (prereq.kind) {
    case "course":
      return completed.has(prereq.code);
    case "all":
      return prereq.of.every((child) => prereqSatisfied(child, completed));
    case "any":
      return prereq.of.some((child) => prereqSatisfied(child, completed));
  }
}

export function formatPrereq(prereq: Prereq): string {
  switch (prereq.kind) {
    case "course":
      return prereq.code;
    case "all":
    case "any":
      if (prereq.of.length === 1) return formatPrereq(prereq.of[0]);
      return `(${prereq.of
        .map(formatPrereq)
        .join(prereq.kind === "all" ? " and " : " or ")})`;
  }
}

/** Every course code referenced anywhere in a prerequisite expression. */
export function referencedCourses(prereq: Prereq | undefined): string[] {
  if (!prereq) return [];
  switch (prereq.kind) {
    case "course":
      return [prereq.code];
    case "all":
    case "any":
      return prereq.of.flatMap((child) => referencedCourses(child));
  }
}
