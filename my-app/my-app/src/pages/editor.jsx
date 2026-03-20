import { useState, useEffect, useRef, useCallback } from "react";

// ─── Google Fonts injection ───────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.href =
  "https://fonts.googleapis.com/css2?family=Clash+Display:wght@400;500;600;700&family=Instrument+Sans:ital,wght@0,400;0,500;1,400&family=JetBrains+Mono:wght@400;500;600&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

// ─── Injected CSS (animations + custom properties Tailwind can't express) ────
const GLOBAL_CSS = `
  :root {
    --blue:#638CFF; --blue-d:#3A5FD9; --blue-l:#8AABFF;
    --teal:#00D4AA; --rose:#FF6B8A;   --amber:#FFB547; --violet:#A78BFA;
  }
  *{box-sizing:border-box;}
  body{margin:0;padding:0;}
  .font-display { font-family: 'Clash Display', sans-serif; }
  .font-sans    { font-family: 'Instrument Sans', sans-serif; }
  .font-mono    { font-family: 'JetBrains Mono', monospace; }

  @keyframes cardIn   { from{opacity:0;transform:translateY(28px) scale(.96)} to{opacity:1;transform:none} }
  @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:.3} }
  @keyframes spin     { to{transform:rotate(360deg)} }
  @keyframes td       { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-3px)} }
  @keyframes curBlink { 0%,100%{opacity:1} 50%{opacity:0} }

  .anim-card-in    { animation: cardIn .5s cubic-bezier(.34,1.56,.64,1) both; }
  .anim-blink      { animation: blink 2s infinite; }
  .anim-spin       { animation: spin .7s linear infinite; }
  .anim-td         { animation: td .9s infinite; }
  .anim-td2        { animation: td .9s .2s infinite; }
  .anim-td3        { animation: td .9s .4s infinite; }

  .code-ta {
    position:absolute; inset:0; left:52px;
    background:transparent; color:#E8ECFF;
    font-family:'JetBrains Mono',monospace; font-size:.73rem; line-height:21px;
    padding:.6rem 1.25rem; border:none; outline:none; resize:none;
    caret-color:#8AABFF; white-space:pre; overflow-wrap:normal; overflow:auto;
    z-index:5; tab-size:2;
  }
  .code-ta::selection { background:rgba(99,140,255,.25); }
  .hl-layer {
    position:absolute; inset:0; left:52px;
    font-family:'JetBrains Mono',monospace; font-size:.73rem; line-height:21px;
    padding:.6rem 1.25rem; white-space:pre; pointer-events:none; z-index:1;
    overflow:hidden; color:transparent;
  }
  .hl-layer .kw  { color:#638CFF; }
  .hl-layer .fn  { color:#00D4AA; }
  .hl-layer .str { color:#FFB547; }
  .hl-layer .cmt { color:#4A5270; font-style:italic; }
  .hl-layer .num { color:#FF6B8A; }
  .hl-layer .typ { color:#A78BFA; }
  .hl-layer .cls { color:#8AABFF; }
  .cursor-overlay {
    position:absolute; inset:0; left:52px;
    pointer-events:none; z-index:8; overflow:hidden;
    font-family:'JetBrains Mono',monospace; font-size:.73rem; line-height:21px;
    padding:.6rem 0 .6rem 1.25rem;
  }
  .ln-col {
    width:52px; background:#0F1223;
    font-family:'JetBrains Mono',monospace; font-size:.73rem; color:#4A5270;
    text-align:right; padding:.6rem 12px .6rem 0;
    user-select:none; overflow:hidden; flex-shrink:0;
    border-right:1px solid rgba(255,255,255,.04); pointer-events:none;
  }
  .ln-col div { height:21px; line-height:21px; }

  ::-webkit-scrollbar { width:4px; height:4px; }
  ::-webkit-scrollbar-track { background:transparent; }
  ::-webkit-scrollbar-thumb { background:rgba(255,255,255,.07); border-radius:2px; }
  ::-webkit-scrollbar-thumb:hover { background:rgba(255,255,255,.14); }
`;

