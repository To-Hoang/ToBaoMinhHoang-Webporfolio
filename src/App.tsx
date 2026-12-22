import { useEffect, useRef, useState } from "react";
import { ArchiveMenu, archiveHref, archivePage, readArchiveRoute, virtualLocation, type ArchivePath } from "./archive";
import { ArchiveDocuments } from "./ArchiveDocuments";
import { TerminalPanel } from "./TerminalPanel";
import { CrtMonitor } from "./CrtMonitor";
import { cvUrl } from "./portfolio";

type WipeStage = "fill" | "clear";
type Screen = ArchivePath | "boot";
const bootSessionKey = "5th-directive-booted";
const enableScreenTransitions = false;

function initialScreen(): Screen {
  try {
    if (sessionStorage.getItem(bootSessionKey)) return readArchiveRoute();
  } catch {
    // Continue when session storage is unavailable.
  }
  return "boot";
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(initialScreen);
  const [destination, setDestination] = useState<ArchivePath | null>(screen === "boot" ? null : screen);
  const [wipe, setWipe] = useState<WipeStage | null>(null);
  const [screenPowered, setScreenPowered] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const viewHeading = useRef<HTMLHeadingElement>(null);
  const documentView = useRef<HTMLDivElement>(null);
  const terminalInput = useRef<HTMLInputElement>(null);
  const terminalToggle = useRef<HTMLButtonElement>(null);
  const resumeTerminal = useRef(false);
  const previousScreen = useRef(screen);

  useEffect(() => {
    function syncScreen() {
      setDestination((current) => current === null ? null : readArchiveRoute());
      setMobileMenuOpen(false);
    }
    window.addEventListener("hashchange", syncScreen);
    return () => window.removeEventListener("hashchange", syncScreen);
  }, []);

  useEffect(() => {
    if (wipe || destination === null || destination === screen) return;
    if (!enableScreenTransitions || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setScreen(destination);
    } else {
      setWipe("fill");
    }
  }, [destination, screen, wipe]);

  useEffect(() => {
    if (wipe || destination !== screen || previousScreen.current === screen) return;
    previousScreen.current = screen;
    documentView.current?.scrollTo(0, 0);
    if (resumeTerminal.current && terminalOpen) {
      terminalInput.current?.focus({ preventScroll: true });
    } else {
      viewHeading.current?.focus({ preventScroll: true });
    }
    resumeTerminal.current = false;
  }, [destination, screen, wipe, terminalOpen]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (!screenPowered || wipe || screen === "boot" || event.defaultPrevented || event.isComposing ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target instanceof HTMLElement &&
          event.target.closest("input, textarea, select, button, summary, [contenteditable]")) return;

      if (event.key === "Escape" && mobileMenuOpen) {
        event.preventDefault();
        setMobileMenuOpen(false);
        return;
      }

      if (event.key === "Escape" && screen) {
        event.preventDefault();
        window.location.hash = archiveHref("");
        return;
      }

      if (!menu.current || !menu.current.getClientRects().length) return;
      const active = document.activeElement;
      if (!menu.current.contains(active) && active !== viewHeading.current && active !== document.body) return;
      const links = Array.from(menu.current.querySelectorAll("a"));
      const current = links.findIndex((link) => link === active);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const next = event.key === "ArrowDown" ? (current + 1) % links.length : (current <= 0 ? links.length - 1 : current - 1);
        links[next]?.focus();
      } else if (event.key === "Enter" && current < 0) {
        event.preventDefault();
        links[0]?.click();
      } else if (/^[1-9]$/.test(event.key)) {
        links[Number(event.key) - 1]?.click();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [screen, wipe, mobileMenuOpen, screenPowered]);

  function enterArchive() {
    try {
      sessionStorage.setItem(bootSessionKey, "1");
    } catch {
      // Continue when the boot screen cannot be remembered.
    }
    setDestination(readArchiveRoute());
  }

  function advanceWipe() {
    if (wipe === "fill" && destination !== null) {
      setScreen(destination);
      documentView.current?.scrollTo(0, 0);
      setWipe("clear");
    } else {
      setWipe(null);
    }
  }

  function openTerminal() {
    setTerminalOpen(true);
    requestAnimationFrame(() => terminalInput.current?.focus());
  }

  function closeTerminal() {
    setTerminalOpen(false);
    terminalToggle.current?.focus();
  }

  function terminalNavigate(path: ArchivePath, query?: string) {
    if (path !== screen) resumeTerminal.current = true;
    setMobileMenuOpen(false);
    window.location.hash = archiveHref(path) + (query ? "?q=" + encodeURIComponent(query) : "");
  }

  const page = screen === "boot" ? null : archivePage(screen);

  return (
    <CrtMonitor powered={screenPowered} onPowerToggle={() => setScreenPowered((powered) => !powered)}>
      <div className="crt-content" inert={wipe !== null}>
        {screen === "boot" && <BootSequence onEnter={enterArchive} />}
        {screen !== "boot" && page && (
          <div className={"workstation" + (screen === "_RECOVERED" ? " workstation-recovered" : "")}>
            <header className="system-bar">
              <button className="plain-button mobile-menu-toggle" type="button" aria-expanded={mobileMenuOpen}
                aria-controls="archive-sidebar" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>[Menu]</button>
              <a className="system-brand" href={archiveHref("")}>
                <strong>5th Directive</strong><span className="system-edition">/ TERMINAL 05</span>
              </a>
              <div className="system-links">
                <a className="terminal-link" href={cvUrl} download="PERSONNEL_CV.PDF">[CV ↓]</a>
                <a className="terminal-link" href={archiveHref("COMMUNICATIONS")}>[Contact]</a>
                <span className="system-status">LOCAL / READ ONLY</span>
              </div>
            </header>

            <div className="workspace">
              <aside className={"archive-sidebar" + (mobileMenuOpen ? " is-open" : "")} id="archive-sidebar">
                <div className="sidebar-header">C:\ARCHIVE\</div>
                <nav ref={menu} aria-label="Archive navigation">
                  <ArchiveMenu current={screen} onNavigate={() => setMobileMenuOpen(false)} />
                </nav>
              </aside>

              <div className="document-viewport" ref={documentView}>
                <div className="document-window">
                  <div className="document-path">
                    <span>{virtualLocation(screen)}&gt; {page.file ? (screen === "EXPORT" ? "OPEN " : "TYPE ") + page.file : "DIR /A"}</span>
                    {screen && <a className="terminal-link" href={archiveHref("")}>[.. Up]</a>}
                  </div>
                  <div className="document-body">
                    <h1 className="document-title" ref={viewHeading} tabIndex={-1}>{page.title}</h1>
                    <ArchiveDocuments screen={screen} />
                  </div>
                </div>
              </div>
            </div>

            <footer className="system-footer">
              <TerminalPanel path={screen} open={terminalOpen} inputRef={terminalInput} onNavigate={terminalNavigate} onClose={closeTerminal} />
              <div className="status-bar">
                <button ref={terminalToggle} type="button" className="plain-button terminal-toggle" aria-expanded={terminalOpen}
                  aria-controls="command-panel" onClick={terminalOpen ? closeTerminal : openTerminal}>
                  <span aria-hidden="true">&gt;_</span> COMMAND.COM <span aria-hidden="true">{terminalOpen ? "−" : "+"}</span>
                </button>
                <p className="fiction-note">Fictional archive · Factual professional records</p>
                <span className="system-status">SYSTEM READY<span className="boot-cursor" aria-hidden="true">_</span></span>
              </div>
            </footer>
          </div>
        )}
      </div>
      {wipe && <BlockWipe key={wipe} stage={wipe} onComplete={advanceWipe} />}
    </CrtMonitor>
  );
}

