"use client";

import { KeyboardEvent, useEffect, useRef, useState } from "react";

type Command = { group: string; label: string; hint?: string; run: () => void };

const jump = (id: string) => () => {
  document.getElementById(id)?.scrollIntoView();
  window.history.replaceState(null, "", `#${id}`);
};
const open = (url: string) => () => {
  window.open(url, "_blank", "noopener,noreferrer");
};

const commands: Command[] = [
  { group: "Go to", label: "The practice", run: jump("practice") },
  { group: "Go to", label: "The record", run: jump("record") },
  { group: "Go to", label: "Built — working systems", run: jump("exhibits") },
  { group: "Go to", label: "Scholarship", run: jump("scholarship") },
  { group: "Go to", label: "Before the bar", run: jump("before-the-bar") },
  { group: "Go to", label: "Correspondence", run: jump("contact") },
  { group: "Open", label: "Open Esquire Verifier", hint: "live docket ↗", run: open("https://rdleonhard.github.io/open-esquire-verifier/") },
  { group: "Open", label: "Testament Network", hint: "live ↗", run: open("https://rdleonhard.github.io/digital-testament/") },
  { group: "Open", label: "Open Esquire", hint: "the firm ↗", run: open("https://www.openesquire.com/") },
  { group: "Open", label: "Papers on SSRN and their citations", hint: "ResearchGate ↗", run: open("https://www.researchgate.net/scientific-contributions/Robert-Donald-Leonhard-2129753377") },
  { group: "Open", label: "Source code", hint: "GitHub ↗", run: open("https://github.com/rdleonhard") },
  { group: "Open", label: "Pre-Singularity Dispatches", hint: "blog ↗", run: open("https://rdleonhard.github.io/blog/") },
  { group: "Do", label: "Copy a link to this page", run: () => void navigator.clipboard?.writeText(window.location.href.split("#")[0]).catch(() => {}) },
  { group: "Do", label: "Print this record", run: () => window.print() },
];

export default function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const needle = query.trim().toLowerCase();
  const matches = commands.filter((command) => `${command.group} ${command.label} ${command.hint ?? ""}`.toLowerCase().includes(needle));
  const current = Math.min(active, Math.max(0, matches.length - 1));

  function show() {
    setQuery("");
    setActive(0);
    dialog.current?.showModal();
  }

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else show();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function choose(command: Command | undefined) {
    if (!command) return;
    dialog.current?.close();
    command.run();
  }

  function onInputKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current + 1) % Math.max(1, matches.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current - 1 + matches.length) % Math.max(1, matches.length));
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(matches[current]);
    }
  }

  return (
    <>
      <button type="button" className="k-open" onClick={show} aria-haspopup="dialog">
        <span>Index</span>
        <kbd>⌘K</kbd>
      </button>
      <dialog
        ref={dialog}
        className="k"
        aria-label="Index of this page"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="k-panel">
          <input
            id="k-input"
            className="k-input"
            type="text"
            value={query}
            aria-label="Search the index of this page"
            placeholder="Jump to a section, open a system, run an action…"
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-expanded="true"
            aria-controls="k-list"
            aria-activedescendant={matches.length ? `k-opt-${current}` : undefined}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
          />
          <ul id="k-list" className="k-list" role="listbox" aria-label="Commands">
            {matches.map((command, index) => (
              <li
                key={command.label}
                id={`k-opt-${index}`}
                role="option"
                aria-selected={index === current}
                className={index === current ? "is-active" : undefined}
                onPointerMove={() => setActive(index)}
                onClick={() => choose(command)}
              >
                <span className="k-group">{command.group}</span>
                <span className="k-label">{command.label}</span>
                {command.hint ? <span className="k-hint">{command.hint}</span> : null}
              </li>
            ))}
            {matches.length === 0 ? <li className="k-empty">Nothing on this page matches “{query}”.</li> : null}
          </ul>
          <p className="k-foot"><kbd>↑</kbd><kbd>↓</kbd> move <kbd>↵</kbd> select <kbd>esc</kbd> close</p>
        </div>
      </dialog>
    </>
  );
}