// ─── Constants ────────────────────────────────────────────────────────────────
const PALETTE = [
  { hex: "#638CFF", bg: "rgba(99,140,255,.22)" },
  { hex: "#00D4AA", bg: "rgba(0,212,170,.22)" },
  { hex: "#FF6B8A", bg: "rgba(255,107,138,.22)" },
  { hex: "#A78BFA", bg: "rgba(167,139,250,.22)" },
  { hex: "#FFB547", bg: "rgba(255,181,71,.22)" },
  { hex: "#38BDF8", bg: "rgba(56,189,248,.22)" },
];

const BOT_DEFS = [
  { name: "Aria K.", colorIdx: 1 },
  { name: "Dev M.",  colorIdx: 2 },
  { name: "Sam T.",  colorIdx: 3 },
];

const BOT_SNIPPETS = [
  "  // adaptive\n", "private readonly ", "  async ",
  "  session.version++;\n", "  return null;\n",
  "  const hint = this", "  await this.", "  console.log(",
  "  ): Promise<void>", ": number",
];

const STARTER = `import { KnowledgeGraph } from './graph';
import { BehaviorEngine } from './behavior';
import { WebSocketServer } from 'ws';

// CKC-OS · Cognitive Knowledge Coding Engine
// CRDT-backed real-time collaboration

interface SessionState {
  id: string;
  users: Map<string, Participant>;
  graph: KnowledgeGraph;
  version: number;
}

export class CKCEngine {
  private ws: WebSocketServer;
  private sessions: Map<string, SessionState>;
  private behavior: BehaviorEngine;

  constructor(port: number = 8080) {
    this.ws = new WebSocketServer({ port });
    this.sessions = new Map();
    this.behavior = new BehaviorEngine();
    this.bootstrap();
  }

  private bootstrap(): void {
    this.ws.on('connection', (socket, req) => {
      const sessionId = this.parseSession(req.url ?? '');
      const session = this.getOrCreate(sessionId);

      socket.on('message', async (raw) => {
        const op = JSON.parse(raw.toString());
        await this.applyOT(session, op);
        this.broadcast(session, op);
      });

      socket.on('close', () => {
        this.removeParticipant(session, socket);
      });
    });
  }

  private async applyOT(
    session: SessionState,
    op: Operation
  ): Promise<void> {
    const transformed = this.transform(op, session.version);
    session.graph.update(transformed);
    session.version++;

    const cogState = this.behavior.analyze(op);
    if (cogState.isFrustrated) {
      this.triggerMentor(session, 'guidance');
    }
  }

  private transform(op: Operation, v: number): Operation {
    return { ...op, version: v, timestamp: Date.now() };
  }

  private broadcast(session: SessionState, op: Operation): void {
    session.users.forEach((participant) => {
      if (participant.socket.readyState === 1) {
        participant.socket.send(JSON.stringify(op));
      }
    });
  }

  private triggerMentor(session: SessionState, mode: string): void {
    const hint = this.behavior.generateHint(session.graph, mode);
    this.broadcast(session, { type: 'mentor', payload: hint });
  }

  private getOrCreate(id: string): SessionState {
    if (!this.sessions.has(id)) {
      this.sessions.set(id, {
        id, version: 0,
        users: new Map(),
        graph: new KnowledgeGraph(),
      });
    }
    return this.sessions.get(id)!;
  }
}`;

const CH_W   = 7.2;
const LINE_H = 21;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function genSid() {
  const chars = "abcdefghjkmnpqrstuvwxyz0123456789";
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return seg() + "-" + seg();
}

function initials(name) {
  const i = name.split(" ").map(w => w[0] || "").join("").toUpperCase().slice(0, 2);
  return i || name[0]?.toUpperCase() || "?";
}

function posToLineCol(pos, text) {
  const before = text.slice(0, pos).split("\n");
  return { line: before.length - 1, col: before[before.length - 1].length };
}

