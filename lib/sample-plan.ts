import { emptyPlan } from "./plan";
import type { Catalog, Plan } from "./types";

/**
 * A valid eight-semester plan used by the "Example plan" button and tests.
 * Every prerequisite is taken strictly before the course that needs it.
 */
export function samplePlan(catalog: Catalog): Plan {
  const plan = emptyPlan(catalog);
  const byId = new Map(plan.terms.map((term) => [term.id, term]));

  const add = (termId: string, ...codes: string[]) => {
    const term = byId.get(termId);
    if (!term) throw new Error(`Unknown term ${termId}`);
    term.courses.push(...codes);
  };

  add("2025-fall", "CS 101");
  add("2026-spring", "CS 102");
  add("2026-fall", "CS 201", "CS 210");
  add("2027-spring", "CS 301", "CS 320");
  add("2027-fall", "CS 310", "CS 330", "CS 350");
  add("2028-spring", "CS 340", "CS 380");
  add("2028-fall", "CS 401", "CS 390");
  add("2029-spring", "CS 402");

  return plan;
}
