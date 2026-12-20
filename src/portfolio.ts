export const contactEmail = "tobaominhhoang@gmail.com";
export const githubProfile = "https://github.com/Hoang-To";
export const cvUrl = new URL("./assets/PERSONNEL_CV.PDF", import.meta.url).href;

export const operations = [
  {
    id: "OP-001",
    slug: "BONBON_AI",
    name: "BonBon AI",
    category: "Intelligent systems",
    classification: "Partial release",
    role: "Backend Developer",
    description: "Industry collaboration on an AI-powered virtual consultant with multiple agents, document retrieval, and escalation to human agents.",
    contributions: [
      "Developed metadata indexing and semantic search capabilities.",
      "Integrated document retrieval using Python, FastAPI, and cloud-based search.",
      "Collaborated with developers to integrate retrieval into the application.",
    ],
    assets: ["Python", "FastAPI", "RAG"],
    repository: null,
  },
  {
    id: "OP-002",
    slug: "GRID_PATHFINDER",
    name: "6×6 Grid Pathfinding Algorithm",
    category: "Algorithm development",
    classification: "Declassified",
    role: "Algorithm Developer",
    description: "A Java algorithm for enumerating valid paths across a 36-cell grid, visiting each cell exactly once in 35 moves.",
    contributions: ["Optimized recursive backtracking with search-space pruning to achieve execution below 5 ms in every tested case."],
    assets: ["Java", "Recursive backtracking", "Search-space pruning"],
    repository: "https://github.com/Hoang-To/DSA_Sem3_2024",
  },
  {
    id: "OP-003",
    slug: "AUCTION_SYSTEM",
    name: "Credit-Based Auction System",
    category: "Software systems",
    classification: "Declassified",
    role: "Software Developer",
    description: "An object-oriented C++ auction system supporting three user roles, developed in a five-person team.",
    contributions: ["Implemented credit transactions, bidding validation, and file-based persistence for two core data entities."],
    assets: ["C++", "Object-oriented programming", "File persistence"],
    repository: "https://github.com/Hoang-To/SED-2024C-Group11",
  },
  {
    id: "OP-004",
    slug: "BUGSPRAY",
    name: "Bugspray",
    category: "Web application",
    classification: "Declassified",
    role: "Full-stack Developer",
    description: "A full-stack bug tracker developed in a seven-person team, with 33 HTTP API endpoints.",
    contributions: [
      "Integrated GitHub webhooks for automated issue tracking and contributed to authentication, role-based access, and project management.",
      "Contributed to bug analytics with six-month reporting, issue filtering, and project-level statistics.",
    ],
    assets: ["Node.js", "Express.js", "MongoDB", "GitHub Webhooks"],
    repository: "https://github.com/lactosenham/COSC2634-BugSpray-BE",
  },
];

export const capabilityGroups = [
  { label: "Programming languages", skills: ["JavaScript", "Python", "Java", "C++"] },
  { label: "Frameworks and runtimes", skills: ["React", "Node.js", "Express.js", "FastAPI", "Tailwind CSS"] },
  { label: "Data systems", skills: ["MySQL", "MongoDB", "Firebase", "Azure Cosmos DB"] },
  { label: "AI and cloud", skills: ["RAG", "LangChain", "Azure OpenAI", "Azure AI Search"] },
  { label: "Developer tools", skills: ["GitHub"] },
];