const bootSteps = [
  { message: "SYSTEM MEMORY CHECK", result: "OK" },
  { message: "INITIALIZING VIRTUAL DRIVE", result: "OK" },
  { message: "LOADING PERSONNEL DATABASE", result: "OK" },
  { message: "CENTRAL ARCHIVE CONNECTION", result: "FAILED" },
  { message: "RECOVERING OFFLINE COPY", result: "OK" },
];

function BootSequence({ onEnter }: { onEnter: () => void }) {
  const [ready, setReady] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const enter = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (ready) {
      enter.current?.focus();
      return;
    }
    const timer = window.setTimeout(() => setReady(true), 2200);
    return () => window.clearTimeout(timer);
  }, [ready]);

  return (
    <section className="boot-screen" aria-labelledby="boot-title">
      <div className="boot-copy">
        <p className="boot-channel">TERMINAL 05 / ARCHIVE INITIALIZATION</p>
        <h1 id="boot-title">5th Directive<span className="boot-cursor" aria-hidden="true">_</span></h1>
        <p className="boot-subtitle">PERSONNEL ARCHIVAL SYSTEM</p>
        <div className="boot-checks" aria-label="Archive loading sequence">
          {bootSteps.map((step, index) => (
            <div className="boot-step" style={{ animationDelay: ready ? "0ms" : index * 390 + "ms" }} key={step.message}>
              <span>{step.message}</span><span className={step.result === "FAILED" ? "boot-warning" : ""}>[{step.result}]</span>
            </div>
          ))}
        </div>
        {ready ? (
          <div className="boot-result">
            <p className="boot-warning">CENTRAL ARCHIVE UNREACHABLE</p>
            <p>Offline personnel records available.</p>
            <button className="terminal-button" type="button" ref={enter} onClick={onEnter}>Enter offline archive <span aria-hidden="true">›</span></button>
          </div>
        ) : (
          <button type="button" className="boot-enter" onClick={onEnter} autoFocus>[Skip initialization]</button>
        )}
      </div>
    </section>
  );
}

function BlockWipe({ stage, onComplete }: { stage: WipeStage; onComplete: () => void }) {
  const row = "█".repeat(Math.ceil(window.innerWidth / 8));
  const rows = Math.ceil(window.innerHeight / 16) + 1;
  return (
    <div aria-hidden="true" className={"block-wipe block-wipe--" + stage} onAnimationEnd={onComplete}>
      {(row + "\n").repeat(rows)}
    </div>
  );
}