function syntaxHighlight(code) {
  let s = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  s = s.replace(/(\/\/[^\n]*)/g, '<span class="cmt">$1</span>');
  s = s.replace(/('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g, '<span class="str">$1</span>');
  s = s.replace(/\b(string|number|boolean|void|null|undefined|any|Map|Set|Promise|WebSocketServer|KnowledgeGraph|BehaviorEngine|SessionState|Participant|Operation)\b/g, '<span class="typ">$1</span>');
  s = s.replace(/\b(import|export|from|interface|class|extends|implements|constructor|private|public|protected|readonly|async|await|const|let|var|if|else|return|new|typeof|for|of|in|this|true|false)\b/g, '<span class="kw">$1</span>');
  s = s.replace(/\b(\d+)\b/g, '<span class="num">$1</span>');
  s = s.replace(/\b([a-z][a-zA-Z0-9_]*)(?=\s*\()/g, '<span class="fn">$1</span>');
  s = s.replace(/\b([A-Z][a-zA-Z0-9_]+)\b/g, '<span class="cls">$1</span>');
  return s;
}

function now() {
  return new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function LiveDot({ color = "#00D4AA", glow = true }) {
  return (
    <span
      className="anim-blink inline-block rounded-full flex-shrink-0"
      style={{
        width: 6, height: 6,
        background: color,
        boxShadow: glow ? `0 0 8px ${color}` : "none",
      }}
    />
  );
}

function Avatar({ user, isMe }) {
  const [tip, setTip] = useState(false);
  return (
    <div
      className="relative flex items-center justify-center rounded-full cursor-pointer transition-transform duration-200 hover:-translate-y-1 font-mono font-bold text-[.6rem] flex-shrink-0"
      style={{
        width: 28, height: 28,
        background: user.bg, color: user.color,
        border: "2px solid #0B0E1A",
        marginLeft: -7, zIndex: tip ? 10 : undefined,
      }}
      onMouseEnter={() => setTip(true)}
      onMouseLeave={() => setTip(false)}
    >
      {user.inits}
      {tip && (
        <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 bg-[#1a1f35] border border-white/10 rounded px-2 py-0.5 text-[.62rem] text-[#E8ECFF] whitespace-nowrap pointer-events-none z-20">
          {user.name}{isMe ? " (you)" : ""}
        </div>
      )}
    </div>
  );
}

function TypingDots({ color }) {
  return (
    <span className="inline-flex gap-0.5 items-center">
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className={`inline-block rounded-full ${i === 0 ? "anim-td" : i === 1 ? "anim-td2" : "anim-td3"}`}
          style={{ width: 3, height: 3, background: color }}
        />
      ))}
    </span>
  );
}

function TreeItem({ icon, label, active, indent = 0 }) {
  return (
    <div
      className={`flex items-center gap-1.5 px-1.5 py-1 rounded-md cursor-pointer font-mono text-[.72rem] transition-all duration-150 ${
        active
          ? "bg-[rgba(99,140,255,.12)] text-[#8AABFF]"
          : "text-[#8892B0] hover:bg-white/[.04] hover:text-[#E8ECFF]"
      }`}
      style={{ paddingLeft: indent ? `${indent}px` : undefined }}
    >
      <span>{icon}</span>
      {label}
    </div>
  );
}

function OpCard({ entry }) {
  const cls = entry.type === "insert" ? "ins" : entry.type === "delete" ? "del" : "ret";
  const colors = {
    ins: { bg: "rgba(0,212,170,.12)", text: "#00D4AA" },
    del: { bg: "rgba(255,107,138,.12)", text: "#FF6B8A" },
    ret: { bg: "rgba(99,140,255,.12)", text: "#8AABFF" },
  }[cls];
  return (
    <div className="rounded-lg p-2 border border-white/[.07] bg-white/[.02]">
      <div className="flex items-center justify-between mb-1">
        <span
          className="text-[.58rem] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
          style={{ background: colors.bg, color: colors.text }}
        >
          {entry.type}
        </span>
        <span className="font-mono text-[.6rem] text-[#4A5270]">{entry.time}</span>
      </div>
      <div className="font-mono text-[.66rem] text-[#4A5270] leading-relaxed break-all">{entry.snip}</div>
      <div className="flex items-center gap-1 mt-1 text-[.63rem] text-[#8892B0]">
        <span className="rounded-full" style={{ width: 5, height: 5, background: entry.user.color, display: "inline-block" }} />
        {entry.user.name}
      </div>
    </div>
  );
}

function WsLine({ entry }) {
  const arrow = entry.dir === "i" ? "←" : entry.dir === "o" ? "→" : "·";
  const color = entry.dir === "i" ? "rgba(0,212,170,.8)" : entry.dir === "o" ? "rgba(99,140,255,.8)" : "rgba(255,181,71,.8)";
  const borderColor = entry.dir === "i" ? "#00D4AA" : entry.dir === "o" ? "#638CFF" : "#FFB547";
  return (
    <div
      className="font-mono text-[.63rem] leading-relaxed px-2 py-1 rounded bg-white/[.02] break-all"
      style={{ color, borderLeft: `2px solid ${borderColor}` }}
    >
      <span style={{ opacity: 0.5 }}>{entry.time}</span> {arrow} {entry.msg}
    </div>
  );
}

// ─── Login Screen ─────────────────────────────────────────────────────────────
function LoginScreen({ onJoin }) {
  const [name, setName]       = useState("");
  const [colorIdx, setCI]     = useState(0);
  const [sid, setSid]         = useState(genSid);
  const [joining, setJoining] = useState(false);
  const [stepTxt, setStepTxt] = useState("Connecting…");

  const doJoin = () => {
    if (!name.trim()) return;
    setJoining(true);
    const steps = ["Connecting to session…", "Syncing document…", "Joining collaborators…", "You're in!"];
    let i = 0;
    const iv = setInterval(() => {
      setStepTxt(steps[i++]);
      if (i >= steps.length) {
        clearInterval(iv);
        const c = PALETTE[colorIdx];
        setTimeout(() => onJoin({ name: name.trim(), color: c.hex, bg: c.bg, inits: initials(name.trim()), pos: 0, line: 1, col: 1 }, sid), 380);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "#060810" }}>
      {/* bg glow */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 65% 55% at 70% 20%,rgba(99,140,255,.13) 0%,transparent 65%),radial-gradient(ellipse 40% 35% at 20% 80%,rgba(0,212,170,.09) 0%,transparent 60%)"
      }} />
      {/* grid */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "linear-gradient(rgba(99,140,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(99,140,255,.04) 1px,transparent 1px)",
        backgroundSize: "52px 52px",
        maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%,black 0%,transparent 100%)"
      }} />

      {/* card */}
      <div
        className="anim-card-in relative z-10 rounded-2xl p-9 pb-7 w-[390px]"
        style={{
          background: "rgba(11,14,26,.92)",
          border: "1px solid rgba(255,255,255,.09)",
          boxShadow: "0 40px 80px rgba(0,0,0,.6),0 0 0 1px rgba(99,140,255,.07)",
        }}
      >
        {/* logo */}
        <div className="flex items-center gap-2.5 mb-7">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base"
            style={{ background: "linear-gradient(135deg,#638CFF,#00D4AA)", boxShadow: "0 8px 24px rgba(99,140,255,.35)" }}>
            ⚡
          </div>
          <div>
            <div className="font-display font-bold text-lg text-white leading-none">CKC-OS</div>
            <div className="text-[.68rem] text-[#4A5270] mt-0.5">Collaborative Editor · Real-time</div>
          </div>
        </div>

        <h2 className="font-display font-bold text-2xl text-white mb-1">Join Session</h2>
        <p className="text-[.82rem] text-[#4A5270] mb-6 leading-relaxed">
          Enter your name — your cursor and edits appear live for everyone in the session.
        </p>

        {/* name */}
        <div className="mb-4">
          <label className="block text-[.68rem] font-semibold text-[#8892B0] uppercase tracking-wider mb-1.5">Your Name</label>
          <input
            className="w-full rounded-xl px-4 py-2.5 text-[.88rem] text-[#E8ECFF] outline-none transition-all duration-200"
            style={{
              background: "rgba(255,255,255,.04)",
              border: "1px solid rgba(255,255,255,.1)",
              fontFamily: "'Instrument Sans',sans-serif",
            }}
            placeholder="e.g. Aria, Dev, Sam…"
            maxLength={22}
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && name.trim() && doJoin()}
            onFocus={e => (e.target.style.borderColor = "rgba(99,140,255,.5)", e.target.style.boxShadow = "0 0 0 3px rgba(99,140,255,.1)")}
            onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,.1)", e.target.style.boxShadow = "none")}
          />
        </div>

        {/* color */}
        <div className="mb-4">
          <label className="block text-[.68rem] font-semibold text-[#8892B0] uppercase tracking-wider mb-2">Pick Your Cursor Color</label>
          <div className="flex gap-2 mt-1">
            {PALETTE.map((c, i) => (
              <div
                key={i}
                onClick={() => setCI(i)}
                className="w-7 h-7 rounded-full cursor-pointer transition-transform duration-150"
                style={{
                  background: c.hex,
                  border: i === colorIdx ? "2px solid #fff" : "2px solid transparent",
                  transform: i === colorIdx ? "scale(1.1)" : "scale(1)",
                }}
              />
            ))}
          </div>
        </div>

        {/* session */}
        <div className="mb-2">
          <label className="block text-[.68rem] font-semibold text-[#8892B0] uppercase tracking-wider mb-1.5">Session ID</label>
          <div className="flex gap-2">
            <input
              className="flex-1 rounded-xl px-4 py-2.5 text-[.88rem] text-[#E8ECFF] outline-none"
              style={{
                background: "rgba(255,255,255,.04)",
                border: "1px solid rgba(255,255,255,.1)",
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: ".75rem",
              }}
              value={sid}
              onChange={e => setSid(e.target.value)}
              maxLength={20}
            />
            <button
              onClick={() => setSid(genSid())}
              className="px-3 rounded-xl text-[.72rem] text-[#8892B0] transition-all duration-150 hover:text-[#8AABFF]"
              style={{ background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.1)" }}
            >
              New
            </button>
          </div>
        </div>

        <button
          disabled={!name.trim()}
          onClick={doJoin}
          className="w-full mt-3 rounded-xl py-3 text-white font-semibold text-[.92rem] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(135deg,#638CFF,#3A5FD9)",
            boxShadow: "0 8px 28px rgba(99,140,255,.35)",
            fontFamily: "'Instrument Sans',sans-serif",
          }}
          onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.transform = "translateY(-2px)", e.currentTarget.style.boxShadow = "0 14px 36px rgba(99,140,255,.5)")}
          onMouseLeave={e => (e.currentTarget.style.transform = "", e.currentTarget.style.boxShadow = "0 8px 28px rgba(99,140,255,.35)")}
        >
          Join Coding Session →
        </button>

        <div className="mt-4 text-center text-[.7rem] text-[#4A5270]">
          Your browser · <span className="text-[#8AABFF]">No server needed · Simulated WebSocket</span>
        </div>

        {/* joining overlay */}
        {joining && (
          <div className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center gap-3" style={{ background: "rgba(6,8,16,.93)", zIndex: 2 }}>
            <div className="anim-spin w-9 h-9 rounded-full" style={{ border: "2px solid rgba(99,140,255,.2)", borderTopColor: "#638CFF" }} />
            <div className="font-mono text-[.78rem] text-[#8AABFF]">{stepTxt}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Editor Shell ─────────────────────────────────────────────────────────────
function EditorShell({ me, sid }) {
  const taRef        = useRef(null);
  const hlRef        = useRef(null);
  const ovRef        = useRef(null);
  const lnRef        = useRef(null);
  const simRef       = useRef(null);

  const [code, setCode]       = useState(STARTER);
  const [cursor, setCursor]   = useState({ line: 1, col: 1 });
  const [bots, setBots]       = useState(() =>
    BOT_DEFS.map(bd => {
      const c = PALETTE[bd.colorIdx];
      return { name: bd.name, color: c.hex, bg: c.bg, inits: initials(bd.name), pos: Math.floor(Math.random() * 300) + 30, isTyping: false };
    })
  );
  const [crdtLog, setCrdtLog]  = useState([]);
  const [wsLog, setWsLog]      = useState([]);
  const [actLog, setActLog]    = useState([]);
  const [opCount, setOpCount]  = useState(0);
  const [rpTab, setRpTab]      = useState(0);
  const [toast, setToast]      = useState(null);

  const opRef = useRef(0);

  // helpers that push to state
  const pushWS = useCallback((dir, msg) => {
    setWsLog(prev => [{ dir, msg, time: now() }, ...prev].slice(0, 40));
  }, []);

  const pushAct = useCallback((user, msg) => {
    setActLog(prev => [{ user, msg }, ...prev].slice(0, 12));
  }, []);

  const emitOp = useCallback((user, type, pos, data) => {
    opRef.current += 1;
    setOpCount(opRef.current);
    const snip =
      type === "insert" ? `ins(${JSON.stringify((data || "").replace(/\n/, "↵").slice(0, 18))}, pos:${pos})`
      : type === "delete" ? `del(pos:${pos})`
      : `retain(pos:${pos})`;
    setCrdtLog(prev => [{ type, snip, user, time: now() }, ...prev].slice(0, 25));
  }, []);

  // seed on mount
  useEffect(() => {
    pushWS("s", `⬡ WebSocket connected · session: ${sid}`);
    pushWS("o", `{type:"join",name:"${me.name}",session:"${sid}"}`);
    pushWS("i", `{type:"ack",users:${1 + BOT_DEFS.length},version:0}`);
    BOT_DEFS.forEach(b => pushWS("i", `{type:"presence",name:"${b.name}"}`));
    pushAct(me, "joined the session");
    bots.forEach(b => pushAct(b, "already editing"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // bot simulation
  useEffect(() => {
    simRef.current = setInterval(() => {
      setBots(prev => {
        const next = prev.map(bot => {
          if (Math.random() > 0.5) return bot;
          const newBot = { ...bot, isTyping: true };
          const codeLen = taRef.current?.value.length || 0;
          newBot.pos = Math.min(Math.max(bot.pos + Math.floor(Math.random() * 40) - 12, 5), Math.max(codeLen - 5, 5));
          if (Math.random() > 0.35) {
            const snip = BOT_SNIPPETS[Math.floor(Math.random() * BOT_SNIPPETS.length)];
            emitOp(newBot, "insert", newBot.pos, snip);
            pushWS("i", `{type:"op",op:"insert",from:"${newBot.name}",pos:${newBot.pos},v:${opRef.current}}`);
            pushAct(newBot, `inserted at Ln ${posToLineCol(newBot.pos, taRef.current?.value || "").line + 1}`);
          } else {
            emitOp(newBot, "retain", newBot.pos, "");
            pushWS("i", `{type:"cursor",from:"${newBot.name}",pos:${newBot.pos}}`);
          }
          setTimeout(() => {
            setBots(p => p.map(b => b.name === newBot.name ? { ...b, isTyping: false } : b));
          }, 1100);
          return newBot;
        });
        return next;
      });
    }, 1700);
    return () => clearInterval(simRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // sync overlay scroll with textarea
  const onScroll = () => {
    const ta = taRef.current;
    if (!ta) return;
    if (hlRef.current)  { hlRef.current.scrollTop = ta.scrollTop; hlRef.current.scrollLeft = ta.scrollLeft; }
    if (ovRef.current)  { ovRef.current.scrollTop = ta.scrollTop; ovRef.current.scrollLeft = ta.scrollLeft; }
    if (lnRef.current)  { lnRef.current.scrollTop = ta.scrollTop; }
  };

  const onInput = (e) => {
    const ta = e.target;
    const pos = ta.selectionStart;
    const type = e.nativeEvent.inputType?.includes("delete") ? "delete" : "insert";
    const data = (e.nativeEvent.data || "").slice(0, 20);
    setCode(ta.value);
    emitOp(me, type, pos, data);
    pushWS("o", `{type:"op",op:"${type}",pos:${pos},data:${JSON.stringify(data)},v:${opRef.current}}`);
    pushAct(me, type === "insert" ? `typed "${data.replace(/\n/, "↵").slice(0, 12)}"` : "deleted text");
    updateCursor(ta);
  };

  const updateCursor = (ta) => {
    const pos = ta.selectionStart;
    const before = ta.value.slice(0, pos).split("\n");
    const ln = before.length;
    const col = before[before.length - 1].length + 1;
    setCursor({ line: ln, col });
    const mu = { ...me, line: ln, col };
    Object.assign(me, mu); // mutate ref for bot rendering
  };

  const onKeyUpClick = (e) => updateCursor(e.target);

  // line numbers
  const lineCount = code.split("\n").length;

  return (
    <div className="flex flex-col h-screen overflow-hidden font-sans" style={{ background: "#060810", color: "#E8ECFF" }}>
      {/* ── TOPBAR ── */}
      <div className="flex items-center gap-3 px-4 flex-shrink-0 border-b" style={{ height: 50, background: "rgba(11,14,26,.97)", borderColor: "rgba(255,255,255,.07)" }}>
        <div className="font-display font-bold text-[.9rem] text-white flex items-center gap-1.5 whitespace-nowrap">
          <div className="w-6 h-6 rounded-md flex items-center justify-center text-[11px]"
            style={{ background: "linear-gradient(135deg,#638CFF,#00D4AA)" }}>⚡</div>
          CKC-OS
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-md text-[.72rem] text-[#8892B0] font-mono"
          style={{ background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.07)" }}>
          <LiveDot />
          engine.ts
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[.68rem] text-[#00D4AA] whitespace-nowrap"
          style={{ background: "rgba(0,212,170,.08)", border: "1px solid rgba(0,212,170,.2)" }}>
          <LiveDot color="#00D4AA" />
          Live · <span className="font-mono">{sid}</span>
        </div>

        <div className="flex items-center" style={{ marginLeft: 4 }}>
          {[me, ...bots].map((u, i) => <Avatar key={i} user={u} isMe={u === me} />)}
        </div>

        <div
          className="px-3 py-1 rounded-lg text-[.73rem] font-bold text-white whitespace-nowrap"
          style={{ background: me.color }}
        >
          ⚡ {me.name}
        </div>
      </div>

      {/* ── MAIN ── */}
      <div className="flex flex-1 min-h-0">

        {/* SIDEBAR */}
        <div className="flex flex-col flex-shrink-0 overflow-hidden border-r" style={{ width: 205, background: "#0B0E1A", borderColor: "rgba(255,255,255,.07)" }}>
          <div className="px-3 py-2.5 border-b" style={{ borderColor: "rgba(255,255,255,.07)" }}>
            <div className="text-[.58rem] uppercase tracking-widest text-[#4A5270] font-semibold mb-2">Explorer</div>
            <TreeItem icon="📄" label="engine.ts" active />
            <TreeItem icon="📄" label="graph.ts" />
            <TreeItem icon="📄" label="behavior.ts" />
            <TreeItem icon="📁" label="utils/" />
            <TreeItem icon="📄" label="crdt.ts" indent={22} />
            <TreeItem icon="📄" label="ot.ts" indent={22} />
          </div>

          <div className="px-3 py-2.5 border-b" style={{ borderColor: "rgba(255,255,255,.07)" }}>
            <div className="text-[.58rem] uppercase tracking-widest text-[#4A5270] font-semibold mb-2">Collaborators</div>
            {[me, ...bots].map((u, i) => {
              const isMe = u === me;
              const typing = !isMe && u.isTyping;
              return (
                <div key={i} className="flex items-center gap-2 py-1">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[.57rem] font-bold flex-shrink-0"
                    style={{ background: u.bg, color: u.color }}>{u.inits}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[.72rem] text-[#E8ECFF] font-medium truncate">
                      {u.name}
                      {isMe && <span className="text-[#4A5270] text-[.58rem] ml-1">(you)</span>}
                    </div>
                    <div className="flex items-center gap-1 text-[.62rem] mt-px" style={{ color: u.color + "99" }}>
                      {typing ? <><TypingDots color={u.color} /> typing</> : isMe ? `Ln ${cursor.line}, Col ${cursor.col}` : "active"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2.5">
            <div className="text-[.58rem] uppercase tracking-widest text-[#4A5270] font-semibold mb-2">Activity</div>
            {actLog.map((e, i) => (
              <div key={i} className="flex gap-1.5 mb-2 items-start">
                <div className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ background: e.user.color }} />
                <div className="text-[.66rem] text-[#4A5270] leading-relaxed">
                  <b className="text-[#8892B0]">{e.user.name}</b> {e.msg}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* EDITOR AREA */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* tabs */}
          <div className="flex items-center gap-0.5 px-2 flex-shrink-0 border-b" style={{ height: 35, background: "#0F1223", borderColor: "rgba(255,255,255,.07)" }}>
            {[["⚡", "engine.ts", true], ["🕸️", "graph.ts", false], ["🧠", "behavior.ts", false]].map(([icon, label, active]) => (
              <div key={label} className={`flex items-center gap-1.5 px-3 h-full font-mono text-[.68rem] cursor-pointer border-b-2 transition-all duration-150 ${active ? "text-[#8AABFF] border-[#638CFF] bg-[rgba(99,140,255,.06)]" : "text-[#4A5270] border-transparent hover:text-[#8892B0]"}`}>
                {icon} {label}
              </div>
            ))}
          </div>

          {/* editor core */}
          <div className="flex flex-1 min-h-0 relative overflow-hidden">
            {/* line numbers */}
            <div className="ln-col" ref={lnRef}>
              {Array.from({ length: lineCount }, (_, i) => <div key={i}>{i + 1}</div>)}
            </div>

            {/* highlight layer */}
            <div
              ref={hlRef}
              className="hl-layer"
              dangerouslySetInnerHTML={{ __html: syntaxHighlight(code) }}
            />

            {/* real textarea */}
            <textarea
              ref={taRef}
              className="code-ta"
              value={code}
              onChange={onInput}
              onKeyUp={onKeyUpClick}
              onClick={onKeyUpClick}
              onScroll={onScroll}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
            />

            {/* remote cursors */}
            <div ref={ovRef} className="cursor-overlay">
              {bots.map((bot) => {
                const safePos = Math.min(bot.pos, code.length);
                const { line, col } = posToLineCol(safePos, code);
                const top = line * LINE_H;
                const left = col * CH_W;
                return (
                  <div key={bot.name}>
                    {bot.isTyping && (
                      <div style={{
                        position: "absolute", top, left,
                        width: (Math.floor(Math.random() * 10) + 4) * CH_W,
                        height: LINE_H, background: bot.color, opacity: .15,
                      }} />
                    )}
                    <div style={{
                      position: "absolute", top, left,
                      width: 2, height: LINE_H,
                      background: bot.color, borderRadius: 1,
                      boxShadow: `0 0 5px ${bot.color}88`,
                    }} />
                    <div style={{
                      position: "absolute", top: top - 17, left,
                      fontSize: ".58rem", fontWeight: 700,
                      padding: "2px 5px", borderRadius: 4,
                      background: bot.color, color: "#fff",
                      whiteSpace: "nowrap",
                      fontFamily: "'Instrument Sans',sans-serif",
                    }}>
                      {bot.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex flex-col flex-shrink-0 border-l" style={{ width: 238, background: "#0B0E1A", borderColor: "rgba(255,255,255,.07)" }}>
          <div className="flex border-b" style={{ borderColor: "rgba(255,255,255,.07)" }}>
            {["CRDT Ops", "WS Log"].map((label, i) => (
              <button
                key={i}
                onClick={() => setRpTab(i)}
                className={`flex-1 py-2 text-[.66rem] font-semibold border-b-2 transition-all duration-150 ${rpTab === i ? "text-[#8AABFF] border-[#638CFF]" : "text-[#4A5270] border-transparent hover:text-[#8892B0]"}`}
                style={{ background: "none", cursor: "pointer", fontFamily: "'Instrument Sans',sans-serif" }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1.5">
            {rpTab === 0
              ? crdtLog.map((e, i) => <OpCard key={i} entry={e} />)
              : wsLog.map((e, i) => <WsLine key={i} entry={e} />)
            }
          </div>
        </div>
      </div>

      {/* ── STATUS BAR ── */}
      <div className="flex items-center gap-4 px-3 flex-shrink-0 border-t" style={{ height: 24, background: "#040608", borderColor: "rgba(255,255,255,.04)" }}>
        <span className="font-mono text-[.6rem] text-[#8AABFF]">⬡ TypeScript</span>
        <span className="font-mono text-[.6rem] text-[#4A5270]">UTF-8</span>
        <span className="font-mono text-[.6rem] text-[#4A5270]">Spaces: 2</span>
        <span className="font-mono text-[.6rem] text-[#00D4AA]">● {1 + bots.length} users</span>
        <span className="font-mono text-[.6rem] text-[#4A5270]">Ln {cursor.line}, Col {cursor.col}</span>
        <div className="flex-1" />
        <span className="font-mono text-[.6rem] text-[#FFB547]">↕ {opCount} ops</span>
        <span className="font-mono text-[.6rem] text-[#00D4AA]">⬡ WebSocket Connected</span>
        <span className="font-mono text-[.6rem] text-[#4A5270]">CKC-OS v2.4</span>
      </div>

      {/* toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 px-4 py-2.5 rounded-xl text-[.76rem] text-[#00D4AA] flex items-center gap-2 z-50"
          style={{ background: "#0d1020", border: "1px solid rgba(0,212,170,.3)" }}>
          {toast}
        </div>
      )}
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function CollabEditor() {
  const [user, setUser]   = useState(null);
  const [sid, setSid]     = useState(null);

  const handleJoin = (me, sessionId) => {
    setUser(me);
    setSid(sessionId);
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      {!user
        ? <LoginScreen onJoin={handleJoin} />
        : <EditorShell me={user} sid={sid} />
      }
    </>
  );
}