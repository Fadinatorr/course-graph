import { describe, expect, it } from "vitest";
import { bahriaCatalog } from "../lib/bahria-catalog";
import { demoCatalog } from "../lib/demo-catalog";
import { analyzePlan, emptyPlan, termCredits } from "../lib/plan";
import { samplePlan } from "../lib/sample-plan";
import type { Plan } from "../lib/types";

function findTerm(plan: Plan, id: string) {
  const term = plan.terms.find((candidate) => candidate.id === id);
  if (!term) throw new Error(`Missing term ${id}`);
  return term;
}

describe("emptyPlan", () => {
  it("builds eight fall/spring terms starting at the catalog year", () => {
    const plan = emptyPlan(demoCatalog);

    expect(plan.terms).toHaveLength(8);
    expect(plan.terms[0]).toMatchObject({ id: "2025-fall", season: "fall" });
    expect(plan.terms[1]).toMatchObject({ id: "2026-spring", season: "spring" });
    expect(plan.terms[7]).toMatchObject({ id: "2029-spring", season: "spring" });
    expect(plan.catalogId).toBe(demoCatalog.id);
  });
});

describe("samplePlan", () => {
  it("has no issues and completes every requirement", () => {
    const analysis = analyzePlan(demoCatalog, samplePlan(demoCatalog));

    expect(analysis.issues).toEqual([]);
    expect(analysis.totalCredits).toBe(43);
    expect(analysis.totalCourses).toBe(14);
    expect(analysis.requirements.every((group) => group.satisfied)).toBe(true);
  });

  it("counts credits per term", () => {
    const plan = samplePlan(demoCatalog);
    expect(termCredits(findTerm(plan, "2027-fall"), demoCatalog)).toBe(9);
  });
});

describe("Bahria suggested plan", () => {
  it("follows the published roadmap with no conflicts", () => {
    const analysis = analyzePlan(bahriaCatalog, samplePlan(bahriaCatalog));

    expect(analysis.issues).toEqual([]);
    expect(analysis.totalCredits).toBe(91);
    expect(analysis.totalCourses).toBe(28);
    expect(analysis.requirements.every((group) => group.satisfied)).toBe(true);

    const cyber = analysis.requirements.find(
      (group) => group.id === "cyber-security-electives",
    );
    expect(cyber?.completedCourses).toHaveLength(8);
    expect(cyber?.targetCourses).toBe(8);
    expect(cyber?.satisfied).toBe(true);
  });

  it("requires Data Structures before Design and Analysis of Algorithms", () => {
    const plan = emptyPlan(bahriaCatalog);
    findTerm(plan, "2026-fall").courses.push("CSC 321");

    const analysis = analyzePlan(bahriaCatalog, plan);
    const issue = analysis.issues.find(
      (candidate) =>
        candidate.code === "unmet-prereq" &&
        candidate.courseCode === "CSC 321",
    );

    expect(issue?.message).toContain("requires CSC 221 completed before Fall 2026");
  });

  it("does not invent season conflicts when offerings are unknown", () => {
    const analysis = analyzePlan(bahriaCatalog, samplePlan(bahriaCatalog));
    expect(analysis.issues.some((issue) => issue.code === "not-offered")).toBe(
      false,
    );
  });
});

describe("analyzePlan", () => {
  it("reports a prerequisite taken in the same term", () => {
    const plan = samplePlan(demoCatalog);
    findTerm(plan, "2026-spring").courses.push("CS 301");

    const analysis = analyzePlan(demoCatalog, plan);
    const issue = analysis.issues.find(
      (candidate) =>
        candidate.code === "unmet-prereq" &&
        candidate.courseCode === "CS 301",
    );

    expect(issue?.message).toContain("completed before Spring 2026");
  });

  it("reports a course that is not offered in the selected season", () => {
    const plan = samplePlan(demoCatalog);
    findTerm(plan, "2026-fall").courses.push("CS 320");

    const analysis = analyzePlan(demoCatalog, plan);
    const issue = analysis.issues.find(
      (candidate) =>
        candidate.code === "not-offered" && candidate.courseCode === "CS 320",
    );

    expect(issue?.message).toContain("Offered: Spring");
  });

  it("reports a course planned twice", () => {
    const plan = samplePlan(demoCatalog);
    findTerm(plan, "2026-spring").courses.push("CS 101");

    const analysis = analyzePlan(demoCatalog, plan);
    const issue = analysis.issues.find(
      (candidate) => candidate.code === "duplicate-course",
    );

    expect(issue?.message).toContain("CS 101 is planned twice");
  });

  it("warns when a term exceeds the credit limit", () => {
    const plan = emptyPlan(demoCatalog);
    findTerm(plan, "2025-fall").courses.push(
      "CS 101",
      "CS 201",
      "CS 210",
      "CS 301",
      "CS 310",
      "CS 320",
      "CS 330",
    );

    const analysis = analyzePlan(demoCatalog, plan);

    expect(
      analysis.issues.some((issue) => issue.code === "credit-overload"),
    ).toBe(true);
  });

  it("reports unknown course codes", () => {
    const plan = emptyPlan(demoCatalog);
    findTerm(plan, "2025-fall").courses.push("CS 999");

    const analysis = analyzePlan(demoCatalog, plan);

    expect(
      analysis.issues.some(
        (issue) =>
          issue.code === "unknown-course" && issue.courseCode === "CS 999",
      ),
    ).toBe(true);
  });

  it("tracks requirement progress separately from issues", () => {
    const plan = samplePlan(demoCatalog);
    findTerm(plan, "2029-spring").courses = [];

    const analysis = analyzePlan(demoCatalog, plan);
    const core = analysis.requirements.find((group) => group.id === "cs-core");
    const electives = analysis.requirements.find(
      (group) => group.id === "cs-electives",
    );

    expect(core?.satisfied).toBe(false);
    expect(core?.missingCourses).toEqual(["CS 402"]);
    expect(electives?.satisfied).toBe(true);
    expect(analysis.totalCredits).toBe(40);
  });

  it("counts choose-N progress from the pool", () => {
    const plan = emptyPlan(demoCatalog);
    findTerm(plan, "2025-fall").courses.push("CS 350", "CS 360");

    const analysis = analyzePlan(demoCatalog, plan);
    const electives = analysis.requirements.find(
      (group) => group.id === "cs-electives",
    );

    expect(electives?.completedCourses).toEqual(["CS 350", "CS 360"]);
    expect(electives?.satisfied).toBe(false);
    expect(electives?.targetCourses).toBe(3);
  });
});
