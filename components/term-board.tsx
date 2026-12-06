"use client";

import { indexCourses } from "@/lib/catalog";
import { termCredits, termLabel } from "@/lib/plan";
import type { Catalog, Issue, Plan, PlanAnalysis, Term } from "@/lib/types";

type TermBoardProps = {
  catalog: Catalog;
  plan: Plan;
  analysis: PlanAnalysis;
  activeTermId: string;
  onSelectTerm: (termId: string) => void;
  onRemove: (termId: string, code: string) => void;
};

function IssueList({ issues }: { issues: Issue[] }) {
  if (issues.length === 0) {
    return (
      <p className="check-ok">
        No conflicts. Prerequisites and credit loads check out. Confirm offering
        seasons in your CMS.
      </p>
    );
  }

  return (
    <ul className="issues">
      {issues.map((issue, index) => (
        <li key={`${issue.code}-${issue.courseCode ?? issue.termId}-${index}`}>
          <span className={`dot ${issue.severity}`} aria-hidden="true" />
          <span>{issue.message}</span>
        </li>
      ))}
    </ul>
  );
}

function TermCard({
  catalog,
  term,
  active,
  onSelect,
  onRemove,
}: {
  catalog: Catalog;
  term: Term;
  active: boolean;
  onSelect: () => void;
  onRemove: (code: string) => void;
}) {
  const byCode = indexCourses(catalog);
  const credits = termCredits(term, catalog);

  return (
    <article className={active ? "term active" : "term"}>
      <header>
        <div>
          <h3>{termLabel(term)}</h3>
          <p>
            {credits} credits · {term.courses.length}{" "}
            {term.courses.length === 1 ? "course" : "courses"}
          </p>
        </div>
        <button
          type="button"
          className={active ? "term-target active" : "term-target"}
          aria-pressed={active}
          onClick={onSelect}
        >
          {active ? "Adding here" : "Add here"}
        </button>
      </header>

      {term.courses.length === 0 ? (
        <p className="term-empty">No courses yet</p>
      ) : (
        <ul className="term-courses">
          {term.courses.map((code) => {
            const course = byCode.get(code);

            return (
              <li key={code} className={course ? undefined : "unknown-course"}>
                <span className="course-code">{code}</span>
                <span className="course-name">
                  {course?.title ?? "Unknown course"}
                </span>
                <button
                  type="button"
                  className="remove"
                  onClick={() => onRemove(code)}
                  aria-label={`Remove ${code} from ${termLabel(term)}`}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}

export function TermBoard({
  catalog,
  plan,
  analysis,
  activeTermId,
  onSelectTerm,
  onRemove,
}: TermBoardProps) {
  const errors = analysis.issues.filter(
    (issue) => issue.severity === "error",
  ).length;
  const warnings = analysis.issues.length - errors;

  const status =
    errors > 0
      ? `${errors} ${errors === 1 ? "error" : "errors"}${
          warnings ? ` · ${warnings} ${warnings === 1 ? "warning" : "warnings"}` : ""
        }`
      : warnings > 0
        ? `${warnings} ${warnings === 1 ? "warning" : "warnings"}`
        : "No conflicts";

  return (
    <div className="board-column">
      <section className="panel check" aria-labelledby="check-heading">
        <header className="panel-head">
          <h2 id="check-heading">Plan check</h2>
          <span className={errors > 0 ? "pill bad" : warnings > 0 ? "pill warn" : "pill good"}>
            {status}
          </span>
        </header>
        <IssueList issues={analysis.issues} />
      </section>

      <section className="board" aria-labelledby="board-heading">
        <header className="board-head">
          <div>
            <h2 id="board-heading">Semester plan</h2>
            <p>Pick a term, then add courses from the catalog.</p>
          </div>
          <span className="board-count">
            {analysis.totalCredits} credits · {analysis.totalCourses} courses
          </span>
        </header>

        <div className="terms">
          {plan.terms.map((term) => (
            <TermCard
              key={term.id}
              catalog={catalog}
              term={term}
              active={term.id === activeTermId}
              onSelect={() => onSelectTerm(term.id)}
              onRemove={(code) => onRemove(term.id, code)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
