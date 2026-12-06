import { describe, expect, it } from "vitest";
import {
  allOf,
  anyOf,
  courseReq,
  formatPrereq,
  prereqSatisfied,
  referencedCourses,
} from "../lib/prereq";

describe("prereqSatisfied", () => {
  it("checks a single course", () => {
    expect(prereqSatisfied(courseReq("CS 101"), new Set(["CS 101"]))).toBe(true);
    expect(prereqSatisfied(courseReq("CS 101"), new Set(["CS 102"]))).toBe(
      false,
    );
  });

  it("requires every child for an AND expression", () => {
    const prereq = allOf(courseReq("CS 101"), courseReq("CS 102"));

    expect(prereqSatisfied(prereq, new Set(["CS 101"]))).toBe(false);
    expect(prereqSatisfied(prereq, new Set(["CS 101", "CS 102"]))).toBe(true);
  });

  it("requires only one child for an OR expression", () => {
    const prereq = anyOf(courseReq("CS 101"), courseReq("CS 102"));

    expect(prereqSatisfied(prereq, new Set(["CS 101"]))).toBe(true);
    expect(prereqSatisfied(prereq, new Set(["CS 103"]))).toBe(false);
  });

  it("handles nesting", () => {
    const prereq = allOf(
      courseReq("CS 101"),
      anyOf(courseReq("CS 102"), courseReq("CS 103")),
    );

    expect(prereqSatisfied(prereq, new Set(["CS 101", "CS 103"]))).toBe(true);
    expect(prereqSatisfied(prereq, new Set(["CS 102", "CS 103"]))).toBe(false);
  });
});

describe("formatPrereq", () => {
  it("formats nested expressions with grouping", () => {
    const prereq = allOf(
      courseReq("CS 101"),
      anyOf(courseReq("CS 102"), courseReq("CS 103")),
    );

    expect(formatPrereq(prereq)).toBe("(CS 101 and (CS 102 or CS 103))");
  });

  it("does not wrap a single course", () => {
    expect(formatPrereq(courseReq("CS 101"))).toBe("CS 101");
    expect(formatPrereq(allOf(courseReq("CS 101")))).toBe("CS 101");
  });
});

describe("referencedCourses", () => {
  it("collects every code in the expression", () => {
    const prereq = allOf(
      courseReq("CS 101"),
      anyOf(courseReq("CS 102"), allOf(courseReq("CS 103"))),
    );

    expect(referencedCourses(prereq)).toEqual(["CS 101", "CS 102", "CS 103"]);
  });

  it("returns an empty list for an absent prereq", () => {
    expect(referencedCourses(undefined)).toEqual([]);
  });
});
