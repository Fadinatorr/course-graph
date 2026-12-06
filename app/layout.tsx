import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CourseGraph — CS degree planner",
  description:
    "Plan your CS semesters, catch prerequisite conflicts, and share the plan.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
