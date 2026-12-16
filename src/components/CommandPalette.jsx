import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTERS } from '../data/chapters.js';
import { education, certifications, personalInfo, projects, skills } from '../data/portfolioData.js';

const flatSkills = Object.entries(skills).flatMap(([layer, items]) =>
  items.map((item) => ({ ...item, layer }))
);

const TERM_HELP = [
  'Available commands:',
  '  whoami            Bio, role & current status',
  '  ls systems        List all 14 flagship systems (LIVE / CONF)',
  '  open <query>      Launch Systems Vault to a system (e.g. open kairos, open 06)',
  '  stack <query>     Inspect core stack & production usage (e.g. stack three)',
  '  cat education     Academic record & certifications',
  '  xray              Toggle GLSL Depth Elevation X-Ray shader',
  '  sudo hire         Unlock direct contact & availability card',
  '  clear             Clear terminal output',
];

export default function CommandPalette({
  open,
  onClose,
  onOpenVault,
  onJumpAct,
  xray,
  onToggleXray,
}) {
  const dlgRef = useRef(null);
  const inputRef = useRef(null);
  const termInputRef = useRef(null);
  const termEndRef = useRef(null);

  const [mode, setMode] = useState('palette'); // 'palette' | 'terminal'
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const [termInput, setTermInput] = useState('');
  const [termLogs, setTermLogs] = useState(() => [
    { kind: 'accent', text: 'PARAMESWAR.SYS v4.2 — Interactive Portfolio Shell' },
    { kind: 'dim', text: 'Type "help" for commands, or switch back to Spotlight above.' },
  ]);

  const closeAndReset = useCallback(() => {
    setQuery('');
    setActiveIdx(0);
    onClose();
  }, [onClose]);

  useEffect(() => {
    const dlg = dlgRef.current;
    if (!dlg) return;
    if (open) {
      if (!dlg.open) dlg.showModal();
      requestAnimationFrame(() => {
        if (mode === 'terminal') termInputRef.current?.focus();
        else inputRef.current?.focus();
      });
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open, mode]);

  useEffect(() => {
    if (mode === 'terminal') {
      termEndRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [termLogs, mode]);

  const allItems = useMemo(() => {
    const actions = [
      {
        id: 'act-xray',
        group: 'Actions',
        title: xray ? 'Disable Depth X-Ray Vision' : 'Enable Depth X-Ray Vision',
        hint: 'Shortcut D · LiDAR contour & wireframe across 3D world & Vault',
        kbd: 'D',
        run: () => {
          onToggleXray();
          onClose();
        },
      },
      {
        id: 'act-vault',
        group: 'Actions',
        title: 'Open 3D Systems Vault (14 Systems)',
        hint: 'Interactive diorama rooms & architecture dossiers',
        kbd: 'V',
        run: () => {
          onClose();
          onOpenVault(0);
        },
      },
      {
        id: 'act-term',
        group: 'Actions',
        title: 'Switch to Developer Terminal',
        hint: 'Run whoami, ls systems, open <system>, sudo hire',
        kbd: '>_',
        run: () => {
          setMode('terminal');
        },
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        title: copied ? 'Copied Email Address!' : `Copy Email (${personalInfo.email})`,
        hint: 'Copies direct contact address to clipboard',
        run: () => {
          navigator.clipboard?.writeText(personalInfo.email).catch(() => {});
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        },
      },
      {
        id: 'act-schedule',
        group: 'Actions',
        title: 'Book a Discovery Call',
        hint: 'Jump to scheduling & direct links',
        run: () => {
          onClose();
          document.getElementById('schedule')?.scrollIntoView({ behavior: 'smooth' });
        },
      },
    ];

    const acts = CHAPTERS.map((ch) => ({
      id: `jump-${ch.id}`,
      group: 'Story Acts',
      title: `${ch.num} — ${ch.title}`,
      hint: `${ch.where} · ${ch.time}`,
      run: () => {
        onClose();
        onJumpAct(ch.id);
      },
    }));

    const sysItems = projects.map((p, idx) => {
      const padded = String(p.id).padStart(2, '0');
      return {
        id: `sys-${p.id}`,
        group: 'Shipped Systems',
        title: `#${padded} ${p.title}`,
        hint: `${p.url ? 'LIVE' : 'CONFIDENTIAL'} · ${p.from} -> ${p.to}`,
        run: () => {
          closeAndReset();
          onOpenVault(idx);
        },
      };
    });

    const stackItems = flatSkills.map((s) => ({
      id: `tool-${s.name}`,
      group: 'Tech Stack',
      title: s.name,
      hint: s.context,
      run: () => {
        onClose();
        document.getElementById('stack')?.scrollIntoView({ behavior: 'smooth' });
      },
    }));

    return [...actions, ...acts, ...sysItems, ...stackItems];
  }, [xray, copied, onToggleXray, onClose, closeAndReset, onOpenVault, onJumpAct]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    if (q.startsWith('>')) {
      return allItems.filter((it) => it.id === 'act-term');
    }
    return allItems
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.hint.toLowerCase().includes(q) ||
          it.group.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [allItems, query]);

  const safeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1));

  const handlePaletteKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[safeIdx]) {
      e.preventDefault();
      filtered[safeIdx].run();
    } else if (e.key === '>' && !query) {
      e.preventDefault();
      setMode('terminal');
    }
  };

  const runTerminalCommand = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const push = (...entries) => setTermLogs((prev) => [...prev, ...entries]);
    const lower = cmd.toLowerCase();

    if (lower === 'clear' || lower === 'cls') {
      setTermLogs([]);
      return;
    }

    const header = { kind: 'cmd', text: `$ ${cmd}` };

    if (lower === 'help' || lower === '?') {
      push(header, ...TERM_HELP.map((t) => ({ kind: 'dim', text: t })));
      return;
    }

    if (lower === 'whoami') {
      push(
        header,
        { kind: 'accent', text: `${personalInfo.name} — ${personalInfo.title}` },
        { kind: 'text', text: personalInfo.subtitle },
        { kind: 'dim', text: `Location: ${personalInfo.location} (${personalInfo.timezone})` }
      );
      return;
    }

    if (lower === 'ls' || lower === 'ls systems') {
      push(
        header,
        ...projects.map((p) => ({
          kind: p.url ? 'text' : 'dim',
          text: `  [#${String(p.id).padStart(2, '0')}] ${p.title.padEnd(32, ' ')} (${p.url ? 'LIVE' : 'PATENT-SAFE'})`,
        }))
      );
      return;
    }

    if (lower.startsWith('open ')) {
      const target = lower.slice(5).trim();
      const numStr = target.replace(/^#/, '');
      const numVal = Number(numStr);
      const idx = projects.findIndex((p) => {
        const pid = String(p.id).padStart(2, '0');
        return (
          (!Number.isNaN(numVal) && p.id === numVal) ||
          pid === numStr ||
          String(p.id) === numStr ||
          p.title.toLowerCase().includes(target) ||
          p.cat.toLowerCase().includes(target)
        );
      });
      if (idx >= 0) {
        const matched = projects[idx];
        push(header, {
          kind: 'accent',
          text: `Opening Vault Room -> #${String(matched.id).padStart(2, '0')} ${matched.title}...`,
        });
        setTimeout(() => {
          closeAndReset();
          onOpenVault(idx);
        }, 180);
      } else {
        push(header, { kind: 'warn', text: `No system matched "${target}". Try "ls systems".` });
      }
      return;
    }

    if (lower === 'stack' || lower.startsWith('stack ')) {
      const q = lower.replace(/^stack\s*/, '').trim();
      const matches = q
        ? flatSkills.filter((s) => s.name.toLowerCase().includes(q) || s.context.toLowerCase().includes(q) || s.layer.toLowerCase().includes(q))
        : flatSkills.slice(0, 10);
      if (!matches.length) {
        push(header, { kind: 'warn', text: `No tool matched "${q}".` });
      } else {
        push(
          header,
          ...matches.slice(0, 12).map((s) => ({
            kind: 'text',
            text: `  • ${s.name} — ${s.context}`,
          }))
        );
      }
      return;
    }

    if (lower === 'cat education') {
      push(
        header,
        ...education.map((ed) => ({
          kind: 'text',
          text: `  [${ed.period}] ${ed.degree} — ${ed.institution} (${ed.score})`,
        })),
        { kind: 'accent', text: 'Certifications:' },
        ...certifications.map((c) => ({ kind: 'dim', text: `  ✓ ${c.name} (${c.issuer})` }))
      );
      return;
    }

    if (lower === 'xray') {
      const next = !xray;
      onToggleXray();
      push(header, { kind: 'accent', text: `Depth Elevation X-Ray Shader: ${next ? 'ONLINE' : 'OFFLINE'}` });
      return;
    }

    if (lower === 'sudo hire') {
      push(
        header,
        { kind: 'accent', text: 'ROOT ACCESS GRANTED // DIRECT CHANNEL UNLOCKED' },
        { kind: 'text', text: `  Email:    ${personalInfo.email}` },
        { kind: 'text', text: `  GitHub:   ${personalInfo.github}` },
        { kind: 'text', text: `  LinkedIn: ${personalInfo.linkedin}` },
        { kind: 'dim', text: '  Open for Founding / Staff Full-Stack, 3D WebGL & Edge AI systems.' }
      );
      return;
    }

    push(header, { kind: 'warn', text: `Unknown command "${cmd}". Type "help" for available commands.` });
  };

  return (
    <dialog
      ref={dlgRef}
      aria-label="Command palette and interactive shell"
      onCancel={(e) => {
        e.preventDefault();
        closeAndReset();
      }}
      onClick={(e) => {
        if (e.target === dlgRef.current) closeAndReset();
      }}
      className="cmd-modal"
    >
      <div className="cmd-shell liquid">
        <div className="cmd-head">
          <div className="cmd-mode-tabs" role="tablist" aria-label="Palette mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'palette'}
              className={mode === 'palette' ? 'is-on' : ''}
              onClick={() => setMode('palette')}
            >
              Spotlight
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'terminal'}
              className={mode === 'terminal' ? 'is-on' : ''}
              onClick={() => setMode('terminal')}
            >
              &gt;_ Terminal
            </button>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--dim)]">
            <span className="hidden sm:inline">Esc to close</span>
            <button type="button" onClick={closeAndReset} className="cmd-close" aria-label="Close palette">
              ✕
            </button>
          </div>
        </div>

        {mode === 'palette' ? (
          <>
            <div className="cmd-input-wrap">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                onKeyDown={handlePaletteKey}
                placeholder="Jump to Act, search 14 systems, inspect stack, or type > for shell..."
                aria-label="Search portfolio commands"
                className="cmd-input"
              />
            </div>

            <div className="cmd-list" role="listbox" aria-label="Matching commands">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-[13px] text-[var(--dim)]">
                  No matches for &ldquo;{query}&rdquo;. Switch to{' '}
                  <button
                    type="button"
                    className="underline text-[var(--amber)]"
                    onClick={() => setMode('terminal')}
                  >
                    &gt;_ Terminal
                  </button>{' '}
                  or try &ldquo;kairos&rdquo;, &ldquo;three&rdquo;, or &ldquo;xray&rdquo;.
                </div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={idx === safeIdx}
                    className={`cmd-item ${idx === safeIdx ? 'is-active' : ''}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => item.run()}
                  >
                    <div className="min-w-0">
                      <div className="cmd-item-title">{item.title}</div>
                      <div className="cmd-item-hint">{item.hint}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="cmd-group-tag">{item.group}</span>
                      {item.kbd && <kbd className="kbd">{item.kbd}</kbd>}
                    </div>
                  </button>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="cmd-term" onClick={() => termInputRef.current?.focus()}>
            <div className="cmd-term-logs" aria-live="polite">
              {termLogs.map((entry, idx) => (
                <pre key={idx} className={`cmd-line is-${entry.kind}`}>
                  {entry.text}
                </pre>
              ))}
              <div ref={termEndRef} />
            </div>
            <form
              className="cmd-term-prompt"
              onSubmit={(e) => {
                e.preventDefault();
                runTerminalCommand(termInput);
                setTermInput('');
              }}
            >
              <span className="text-[var(--amber)] shrink-0">parameswar@portfolio:~$</span>
              <input
                ref={termInputRef}
                type="text"
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                placeholder="help | ls systems | open kairos | sudo hire"
                aria-label="Terminal command input"
                autoComplete="off"
                spellCheck="false"
                className="cmd-term-input"
              />
            </form>
          </div>
        )}
      </div>
    </dialog>
  );
}
