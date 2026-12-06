"use client";

import { formatPrereq } from "@/lib/prereq";
import { indexCourses } from "@/lib/catalog";
import { termLabel } from "@/lib/plan";
import type {
  Catalog,
  Course,
  Plan,
  PlanAnalysis,
  Season,
} from "@/lib/types";

const SEASON_LABEL: Record<Season, string> = {
  fall: "Fall",
  spring: "Spring",
  summer: "Summer",
};

type CoursePanelProps = {
  catalog: Catalog;
  plan: Plan;
  analysis: PlanAnalysis;
  activeTermId: string;
  onAdd: (code: string) => void;
  onSelectTerm: (termId: string) => void;
};

export function CoursePanel({
  catalog,
  plan,
  analysis,
  activeTermId,
  onAdd,
  onSelectTerm,
}: CoursePanelProps) {
  const byCode = indexCourses(catalog);
  const activeTerm = plan.terms.find((term) => term.id === activeTermId);
  const plannedTerm = new Map(
    plan.terms.flatMap((term) =>
      term.courses.map((code) => [code, term] as const),
    ),
  );

  const groups = catalog.requirements.map((group) => {
    const progress = analysis.requirements.find(
      (candidate) => candidate.id === group.id,
    );
    const courses = group.courses
      .map((code) => byCode.get(code))
      .filter((course): course is Course => Boolean(course));

    return { group, progress, courses };
  });

  return (
    <aside className="panel catalog-panel" aria-labelledby="catalog-heading">
      <header className="panel-head">
        <div>
          <h2 id="catalog-heading">Course catalog</h2>
          <p>
            Adding to <strong>{activeTerm ? termLabel(activeTerm) : "—"}</strong>
          </p>
        </div>
        <select
          className="term-select"
          aria-label="Term to add courses to"
          value={activeTermId}
          onChange={(event) => onSelectTerm(event.target.value)}
        >
          {plan.terms.map((term) => (
            <option key={term.id} value={term.id}>
              {termLabel(term)}
            </option>
          ))}
        </select>
      </header>

      {groups.map(({ group, progress, courses }) => {
        const percent = progress
          ? Math.round(
              (progress.completedCourses.length / progress.targetCourses) * 100,
            )
          : 0;

        return (
          <section className="req-group" key={group.id}>
            <header>
              <div>
                <h3>{group.name}</h3>
                <p>
                  {group.kind === "all"
                    ? "Required"
                    : `Choose ${group.minCourses ?? 0}`}
                </p>
              </div>
              <span className={progress?.satisfied ? "req-count done" : "req-count"}>
                {progress?.completedCourses.length ?? 0}/
                {progress?.targetCourses ?? group.courses.length}
              </span>
            </header>
            <div className="req-bar" aria-hidden="true">
              <span style={{ width: `${Math.min(percent, 100)}%` }} />
            </div>

            <ul className="course-list">
              {courses.map((course) => {
                const inTerm = plannedTerm.get(course.code);
                const isPlanned = Boolean(inTerm);

                return (
                  <li key={course.code}>
                    <div className="course-info">
                      <div className="course-top">
                        <span className="course-code">{course.code}</span>
                        <span className="course-credits">
                          {course.credits} cr
                        </span>
                        {inTerm ? (
                          <span className="planned-badge">
                            {termLabel(inTerm)}
                          </span>
                        ) : null}
                      </div>
                      <p className="course-title" title={course.description}>
                        {course.title}
                      </p>
                      <p className="course-meta">
                        {course.prereqs
                          ? `Prereq: ${formatPrereq(course.prereqs)}`
                          : "No listed prerequisites"}
                        {course.labCode ? (
                          <>
                            <span aria-hidden="true"> · </span>
                            Lab {course.labCode}
                          </>
                        ) : null}
                        <span aria-hidden="true"> · </span>
                        {course.offered?.length
                          ? course.offered
                              .map((season) => SEASON_LABEL[season])
                              .join(", ")
                          : "Offering: check CMS"}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={isPlanned ? "add-button planned" : "add-button"}
                      disabled={isPlanned}
                      onClick={() => onAdd(course.code)}
                      aria-label={
                        inTerm
                          ? `${course.code} is already planned`
                          : `Add ${course.code} to ${
                              activeTerm ? termLabel(activeTerm) : "term"
                            }`
                      }
                      title={
                        inTerm
                          ? `Already in ${termLabel(inTerm)}`
                          : `Add to ${
                              activeTerm ? termLabel(activeTerm) : "term"
                            }`
                      }
                    >
                      {isPlanned ? "✓" : "+"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </aside>
  );
}
