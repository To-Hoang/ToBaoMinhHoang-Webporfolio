import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import { archivePages, listDirectory, virtualFiles, virtualLocation, type ArchivePath } from "./archive";

const commands = ["HELP", "DIR", "CD", "TYPE", "CLS", "WHOAMI", "VER"];
const helpText = [
  "HELP         Display available commands",
  "DIR [/A]     List records; /A includes hidden entries",
  "CD <path>    Change directory",
  "TYPE <file>  Read a record",
  "CLS          Clear terminal output",
  "WHOAMI       Display local operator identity",
  "VER          Display archive version",
].join("\n");

function normalizePath(input: string, current: ArchivePath) {
  const path = input.trim().replaceAll("\\", "/").toUpperCase();
  const absolute = path.startsWith("/") || path.startsWith("C:");
  const parts = absolute || !current ? [] : current.split("/");
  const target = path.replace(/^C:\/?/, "").replace(/^\/+/, "");
  const segments = target.split("/").filter(Boolean);
  if (absolute && segments[0] === "ARCHIVE") segments.shift();
  for (const segment of segments) {
    if (segment === "..") parts.pop();
    else if (segment !== ".") parts.push(segment);
  }
  return parts.join("/");
}

function directory(input: string, current: ArchivePath): ArchivePath | undefined {
  const path = normalizePath(input, current);
  return archivePages.find((page) => page.path === path)?.path;
}

type CommandResult = { text: string; route?: ArchivePath; query?: string; clear?: boolean };

function runCommand(input: string, current: ArchivePath): CommandResult {
  const [command, ...args] = input.trim().split(/\s+/);
  const argument = args.join(" ");

  switch (command.toUpperCase()) {
    case "HELP":
      return { text: helpText };
    case "WHOAMI":
      return { text: "GUEST / LOCAL ARCHIVE / READ ONLY" };
    case "VER":
      return { text: "5th Directive Personnel Archival System / Terminal 05" };
    case "CLS":
      return { text: "", clear: true };
    case "DIR": {
      const showHidden = args.some((arg) => arg.toUpperCase() === "/A");
      const target = directory(args.filter((arg) => arg.toUpperCase() !== "/A").join(" "), current);
      if (target === undefined) return { text: "Directory not found." };
      const entries = listDirectory(target, showHidden);
      return { text: virtualLocation(target) + "\n" + entries.map((entry) =>
        (entry.directory ? "<DIR>  " : "       ") + entry.name).join("\n") };
    }
    case "CD": {
      if (!argument) return { text: virtualLocation(current) };
      const target = directory(argument, current);
      return target === undefined
        ? { text: "Directory not found." }
        : { text: virtualLocation(target), route: target };
    }
    case "TYPE": {
      const target = normalizePath(argument, current);
      const separator = target.lastIndexOf("/");
      const folder = separator < 0 ? "" : target.slice(0, separator);
      const name = target.slice(separator + 1);
      const path = archivePages.find((page) => page.path === folder)?.path;
      const file = path === undefined ? undefined : virtualFiles[path].find((entry) => entry.name === name);
      if (!file) return { text: "File not found." };
      return "text" in file
        ? { text: file.text }
        : { text: "Opening " + file.name, route: file.route, query: file.query };
    }
    default:
      return { text: "Unknown command. Type HELP for available commands." };
  }
}

export function TerminalPanel({
  path,
  open,
  inputRef,
  onNavigate,
  onClose,
}: {
  path: ArchivePath;
  open: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onNavigate: (path: ArchivePath, query?: string) => void;
  onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [output, setOutput] = useState<string[]>(["5th Directive command interpreter\nType HELP for available commands."]);
  const draft = useRef("");
  const scrollback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) scrollback.current?.scrollTo(0, scrollback.current.scrollHeight);
  }, [open, output]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = input.trim();
    if (!value) return;
    const result = runCommand(value, path);
    setHistory((previous) => [...previous.slice(-99), value]);
    setHistoryIndex(-1);
    setInput("");
    setOutput((previous) => result.clear
      ? []
      : [...previous.slice(-199), virtualLocation(path) + "> " + value + "\n" + result.text]);
    if (result.route !== undefined) onNavigate(result.route, result.query);
    inputRef.current?.focus();
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowUp": {
        if (!history.length) return;
        event.preventDefault();
        if (historyIndex === -1) draft.current = input;
        const next = historyIndex === -1 ? history.length - 1 : Math.max(historyIndex - 1, 0);
        setHistoryIndex(next);
        setInput(history[next]);
        break;
      }
      case "ArrowDown": {
        if (historyIndex === -1) return;
        event.preventDefault();
        const next = historyIndex + 1;
        setHistoryIndex(next >= history.length ? -1 : next);
        setInput(next >= history.length ? draft.current : history[next]);
        break;
      }
      case "Tab": {
        if (event.shiftKey || !input.trim()) return;
        const [command, ...args] = input.split(" ");
        const argument = args.join(" ").toUpperCase();
        let candidates: string[];
        if (args.length === 0) {
          candidates = commands.filter((item) => item.startsWith(command.toUpperCase()));
        } else {
          if (!["CD", "DIR", "TYPE"].includes(command.toUpperCase())) return;
          const separator = Math.max(argument.lastIndexOf("/"), argument.lastIndexOf("\\"));
          const prefix = argument.slice(0, separator + 1);
          const partial = argument.slice(separator + 1);
          const folder = directory(prefix, path);
          if (folder === undefined) return;
          candidates = listDirectory(folder, partial.startsWith("_"))
            .filter((entry) => command.toUpperCase() === "TYPE" ? !entry.directory : entry.directory)
            .map((entry) => entry.name).filter((name) => name.startsWith(partial))
            .map((name) => prefix + name);
        }
        if (candidates.length === 0) return;
        if (candidates.length === 1) {
          const completed = args.length ? command.toUpperCase() + " " + candidates[0] : candidates[0] + " ";
          if (completed === input) return;
          event.preventDefault();
          setInput(completed);
        } else {
          event.preventDefault();
          setOutput((previous) => [...previous.slice(-199), candidates.join("   ")]);
        }
        break;
      }
      case "Escape":
        event.preventDefault();
        onClose();
        break;
    }
  }

  return (
    <section className="command-panel" id="command-panel" hidden={!open} aria-label="Command terminal">
      <div className="command-title"><span>COMMAND.COM</span><button className="plain-button" onClick={onClose}>[Close]</button></div>
      <div className="command-scrollback" role="log" aria-live="polite" ref={scrollback}>
        {output.map((line, index) => <div className="command-output" key={index}>{line}</div>)}
      </div>
      <form className="command-form" onSubmit={submit}>
        <label htmlFor="terminal-command">{virtualLocation(path)}&gt;</label>
        <input id="terminal-command" ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKey} autoComplete="off" spellCheck={false} aria-label="Terminal command" />
        <button type="submit" className="plain-button">[Run]</button>
      </form>
    </section>
  );
}
