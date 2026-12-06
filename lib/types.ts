export type Season = "fall" | "spring" | "summer";

/** A recursive prerequisite expression: a single course, all of, or any of. */
export type Prereq =
  | { kind: "course"; code: string }
  | { kind: "all"; of: Prereq[] }
  | { kind: "any"; of: Prereq[] };

export type Course = {
  code: string;
  title: string;
  credits: number;
  /** Lab course code when theory and lab are planned together (e.g. CSL 113). */
  labCode?: string;
  /** Omitted when offering seasons have not been verified for this catalog. */
  offered?: Season[];
  prereqs?: Prereq;
  coreqs?: Prereq;
  description?: string;
};

export type RequirementGroup = {
  id: string;
  name: string;
  kind: "all" | "choose";
  /** Required courses for "all", or the pool to choose from for "choose". */
  courses: string[];
  /** How many courses are needed when kind is "choose". */
  minCourses?: number;
};

export type SuggestedTerm = {
  /** Zero-based index into the generated fall/spring terms. */
  termIndex: number;
  courses: string[];
};

export type Catalog = {
  id: string;
  university: string;
  campus?: string;
  program: string;
  year: string;
  defaultStartYear: number;
  disclaimer?: string;
  suggestedPlan?: SuggestedTerm[];
  courses: Course[];
  requirements: RequirementGroup[];
};

export type Term = {
  id: string;
  year: number;
  season: Season;
  courses: string[];
};

export type Plan = {
  catalogId: string;
  terms: Term[];
};

export type IssueSeverity = "error" | "warning";

export type IssueCode =
  | "unknown-course"
  | "duplicate-course"
  | "unmet-prereq"
  | "unmet-coreq"
  | "not-offered"
  | "credit-overload";

export type Issue = {
  severity: IssueSeverity;
  code: IssueCode;
  message: string;
  termId?: string;
  courseCode?: string;
};

export type RequirementProgress = {
  id: string;
  name: string;
  kind: RequirementGroup["kind"];
  satisfied: boolean;
  completedCourses: string[];
  completedCredits: number;
  targetCourses: number;
  /** Only populated for "all" groups: the courses still missing from the plan. */
  missingCourses: string[];
};

export type PlanAnalysis = {
  issues: Issue[];
  requirements: RequirementProgress[];
  totalCredits: number;
  totalCourses: number;
};
