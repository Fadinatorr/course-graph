"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CoursePanel } from "./course-panel";
import { TermBoard } from "./term-board";
import { analyzePlan, emptyPlan } from "@/lib/plan";
import { samplePlan } from "@/lib/sample-plan";
import { decodePlan, encodePlan, planFromLocationHash } from "@/lib/share";
import type { Catalog, Plan } from "@/lib/types";

const STORAGE_KEY = "course-graph:plan";

export function Planner({ catalog }: { catalog: Catalog }) {
  const [plan, setPlan] = useState<Plan>(() => emptyPlan(catalog));
  const [activeTermId, setActiveTermId] = useState<string>(
    plan.terms[0]?.id ?? "",
  );
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<number | null>(null);

  useEffect(() => {
    const timer = noticeTimer;
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  // Restore from the shared URL first, then from localStorage.
  useEffect(() => {
    let restored: Plan | null = null;

    try {
      restored = planFromLocationHash(window.location.hash, catalog);
      if (!restored) {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) restored = decodePlan(stored, catalog);
      }
    } catch {
      // Storage can be unavailable in private modes; an empty plan is fine.
    }

    if (restored) {
      setPlan(restored);
      setActiveTermId(restored.terms[0]?.id ?? "");
    }
    setLoaded(true);
  }, [catalog]);

  // Keep the URL shareable and persist locally on every change.
  useEffect(() => {
    if (!loaded) return;

    const encoded = encodePlan(plan);

    try {
      window.localStorage.setItem(STORAGE_KEY, encoded);
    } catch {
      // Ignore storage failures; the URL still holds the plan.
    }

    const url = `${window.location.pathname}${window.location.search}#plan=${encoded}`;
    window.history.replaceState(null, "", url);
  }, [plan, loaded]);

  const analysis = useMemo(() => analyzePlan(catalog, plan), [catalog, plan]);

  function flash(message: string) {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 2600);
  }

  function addCourse(code: string) {
    if (plan.terms.some((term) => term.courses.includes(code))) {
      flash(`${code} is already in your plan.`);
      return;
    }

    setPlan((current) => ({
      ...current,
      terms: current.terms.map((term) =>
        term.id === activeTermId
          ? { ...term, courses: [...term.courses, code] }
          : term,
      ),
    }));
  }

  function removeCourse(termId: string, code: string) {
    setPlan((current) => ({
      ...current,
      terms: current.terms.map((term) =>
        term.id === termId
          ? { ...term, courses: term.courses.filter((item) => item !== code) }
          : term,
      ),
    }));
  }

  function loadExample() {
    const example = samplePlan(catalog);
    setPlan(example);
    setActiveTermId(example.terms[0]?.id ?? "");
    flash("Example plan loaded. Edit it freely.");
  }

  function resetPlan() {
    if (!window.confirm("Clear your entire plan?")) return;
    const blank = emptyPlan(catalog);
    setPlan(blank);
    setActiveTermId(blank.terms[0]?.id ?? "");
    flash("Plan cleared.");
  }

  async function sharePlan() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      flash("Share link copied. It contains your whole plan.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy your plan link:", window.location.href);
    }
  }

  const errors = analysis.issues.filter(
    (issue) => issue.severity === "error",
  ).length;
  const warnings = analysis.issues.filter(
    (issue) => issue.severity === "warning",
  ).length;

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-copy">
          <p className="kicker">
            CourseGraph · {catalog.university}
            {catalog.campus ? ` · ${catalog.campus}` : ""} · {catalog.year}
          </p>
          <h1>Plan your CS degree without guessing.</h1>
          <p className="lede">
            Add courses to semesters. CourseGraph checks prerequisites and credit
            loads as you go, so conflicts surface before registration.
          </p>
          <p className="demo-note">
            {catalog.disclaimer ??
              `Demo catalog for ${catalog.program}. Always verify with your official catalog and advisor.`}
          </p>
        </div>
        <div className="hero-actions">
          <button type="button" className="button primary" onClick={sharePlan}>
            {copied ? "Copied ✓" : "Share plan"}
          </button>
          <button type="button" className="button" onClick={loadExample}>
            Example plan
          </button>
          <button type="button" className="button ghost" onClick={resetPlan}>
            Reset
          </button>
        </div>
      </header>

      {notice ? (
        <p className="notice" role="status">
          {notice}
        </p>
      ) : null}

      <dl className="stats" aria-label="Plan summary">
        <div>
          <dt>Credits planned</dt>
          <dd>{analysis.totalCredits}</dd>
        </div>
        <div>
          <dt>Courses planned</dt>
          <dd>{analysis.totalCourses}</dd>
        </div>
        <div className={errors > 0 ? "stat bad" : "stat"}>
          <dt>Errors</dt>
          <dd>{errors}</dd>
        </div>
        <div className={warnings > 0 ? "stat warn" : "stat"}>
          <dt>Warnings</dt>
          <dd>{warnings}</dd>
        </div>
      </dl>

      <div className="layout">
        <CoursePanel
          catalog={catalog}
          plan={plan}
          analysis={analysis}
          activeTermId={activeTermId}
          onAdd={addCourse}
          onSelectTerm={setActiveTermId}
        />
        <TermBoard
          catalog={catalog}
          plan={plan}
          analysis={analysis}
          activeTermId={activeTermId}
          onSelectTerm={setActiveTermId}
          onRemove={removeCourse}
        />
      </div>

      <footer className="footer">
        <span>
          Static site · plans saved in your link · no account, no tracking
        </span>
        <span>
          Unofficial planning tool ·{" "}
          <a
            href="https://github.com/Fadinatorr/course-graph/issues/new"
            target="_blank"
            rel="noreferrer"
          >
            Report an issue
          </a>
        </span>
      </footer>
    </div>
  );
}
