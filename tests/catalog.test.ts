import { describe, expect, it } from "vitest";
import { findPrereqCycle, indexCourses, validateCatalog } from "../lib/catalog";
import { bahriaCatalog } from "../lib/bahria-catalog";
import { demoCatalog } from "../lib/demo-catalog";
import type { Catalog, Course, RequirementGroup } from "../lib/types";

function makeCatalog(
  courses: Course[],
  requirements: RequirementGroup[] = [],
): Catalog {
  return {
    id: "test",
    university: "Test University",
    program: "Test Program",
    year: "2025–26",
    defaultStartYear: 2025,
    courses,
    requirements,
  };
}

const course = (code: string, overrides: Partial<Course> = {}): Course => ({
  code,
  title: code,
  credits: 3,
  offered: ["fall"],
  ...overrides,
});

describe("demo catalog", () => {
  it("passes structural validation", () => {
    expect(validateCatalog(demoCatalog)).toEqual([]);
  });

  it("contains enough courses for a full plan", () => {
    expect(demoCatalog.courses.length).toBeGreaterThanOrEqual(16);
    expect(demoCatalog.requirements).toHaveLength(2);
  });
});

describe("Bahria catalog", () => {
  it("passes structural validation", () => {
    expect(validateCatalog(bahriaCatalog)).toEqual([]);
  });

  it("models the 2025 intake and combines theory with labs", () => {
    expect(bahriaCatalog.year).toBe("2025–2029");
    expect(bahriaCatalog.campus).toBe("Islamabad E-8");

    const programming = bahriaCatalog.courses.find(
      (course) => course.code === "CSC 113",
    );
    expect(programming?.credits).toBe(4);
    expect(programming?.labCode).toBe("CSL 113");
  });

  it("offers 16 Cyber Security electives and requires 8", () => {
    const group = bahriaCatalog.requirements.find(
      (candidate) => candidate.id === "cyber-security-electives",
    );

    expect(group?.kind).toBe("choose");
    expect(group?.minCourses).toBe(8);
    expect(group?.courses).toHaveLength(16);

    const electives = bahriaCatalog.courses.filter((course) =>
      group?.courses.includes(course.code),
    );
    expect(electives).toHaveLength(16);
    expect(electives.every((course) => course.credits === 3)).toBe(true);

    const networkSecurity = electives.find(
      (course) => course.code === "NIC 386",
    );
    expect(networkSecurity?.labCode).toBe("NIL 386");
  });

  it("does not invent offering seasons", () => {
    for (const course of bahriaCatalog.courses) {
      expect(course.offered).toBeUndefined();
    }
  });
});

describe("indexCourses", () => {
  it("indexes by course code", () => {
    const index = indexCourses(makeCatalog([course("CS 101")]));
    expect(index.get("CS 101")?.code).toBe("CS 101");
  });
});

describe("validateCatalog", () => {
  it("reports duplicate course codes", () => {
    const catalog = makeCatalog([course("CS 101"), course("CS 101")]);

    expect(validateCatalog(catalog)).toContain("Duplicate course code: CS 101");
  });

  it("reports unknown prerequisite references", () => {
    const catalog = makeCatalog([
      course("CS 102", {
        prereqs: { kind: "course", code: "CS 999" },
      }),
    ]);

    expect(validateCatalog(catalog)).toContain(
      "CS 102 requires unknown course CS 999.",
    );
  });

  it("reports unknown requirement references", () => {
    const catalog = makeCatalog([course("CS 101")], [
      { id: "core", name: "Core", kind: "all", courses: ["CS 999"] },
    ]);

    expect(validateCatalog(catalog)).toContain(
      'Requirement group "Core" references unknown course CS 999.',
    );
  });

  it("reports an invalid choose-N requirement", () => {
    const catalog = makeCatalog([course("CS 101")], [
      {
        id: "electives",
        name: "Electives",
        kind: "choose",
        courses: ["CS 101"],
        minCourses: 3,
      },
    ]);

    expect(validateCatalog(catalog)).toContain(
      'Requirement group "Electives" has an invalid minCourses value.',
    );
  });

  it("detects prerequisite cycles", () => {
    const catalog = makeCatalog([
      course("A", { prereqs: { kind: "course", code: "B" } }),
      course("B", { prereqs: { kind: "course", code: "C" } }),
      course("C", { prereqs: { kind: "course", code: "A" } }),
    ]);

    expect(findPrereqCycle(catalog)).toEqual(["A", "B", "C", "A"]);
    expect(validateCatalog(catalog)).toContain(
      "Prerequisite cycle: A → B → C → A",
    );
  });

  it("returns null when the graph is acyclic", () => {
    const catalog = makeCatalog([
      course("A"),
      course("B", { prereqs: { kind: "course", code: "A" } }),
    ]);

    expect(findPrereqCycle(catalog)).toBeNull();
  });

  it("reports courses with an empty offering list", () => {
    const catalog = makeCatalog([course("CS 101", { offered: [] })]);
    expect(validateCatalog(catalog)).toContain(
      "CS 101 has an empty offering list.",
    );
  });

  it("allows offerings to be unknown", () => {
    const catalog = makeCatalog([course("CS 101", { offered: undefined })]);
    expect(validateCatalog(catalog)).toEqual([]);
  });
});
