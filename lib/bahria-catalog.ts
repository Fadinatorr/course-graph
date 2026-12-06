import { courseReq } from "./prereq";
import type { Catalog } from "./types";

/**
 * Bahria University Islamabad — BS Computer Science, 2025 intake.
 *
 * Source: the university's published BS Computer Science roadmap
 * (Academic Roadmap, Islamabad) and the Fall 2025 prospectus.
 *
 * Scope: the CS core, capstone, internship, and the Cyber Security
 * specialization electives (choose 8 of 16). Math, general education,
 * professional certification, IDS optional, and Quran courses are excluded.
 * The roadmap does not publish offering seasons or prerequisites for the
 * specialization pool, so those fields are omitted rather than guessed; the
 * planner will not claim a course is unavailable until that data is verified.
 *
 * Theory and lab rows from the roadmap are combined into one planned course
 * (e.g. CSC 113 + CSL 113 = 4 credits).
 */
export const bahriaCatalog: Catalog = {
  id: "bahria-bscs-islamabad-2025",
  university: "Bahria University",
  campus: "Islamabad E-8",
  program: "BS Computer Science",
  year: "2025–2029",
  defaultStartYear: 2025,
  disclaimer:
    "Unofficial planner based on Bahria University Islamabad's published 2025 BS CS roadmap. Includes the CS core and the Cyber Security specialization (choose 8 of 16 electives). Math, general education, Quran, professional certification, and IDS optional courses are not included. Verify offerings and requirements in your CMS and with your advisor.",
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
      code: "CSC 114",
      title: "Introduction to Information & Communication Technology",
      credits: 3,
      labCode: "CSL 114",
      description:
        "Computing fundamentals, hardware and software, networks, and productivity tools.",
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
      code: "CSC 309",
      title: "Professional Practices",
      credits: 3,
      description:
        "Professional ethics, communication, teamwork, and the social context of computing.",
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
    // Cyber Security specialization pool: choose 8 of 16 (24 credits).
    // The published specialization table does not list prerequisites.
    {
      code: "CCS 380",
      title: "Information Assurance",
      credits: 3,
      description:
        "Security governance, risk, controls, and assurance across information systems.",
    },
    {
      code: "NIC 386",
      title: "Network Security",
      credits: 3,
      labCode: "NIL 386",
      description:
        "Securing networks: threats, firewalls, VPNs, intrusion detection, and defense in depth.",
    },
    {
      code: "CCS 382",
      title: "Secure Software Design and Development",
      credits: 3,
      labCode: "CCL 382",
      description:
        "Threat modeling, secure coding, and building security into the software lifecycle.",
    },
    {
      code: "CCS 383",
      title: "Digital Forensics and Incident Response",
      credits: 3,
      labCode: "CCL 383",
      description:
        "Evidence handling, forensic tooling, and responding to security incidents.",
    },
    {
      code: "CCS 384",
      title: "Applied Cryptography",
      credits: 3,
      labCode: "CCL 384",
      description:
        "Symmetric and public-key cryptography, hashing, signatures, and protocols.",
    },
    {
      code: "CCS 385",
      title: "Vulnerability Assessment and Penetration Testing",
      credits: 3,
      labCode: "CCL 385",
      description:
        "Finding, validating, and reporting vulnerabilities through ethical testing.",
    },
    {
      code: "CCS 386",
      title: "Ethics in Cyber Security",
      credits: 3,
      labCode: "CCL 386",
      description:
        "Professional ethics, law, privacy, and responsible disclosure in security.",
    },
    {
      code: "CCS 387",
      title: "Cloud Security",
      credits: 3,
      labCode: "CCL 387",
      description:
        "Cloud threat models, identity, encryption, and securing cloud workloads.",
    },
    {
      code: "CCS 388",
      title: "Embedded Systems Security",
      credits: 3,
      labCode: "CCL 388",
      description:
        "Security of firmware, IoT devices, and resource-constrained systems.",
    },
    {
      code: "CCS 389",
      title: "Artificial Intelligence for Cyber Security",
      credits: 3,
      labCode: "CCL 389",
      description:
        "Applying machine learning to detection, response, and security analytics.",
    },
    {
      code: "IOT 390",
      title: "IoT Security",
      credits: 3,
      labCode: "IOL 390",
      description:
        "Securing IoT architectures, devices, protocols, and data.",
    },
    {
      code: "CCS 391",
      title: "Open-Source Intelligence Techniques",
      credits: 3,
      labCode: "CCL 391",
      description:
        "Collecting and analyzing publicly available data for security investigations.",
    },
    {
      code: "CCS 392",
      title: "Cyber Security Policy and Governance",
      credits: 3,
      description:
        "Policy, compliance, standards, and governance for cyber security programs.",
    },
    {
      code: "CCS 393",
      title: "Quantum Security",
      credits: 3,
      labCode: "CCL 393",
      description:
        "Post-quantum cryptography and the security implications of quantum computing.",
    },
    {
      code: "CCS 394",
      title: "Blockchain and Web 3 Security",
      credits: 3,
      labCode: "CCL 394",
      description:
        "Security of distributed ledgers, smart contracts, and Web3 applications.",
    },
    {
      code: "CCS 395",
      title: "Wireless and Mobile Security",
      credits: 3,
      labCode: "CCL 395",
      description:
        "Threats and defenses for wireless networks and mobile platforms.",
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
        "CSC 114",
        "CSC 210",
        "CEN 122",
        "CSC 309",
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
      id: "cyber-security-electives",
      name: "Cyber Security specialization",
      kind: "choose",
      minCourses: 8,
      courses: [
        "CCS 380",
        "NIC 386",
        "CCS 382",
        "CCS 383",
        "CCS 384",
        "CCS 385",
        "CCS 386",
        "CCS 387",
        "CCS 388",
        "CCS 389",
        "IOT 390",
        "CCS 391",
        "CCS 392",
        "CCS 393",
        "CCS 394",
        "CCS 395",
      ],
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
    { termIndex: 0, courses: ["CSC 113", "CSC 114", "GSC 114"] },
    { termIndex: 1, courses: ["CSC 210", "CEN 122", "CSC 309"] },
    { termIndex: 2, courses: ["CSC 221", "CSC 220", "CSC 320"] },
    { termIndex: 3, courses: ["SEN 220", "CEN 327", "CSC 321"] },
    { termIndex: 4, courses: ["CSC 315", "CEN 223", "AIC 201", "CSC 407"] },
    {
      termIndex: 5,
      courses: ["CCS 380", "NIC 386", "CCS 382", "CCS 384", "CSC 490"],
    },
    {
      termIndex: 6,
      courses: ["CCS 383", "CCS 385", "CCS 387", "CCS 388", "FYP 400-I"],
    },
    { termIndex: 7, courses: ["FYP 400-II", "SDW 498"] },
  ],
};
