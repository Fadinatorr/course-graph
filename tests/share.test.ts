import { describe, expect, it } from "vitest";
import { bahriaCatalog } from "../lib/bahria-catalog";
import { demoCatalog } from "../lib/demo-catalog";
import { samplePlan } from "../lib/sample-plan";
import { decodePlan, encodePlan, planFromLocationHash } from "../lib/share";

describe("plan sharing", () => {
  it("round-trips a plan through the URL-safe encoding", () => {
    const plan = samplePlan(demoCatalog);
    const encoded = encodePlan(plan);
    const decoded = decodePlan(encoded, demoCatalog);

    expect(encoded).not.toMatch(/[+/=]/);
    expect(decoded?.terms.map((term) => term.courses)).toEqual(
      plan.terms.map((term) => term.courses),
    );
  });

  it("round-trips the Bahria suggested plan", () => {
    const plan = samplePlan(bahriaCatalog);
    const encoded = encodePlan(plan);
    const decoded = decodePlan(encoded, bahriaCatalog);

    expect(decoded).not.toBeNull();
    expect(decoded?.terms.map((term) => term.courses)).toEqual(
      plan.terms.map((term) => term.courses),
    );
  });

  it("reads a plan from a location hash", () => {
    const encoded = encodePlan(samplePlan(demoCatalog));
    const plan = planFromLocationHash(`#plan=${encoded}`, demoCatalog);

    expect(plan?.terms[0].courses).toEqual(["CS 101"]);
  });

  it("returns null for garbage", () => {
    expect(decodePlan("not-a-plan", demoCatalog)).toBeNull();
  });

  it("rejects unknown course codes", () => {
    const encoded = encodePlan({
      catalogId: demoCatalog.id,
      terms: [
        { id: "2025-fall", year: 2025, season: "fall", courses: ["CS 999"] },
      ],
    });

    expect(decodePlan(encoded, demoCatalog)).toBeNull();
  });

  it("rejects duplicate courses inside one term", () => {
    const encoded = encodePlan({
      catalogId: demoCatalog.id,
      terms: [
        {
          id: "2025-fall",
          year: 2025,
          season: "fall",
          courses: ["CS 101", "CS 101"],
        },
      ],
    });

    expect(decodePlan(encoded, demoCatalog)).toBeNull();
  });

  it("returns null when no plan parameter is present", () => {
    expect(planFromLocationHash("#other=1", demoCatalog)).toBeNull();
  });
});
