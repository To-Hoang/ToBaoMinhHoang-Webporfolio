import { operations } from "./portfolio";

export const rootPath = "C:\\ARCHIVE\\";

export const archivePages = [
  { path: "", label: "Archive index", file: "INDEX.DAT", title: "Personnel archive" },
  { path: "PERSONNEL", label: "Personnel", file: "SUBJECT_001.DAT", title: "Personnel dossier" },
  { path: "OPERATIONS", label: "Operations", file: "OPS.DB", title: "Operational database" },
  { path: "CAPABILITIES", label: "Capabilities", file: "CAPABILITIES.DAT", title: "Capability assessment" },
  { path: "COMMUNICATIONS", label: "Communications", file: "CONTACT.TXT", title: "External communications" },
  { path: "EXPORT", label: "Export", file: "PERSONNEL_CV.PDF", title: "Document export" },
  { path: "SYSTEM", label: "System", file: "SYSTEM.LOG", title: "System records" },
  { path: "_RECOVERED", label: "Recovered", file: "", title: "Recovered directory" },
] as const;

export type ArchivePath = (typeof archivePages)[number]["path"];

export function archiveHref(path: ArchivePath) {
  return "#/" + path;
}

export function virtualLocation(path: ArchivePath) {
  return rootPath + path.replaceAll("/", "\\");
}

export function archivePage(path: ArchivePath) {
  return archivePages.find((page) => page.path === path)!;
}

const legacyPaths = new Map<string, ArchivePath>([
  ["HOME", ""],
  ["ARCHIVE", ""],
  ["USER", "PERSONNEL"],
  ["ABOUT", "PERSONNEL"],
  ["HISTORY", "PERSONNEL"],
  ["PERSONNEL/SUBJECT_001.DAT", "PERSONNEL"],
  ["PERSONNEL/EDUCATION.REC", "PERSONNEL"],
  ["PERSONNEL/CAPABILITIES.DAT", "CAPABILITIES"],
  ["PROJECT", "OPERATIONS"],
  ["WORK", "OPERATIONS"],
  ["CONTACT", "COMMUNICATIONS"],
  ["COMMS", "COMMUNICATIONS"],
  ["COMMUNICATIONS/CONTACT.TXT", "COMMUNICATIONS"],
  ["EXPORT/PERSONNEL_CV.PDF", "EXPORT"],
  ["RECOVERED", "_RECOVERED"],
  ["ARCHIVE/RECOVERED", "_RECOVERED"],
]);

export function resolveArchiveRoute(value: string): ArchivePath {
  const path = value.split("?")[0].replace(/^#?\/?/, "").replace(/\/+$/, "").toUpperCase();
  if (path.startsWith("OPERATIONS/")) return "OPERATIONS";
  return archivePages.find((page) => page.path === path)?.path ?? legacyPaths.get(path) ?? "";
}

export function readArchiveRoute() {
  return resolveArchiveRoute(window.location.hash || window.location.pathname);
}

export const recoveryNote = "The master index omits orphaned records. Inspect the root with DIR /A.";
export const recoveryFiles = [
  {
    name: "MESSAGE_001.TXT",
    text: "This directory was recovered from an incomplete index. The public personnel archive remains accessible through C:\\ARCHIVE. End of message.",
  },
  {
    name: "RECOVERY.LOG",
    text: "INDEX CHECK: incomplete\nARCHIVE COPY: readable\nORIGINAL SOURCE: unavailable\nRECOVERY STATUS: partial",
  },
];

type VirtualFile = { name: string; route: ArchivePath; query?: string } | { name: string; text: string; hidden?: boolean };

export const virtualFiles: Record<ArchivePath, VirtualFile[]> = {
  "": [{ name: "INDEX.DAT", route: "" }, { name: "README.OLD", text: recoveryNote, hidden: true }],
  PERSONNEL: [
    { name: "SUBJECT_001.DAT", route: "PERSONNEL" },
    { name: "EDUCATION.REC", route: "PERSONNEL" },
    { name: "CAPABILITIES.DAT", route: "CAPABILITIES" },
  ],
  OPERATIONS: [{ name: "OPS.DB", route: "OPERATIONS" }, ...operations.map((operation) => ({
    name: operation.slug + ".REC", route: "OPERATIONS" as const, query: operation.id,
  }))],
  CAPABILITIES: [{ name: "CAPABILITIES.DAT", route: "CAPABILITIES" }],
  COMMUNICATIONS: [{ name: "CONTACT.TXT", route: "COMMUNICATIONS" }],
  EXPORT: [{ name: "PERSONNEL_CV.PDF", route: "EXPORT" }],
  SYSTEM: [{ name: "SYSTEM.LOG", route: "SYSTEM" }, { name: "README.OLD", text: recoveryNote }],
  _RECOVERED: recoveryFiles,
};

export function listDirectory(path: ArchivePath, includeHidden = false) {
  const directories = path === ""
    ? archivePages.filter((page) => page.path && (includeHidden || page.path !== "_RECOVERED"))
      .map((page) => ({ name: page.path, directory: true }))
    : [];

  return [
    ...directories,
    ...virtualFiles[path].filter((file) => !("hidden" in file && file.hidden) || includeHidden)
      .map((file) => ({ name: file.name, directory: false })),
  ];
}

export function ArchiveMenu({ current, onNavigate }: { current: ArchivePath; onNavigate: () => void }) {
  return (
    <ul className="archive-menu-list">
      {archivePages.filter((page) => page.path !== "_RECOVERED" || current === "_RECOVERED").map((page) => (
        <li key={page.path}>
          <a
            className="archive-menu-link"
            href={archiveHref(page.path)}
            aria-current={current === page.path ? "page" : undefined}
            onClick={onNavigate}
          >
            <span className="menu-marker" aria-hidden="true">{current === page.path ? ">" : "·"}</span>
            {page.path ? page.path : "ARCHIVE"}
          </a>
        </li>
      ))}
    </ul>
  );
}

