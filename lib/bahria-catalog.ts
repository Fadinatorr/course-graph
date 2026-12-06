import { courseReq } from "./prereq";
import type { Catalog } from "./types";

/**
 * Bahria University Islamabad — BS Computer Science, 2025 intake.
 *
 * Source: the university's published BS Computer Science roadmap
 * (Academic Roadmap, Islamabad) and the Fall 2025 prospectus.
 *
 * Scope: the CS core plus the capstone and internship. Specialization
 * electives, professional certification, math, and general education courses
 * are deliberately excluded from v1. The published roadmap does not include
 * offering seasons, so `offered` is omitted rather than guessed; the planner
 * will not claim a course is unavailable in a term until that data is verified.
 *
 * Theory and lab rows from the roadmap are combined into one planned course
 * (e.g. CSC 113 + CSL 113 = 4 credits).
 */
export const bahriaCatalog: Catalog = {
  id: "bahria-bscs-islamabad-2025",
  university: "Bahria University",
  campus: "Islamabad",
  program: "BS Computer Science",
  year: "2025–2029",
  defaultStartYear: 2025,
  disclaimer:
    "Unofficial planner based on Bahria University Islamabad's published 2025 BS CS roadmap. Core courses only; electives, math, and general education are not included. Verify offerings and requirements in your CMS and with your advisor.",
  courses: [
    {
      code: "CSC 113",
      title: "Computer Programming",
      credits: 4,
      labCode: "CSL 113",
      description:
        "Problem solving with C++: control flow, functions, arrays, pointers, and files.",
    },
    {
      code: "GSC 114",
      title: "Applied Physics",
      credits: 3,
      labCode: "GSL 113",
      description: "Supporting science course required before Digital Design.",
    },
    {
      code: "CSC 210",
      title: "Object Oriented Programming",
      credits: 4,
      labCode: "CSL 210",
      prereqs: courseReq("CSC 113"),
      description:
        "Classes, objects, inheritance, polymorphism, and generic programming.",
    },
    {
      code: "CEN 122",
      title: "Digital Design",
      credits: 3,
      labCode: "CEL 122",
      prereqs: courseReq("GSC 114"),
      description: "Boolean algebra, combinational and sequential logic, and lab work.",
    },
    {
      code: "CSC 221",
      title: "Data Structure & Algorithm",
      credits: 4,
      labCode: "CSL 221",
      prereqs: courseReq("CSC 113"),
      description:
        "Lists, stacks, queues, trees, graphs, hashing, sorting, and complexity.",
    },
    {
      code: "CSC 220",
      title: "Database Management Systems",
      credits: 4,
      labCode: "CSL 220",
      description:
        "Relational modeling, SQL, normal forms, transactions, and indexes.",
    },
    {
      code: "CSC 320",
      title: "Operating System",
      credits: 4,
      labCode: "CSL 320",
      description:
        "Processes, threads, scheduling, synchronization, memory, and file systems.",
    },
    {
      code: "SEN 220",
      title: "Software Engineering",
      credits: 3,
      description:
        "Requirements, design, testing, project planning, and team process.",
    },
    {
      code: "CEN 327",
      title: "Computer Organization & Architecture",
      credits: 3,
      labCode: "CEL 327",
      description:
        "ISA, datapath, pipelining, memory hierarchy, and assembly-level programming.",
    },
    {
      code: "CSC 321",
      title: "Design and Analysis of Algorithms",
      credits: 3,
      prereqs: courseReq("CSC 221"),
      description:
        "Divide and conquer, greedy, dynamic programming, graphs, and NP-completeness.",
    },
    {
      code: "CSC 315",
      title: "Theory of Automata",
      credits: 3,
      description:
        "Finite automata, regular languages, context-free grammars, and Turing machines.",
    },
    {
      code: "CEN 223",
      title: "Computer Communication & Networks",
      credits: 4,
      labCode: "CEL 223",
      description:
        "Layering, TCP/IP, routing, congestion control, and network programming.",
    },
    {
      code: "AIC 201",
      title: "Artificial Intelligence",
      credits: 4,
      labCode: "AIL 201",
      description:
        "Search, games, probabilistic reasoning, and an introduction to machine learning.",
    },
    {
      code: "CSC 407",
      title: "Information Security",
      credits: 3,
      description:
        "Threat models, cryptography basics, secure systems, and security policy.",
    },
    {
      code: "CSC 490",
      title: "Introduction to Cloud Computing",
      credits: 3,
      description:
        "Virtualization, cloud service models, containers, and deploying applications.",
    },
    {
      code: "FYP 400-I",
      title: "Final Year Project — I",
      credits: 3,
      description:
        "Scope, design, and build the first half of the capstone project.",
    },
    {
      code: "FYP 400-II",
      title: "Final Year Project — II",
      credits: 3,
      prereqs: courseReq("FYP 400-I"),
      description:
        "Complete, evaluate, and present the capstone. The roadmap lists two 3-credit FYP semesters under FYP 400.",
    },
    {
      code: "SDW 498",
      title: "Field Experience / Internship",
      credits: 3,
      description:
        "Supervised industry experience, typically completed in a summer term.",
    },
  ],
  requirements: [
    {
      id: "computing-core",
      name: "Computing & CS core",
      kind: "all",
      courses: [
        "CSC 113",
        "CSC 210",
        "CEN 122",
        "CSC 221",
        "CSC 220",
        "CSC 320",
        "SEN 220",
        "CEN 327",
        "CSC 321",
        "CSC 315",
        "CEN 223",
        "AIC 201",
        "CSC 407",
        "CSC 490",
      ],
    },
    {
      id: "support-prerequisite",
      name: "Support prerequisite",
      kind: "all",
      courses: ["GSC 114"],
    },
    {
      id: "capstone",
      name: "Capstone",
      kind: "all",
      courses: ["FYP 400-I", "FYP 400-II"],
    },
    {
      id: "field-experience",
      name: "Field experience",
      kind: "all",
      courses: ["SDW 498"],
    },
  ],
  suggestedPlan: [
    { termIndex: 0, courses: ["CSC 113", "GSC 114"] },
    { termIndex: 1, courses: ["CSC 210", "CEN 122"] },
    { termIndex: 2, courses: ["CSC 221", "CSC 220", "CSC 320"] },
    { termIndex: 3, courses: ["SEN 220", "CEN 327", "CSC 321"] },
    { termIndex: 4, courses: ["CSC 315", "CEN 223", "AIC 201", "CSC 407"] },
    { termIndex: 5, courses: ["CSC 490"] },
    { termIndex: 6, courses: ["FYP 400-I"] },
    { termIndex: 7, courses: ["FYP 400-II", "SDW 498"] },
  ],
};
