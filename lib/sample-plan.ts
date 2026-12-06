import { emptyPlan } from "./plan";
import type { Catalog, Plan } from "./types";

/**
 * Builds the catalog's suggested plan when it has one. The plan is the
 * official roadmap placement (lightly filtered to the catalog's scope), not a
 * generated schedule; every entry is validated against the catalog.
 */
export function samplePlan(catalog: Catalog): Plan {
  const plan = emptyPlan(catalog);

  for (const entry of catalog.suggestedPlan ?? []) {
    const term = plan.terms[entry.termIndex];
    if (!term) {
      throw new Error(
        `Suggested plan references missing term index ${entry.termIndex}.`,
      );
    }

    for (const code of entry.courses) {
      if (!catalog.courses.some((course) => course.code === code)) {
        throw new Error(`Suggested plan references unknown course ${code}.`);
      }
      if (term.courses.includes(code)) {
        throw new Error(`Suggested plan repeats ${code} in ${term.id}.`);
      }
      term.courses.push(code);
    }
  }

  return plan;
}
