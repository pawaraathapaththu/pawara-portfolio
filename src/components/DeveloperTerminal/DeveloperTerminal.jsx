import { useState, useRef, useEffect } from "react";
import { Terminal, ArrowRight, Trash2 } from "lucide-react";
import { commands, runTerminal } from "../../lib/terminalService";
import "./DeveloperTerminal.css";

function TypedResult({ lines, output }) {
  const text = lines.join("\n");
  const [count, setCount] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? text.length : 0);
  useEffect(() => {
    if (count >= text.length) return;
    const timer = setTimeout(() => setCount(n => Math.min(text.length, n + 1)), 50);
    return () => clearTimeout(timer);
  }, [count, text]);
  useEffect(() => { if (output.current) output.current.scrollTop = output.current.scrollHeight; }, [count, output]);
  return <div className="dt-line" aria-live="off"><span className="dt-sr-only">{text}</span><span aria-hidden="true">{text.slice(0,count)}{count < text.length && <span className="dt-typing-cursor" />}</span></div>;
}

export default function DeveloperTerminal() {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const sequence = useRef(0);
  const output = useRef(null);
  useEffect(() => { if (output.current) output.current.scrollTop = output.current.scrollHeight; }, [history, busy]);
  async function execute(value) {
    const command = value.trim().toLowerCase();
    if (!command || lock.current) return;
    setInput("");
    if (command === "clear") { setHistory([]); return; }
    lock.current = true;
    setBusy(true);
    try {
      const lines = await runTerminal(command);
      setHistory(old => [...old, { id: ++sequence.current, command, lines }].slice(-30));
    } catch {
      setHistory(old => [...old, { id: ++sequence.current, command, lines: ["Unable to complete command. Please try again."] }].slice(-30));
    } finally { lock.current = false; setBusy(false); }
  }
  return <section className="dt-section" aria-labelledby="dt-title">
    <div className="dt-intro"><span className="dt-kicker"><Terminal size={16}/> INTERACTIVE EXPERIENCE</span><h2 id="dt-title">Explore my developer terminal</h2><p>A different way to discover my work, skills and experience.</p></div>
    <div className="dt-window">
      <div className="dt-bar"><span className="dt-dots" aria-hidden="true"><i/><i/><i/></span><span>portfolio / terminal</span><button type="button" disabled={busy} onClick={() => execute("clear")} aria-label="Clear terminal"><Trash2 size={16}/></button></div>
      <div className="dt-output" ref={output} data-lenis-prevent tabIndex={0} role="log" aria-live="polite"><div className="dt-welcome">Welcome to my interactive portfolio.</div><div className="dt-muted">Type help or choose a command below.</div>{history.map((entry,i) => <div className="dt-entry" key={entry.id}><div className="dt-command">visitor@portfolio:~$ {entry.command}</div>{i === history.length - 1 ? <TypedResult key={entry.id} lines={entry.lines} output={output}/> : entry.lines.map((line,j) => <div key={j} className="dt-line">{line}</div>)}</div>)}{busy && <div className="dt-muted">Loading…</div>}</div>
      <form className="dt-form" onSubmit={e => { e.preventDefault(); execute(input); }}><span aria-hidden="true">$</span><input aria-label="Terminal command" value={input} onChange={e => setInput(e.target.value)} placeholder="Type a command..." autoComplete="off" spellCheck={false} maxLength={80}/><button type="submit" disabled={busy || !input.trim()} aria-label="Run command"><ArrowRight size={19}/></button></form>
      <div className="dt-shortcuts">{commands.map(c => <button key={c} type="button" disabled={busy} onClick={() => execute(c)}>{c}</button>)}</div>
    </div>
  </section>;
}
