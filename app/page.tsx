import type { Metadata } from "next";
import { Planner } from "@/components/planner";
import { validateCatalog } from "@/lib/catalog";
import { bahriaCatalog } from "@/lib/bahria-catalog";

export const metadata: Metadata = {
  title: "CourseGraph — Bahria BS CS planner",
  description:
    "Plan your Bahria University CS semesters, catch prerequisite conflicts, and share the plan.",
};

export default function Home() {
  const problems = validateCatalog(bahriaCatalog);

  if (problems.length > 0) {
    throw new Error(`Invalid catalog:\n${problems.join("\n")}`);
  }

  return <Planner catalog={bahriaCatalog} />;
}
