import type { Metadata } from "next";
import { Planner } from "@/components/planner";
import { validateCatalog } from "@/lib/catalog";
import { demoCatalog } from "@/lib/demo-catalog";

export const metadata: Metadata = {
  title: "CourseGraph — CS degree planner",
  description:
    "Plan your CS semesters, catch prerequisite conflicts, and share the plan.",
};

export default function Home() {
  const problems = validateCatalog(demoCatalog);

  if (problems.length > 0) {
    throw new Error(`Invalid catalog:\n${problems.join("\n")}`);
  }

  return <Planner catalog={demoCatalog} />;
}
