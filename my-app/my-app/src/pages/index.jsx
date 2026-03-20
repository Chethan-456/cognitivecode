import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════
   GLOBAL STYLES + FONTS
═══════════════════════════════════════════════════════════════ */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Clash+Display:wght@400;500;600;700&family=Instrument+Sans:ital,wght@0,400;0,500;1,400&family=JetBrains+Mono:wght@400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { font-family: 'Instrument Sans', sans-serif; background: #060810; color: #E8ECFF; overflow-x: hidden; }

  :root {
    --bg: #060810; --bg2: #0B0E1A; --bg3: #0F1223;
    --surface: rgba(255,255,255,0.03); --border: rgba(255,255,255,0.07);
    --border-hover: rgba(99,140,255,0.4);
    --blue: #638CFF; --blue-d: #3A5FD9; --blue-l: #8AABFF;
    --teal: #00D4AA; --rose: #FF6B8A; --amber: #FFB547; --violet: #A78BFA;
    --text: #E8ECFF; --text-2: #8892B0; --text-3: #4A5270;
    --mono: 'JetBrains Mono', monospace;
    --display: 'Clash Display', sans-serif;
    --sans: 'Instrument Sans', sans-serif;
  }

  /* ── PAGE TRANSITION ── */
  @keyframes pageIn  { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:none } }
  @keyframes fadeUp  { from { opacity:0; transform:translateY(24px) } to { opacity:1; transform:translateY(0) } }
  @keyframes blink   { 0%,100%{opacity:1} 50%{opacity:.3} }
  @keyframes spin    { to { transform:rotate(360deg) } }
  @keyframes cardIn  { from{opacity:0;transform:translateY(28px) scale(.96)} to{opacity:1;transform:none} }
  @keyframes td      { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-3px)} }
  @keyframes shimmer { 0%{background-position:200% center} 100%{background-position:-200% center} }

  .page-in      { animation: pageIn .45s cubic-bezier(.22,1,.36,1) both; }
  .anim-blink   { animation: blink 2s infinite; }
  .anim-spin    { animation: spin .7s linear infinite; }
  .anim-card-in { animation: cardIn .5s cubic-bezier(.34,1.56,.64,1) both; }
  .anim-td      { animation: td .9s infinite; }
  .anim-td2     { animation: td .9s .2s infinite; }
  .anim-td3     { animation: td .9s .4s infinite; }

  .fade-1 { animation: fadeUp .6s ease both; }
  .fade-2 { animation: fadeUp .7s .1s ease both; }
  .fade-3 { animation: fadeUp .7s .2s ease both; }
  .fade-4 { animation: fadeUp .7s .3s ease both; }
  .fade-5 { animation: fadeUp .7s .4s ease both; }

  /* ── HOMEPAGE NAV ── */
  .ckc-nav {
    position: fixed; top:0; left:0; right:0; z-index:100;
    display:flex; align-items:center; justify-content:space-between;
    padding: 1.1rem 3rem;
    background: rgba(6,8,16,0.85);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }
  .nav-logo { font-family:var(--display); font-size:1.3rem; font-weight:700; color:#fff; display:flex; align-items:center; gap:10px; }
  .nav-logo-dot { width:28px; height:28px; border-radius:8px; background:linear-gradient(135deg,var(--blue),var(--teal)); display:flex; align-items:center; justify-content:center; font-size:14px; }
  .nav-links { display:flex; gap:2rem; }
  .nav-link  { font-size:.85rem; font-weight:500; color:var(--text-2); text-decoration:none; cursor:pointer; transition:color .2s; letter-spacing:.02em; background:none; border:none; font-family:var(--sans); }
  .nav-link:hover { color:var(--blue-l); }
  .nav-cta {
    background: linear-gradient(135deg,var(--blue),var(--blue-d));
    color:#fff; border:none; border-radius:8px; padding:9px 22px;
    font-size:.85rem; font-weight:600; cursor:pointer; font-family:var(--sans);
    box-shadow:0 4px 20px rgba(99,140,255,0.3);
    transition:opacity .2s, transform .2s;
  }
  .nav-cta:hover { opacity:.9; transform:translateY(-1px); }

  /* ── HERO ── */
  .hero {
    min-height: 100vh; display:flex; align-items:center;
    position:relative; overflow:hidden; padding:8rem 3rem 5rem;
  }
  .hero-mesh {
    position:absolute; inset:0; z-index:0;
    background:
      radial-gradient(ellipse 70% 55% at 65% 15%, rgba(99,140,255,0.14) 0%, transparent 65%),
      radial-gradient(ellipse 45% 40% at 15% 75%, rgba(0,212,170,0.09) 0%, transparent 60%),
      radial-gradient(ellipse 30% 30% at 85% 75%, rgba(167,139,250,0.07) 0%, transparent 55%);
  }
  .hero-grid {
    position:absolute; inset:0; z-index:0;
    background-image: linear-gradient(rgba(99,140,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,140,255,0.04) 1px, transparent 1px);
    background-size:52px 52px;
    mask-image: radial-gradient(ellipse 90% 70% at 50% 0%, black 0%, transparent 100%);
  }
  .hero-content { position:relative; z-index:1; max-width:780px; }
  .hero-badge {
    display:inline-flex; align-items:center; gap:8px;
    background:rgba(99,140,255,0.1); border:1px solid rgba(99,140,255,0.3);
    border-radius:100px; padding:6px 16px;
    font-size:.72rem; font-weight:500; letter-spacing:.1em;
    text-transform:uppercase; color:var(--blue-l); margin-bottom:2rem;
  }
  .live-dot { width:7px; height:7px; border-radius:50%; background:var(--teal); box-shadow:0 0 8px var(--teal); animation:blink 2s infinite; }

  .grad { background:linear-gradient(135deg,var(--blue-l) 0%,var(--teal) 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }

  .btn-primary {
    background:linear-gradient(135deg,var(--blue),var(--blue-d)); color:#fff;
    border:none; border-radius:10px; padding:14px 32px;
    font-size:.95rem; font-weight:600; cursor:pointer; font-family:var(--sans);
    box-shadow:0 8px 30px rgba(99,140,255,0.35);
    transition:transform .2s,box-shadow .2s;
  }
  .btn-primary:hover { transform:translateY(-2px); box-shadow:0 14px 40px rgba(99,140,255,0.5); }
  .btn-outline {
    background:transparent; color:var(--text-2);
    border:1px solid rgba(255,255,255,0.12); border-radius:10px;
    padding:14px 32px; font-size:.95rem; font-weight:500;
    cursor:pointer; font-family:var(--sans); transition:all .2s;
  }
  .btn-outline:hover { border-color:var(--blue-l); color:var(--blue-l); }

  /* Launch Editor button — gradient border glow */
  .btn-launch {
    position:relative; display:inline-flex; align-items:center; gap:10px;
    background:linear-gradient(135deg,var(--blue),var(--teal));
    color:#fff; border:none; border-radius:12px;
    padding:15px 36px; font-size:1rem; font-weight:700;
    cursor:pointer; font-family:var(--sans);
    box-shadow:0 8px 40px rgba(99,140,255,0.45),0 0 0 1px rgba(99,140,255,0.3);
    transition:transform .25s,box-shadow .25s;
    letter-spacing:.01em;
  }
  .btn-launch:hover { transform:translateY(-3px); box-shadow:0 18px 55px rgba(99,140,255,0.6),0 0 0 1px rgba(0,212,170,0.4); }
  .btn-launch .arrow { transition:transform .2s; display:inline-block; }
  .btn-launch:hover .arrow { transform:translateX(4px); }

  .hero-visual {
    position:absolute; right:3rem; top:50%; transform:translateY(-50%);
    width:380px; z-index:1; animation:fadeUp .8s .5s ease both;
  }
  .code-card {
    background:rgba(11,14,26,0.9); border:1px solid rgba(255,255,255,0.08);
    border-radius:16px; overflow:hidden;
    box-shadow:0 40px 80px rgba(0,0,0,0.6),0 0 0 1px rgba(99,140,255,0.1);
  }
  .code-header { display:flex; align-items:center; gap:8px; padding:12px 16px; background:rgba(255,255,255,0.03); border-bottom:1px solid rgba(255,255,255,0.05); }
  .dot-r{width:10px;height:10px;border-radius:50%;background:#FF5F56;}
  .dot-y{width:10px;height:10px;border-radius:50%;background:#FFBD2E;}
  .dot-g{width:10px;height:10px;border-radius:50%;background:#27C93F;}
  .code-filename { font-family:var(--mono); font-size:.72rem; color:var(--text-3); margin-left:8px; }
  .code-body { padding:1.25rem 1.5rem; font-family:var(--mono); font-size:.78rem; line-height:1.8; }
  .c-kw{color:#638CFF;} .c-fn{color:#00D4AA;} .c-str{color:#FFB547;} .c-cmt{color:#4A5270;font-style:italic;} .c-num{color:#FF6B8A;} .c-var{color:#E8ECFF;}

  .hero-stats { display:flex; gap:3rem; margin-top:4.5rem; }
  .stat { border-left:2px solid rgba(99,140,255,0.35); padding-left:1rem; }
  .stat-num { font-family:var(--display); font-size:2rem; font-weight:700; color:#fff; }
  .stat-lbl { font-size:.72rem; color:var(--text-3); letter-spacing:.08em; text-transform:uppercase; margin-top:2px; }

  /* ── SECTIONS ── */
  .section { padding:6rem 3rem; }
  .section.dark { background:var(--bg2); }
  .section.darker { background:var(--bg3); }
  .section-label { font-size:.72rem; letter-spacing:.14em; text-transform:uppercase; color:var(--blue-l); font-weight:500; margin-bottom:.7rem; }
  .section-title { font-family:var(--display); font-size:clamp(1.9rem,4vw,2.9rem); font-weight:700; color:#fff; letter-spacing:-.025em; line-height:1.1; margin-bottom:1rem; }
  .section-desc { font-size:1rem; color:var(--text-2); max-width:520px; line-height:1.8; }

  /* ── EDITOR HIGHLIGHT CARD (homepage) ── */
  .editor-feature-card {
    background: rgba(11,14,26,0.7);
    border: 1px solid rgba(99,140,255,0.2);
    border-radius: 20px; overflow:hidden;
    box-shadow: 0 40px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,140,255,0.08);
    margin-top: 3.5rem;
  }
  .efc-header {
    display:flex; align-items:center; justify-content:space-between;
    padding:1.25rem 1.75rem;
    background:rgba(255,255,255,0.03);
    border-bottom:1px solid rgba(255,255,255,0.06);
  }
  .efc-dots { display:flex; gap:6px; }
  .efc-pills { display:flex; gap:.5rem; }
  .efc-pill {
    font-size:.65rem; font-weight:600; letter-spacing:.08em; text-transform:uppercase;
    padding:3px 10px; border-radius:100px;
  }
  .efc-pill.live { background:rgba(0,212,170,0.12); color:var(--teal); border:1px solid rgba(0,212,170,0.25); }
  .efc-pill.ws   { background:rgba(99,140,255,0.12); color:var(--blue-l); border:1px solid rgba(99,140,255,0.25); }
  .efc-pill.crdt { background:rgba(167,139,250,0.12); color:var(--violet); border:1px solid rgba(167,139,250,0.25); }
  .efc-body { padding:1.5rem 1.75rem; display:grid; grid-template-columns:1fr 1fr; gap:1.5rem; }
  .efc-preview { background:rgba(6,8,16,0.8); border-radius:12px; overflow:hidden; border:1px solid rgba(255,255,255,0.06); }
  .efc-pre-header { padding:.65rem 1rem; background:rgba(255,255,255,0.03); border-bottom:1px solid rgba(255,255,255,0.05); font-family:var(--mono); font-size:.68rem; color:var(--text-3); }
  .efc-pre-body { padding:1rem; font-family:var(--mono); font-size:.72rem; line-height:1.8; }
  .efc-right { display:flex; flex-direction:column; gap:1rem; }
  .efc-stat-row { display:flex; gap:1rem; }
  .efc-stat { flex:1; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-radius:10px; padding:1rem; }
  .efc-stat-val { font-family:var(--display); font-size:1.6rem; font-weight:700; color:#fff; }
  .efc-stat-lbl { font-size:.68rem; color:var(--text-3); margin-top:2px; }
  .efc-users { display:flex; flex-direction:column; gap:.6rem; }
  .efc-user { display:flex; align-items:center; gap:.6rem; }
  .efc-av { width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:.6rem; font-weight:700; flex-shrink:0; }
  .efc-user-info { flex:1; }
  .efc-user-name { font-size:.78rem; color:var(--text); font-weight:500; }
  .efc-user-status { font-size:.65rem; color:var(--text-3); margin-top:1px; }

  /* ── LAYERS ── */
  .layers-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:1.5rem; margin-top:3.5rem; }
  .layer-card { border-radius:18px; padding:2rem; position:relative; overflow:hidden; border:1px solid rgba(255,255,255,0.06); transition:transform .3s,border-color .3s; }
  .layer-card:hover { transform:translateY(-6px); }
  .layer-card.blue-card { background:linear-gradient(145deg,rgba(99,140,255,0.1),rgba(99,140,255,0.03)); }
  .layer-card.blue-card:hover { border-color:rgba(99,140,255,0.35); }
  .layer-card.teal-card { background:linear-gradient(145deg,rgba(0,212,170,0.09),rgba(0,212,170,0.02)); }
  .layer-card.teal-card:hover { border-color:rgba(0,212,170,0.35); }
  .layer-card.violet-card { background:linear-gradient(145deg,rgba(167,139,250,0.09),rgba(167,139,250,0.02)); }
  .layer-card.violet-card:hover { border-color:rgba(167,139,250,0.35); }
  .layer-num { font-family:var(--display); font-size:3.5rem; font-weight:700; opacity:.07; position:absolute; top:1rem; right:1.5rem; color:#fff; line-height:1; }
  .layer-icon { font-size:1.6rem; margin-bottom:1rem; }
  .layer-card h3 { font-family:var(--display); font-size:1.2rem; font-weight:600; color:#fff; margin-bottom:.7rem; }
  .layer-card p { font-size:.88rem; color:var(--text-2); line-height:1.75; }
  .layer-pills { display:flex; flex-wrap:wrap; gap:.5rem; margin-top:1.2rem; }
  .pill { font-size:.72rem; font-weight:500; border-radius:100px; padding:4px 12px; border:1px solid; }
  .pill-blue { background:rgba(99,140,255,0.1); color:var(--blue-l); border-color:rgba(99,140,255,0.25); }
  .pill-teal { background:rgba(0,212,170,0.1); color:var(--teal); border-color:rgba(0,212,170,0.25); }
  .pill-violet { background:rgba(167,139,250,0.1); color:var(--violet); border-color:rgba(167,139,250,0.25); }

  /* ── MODULES ── */
  .modules-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(290px,1fr)); gap:1.25rem; margin-top:3.5rem; }
  .mod-card { background:var(--surface); border:1px solid var(--border); border-radius:14px; padding:1.6rem; position:relative; overflow:hidden; transition:all .25s; cursor:default; }
  .mod-card:hover { background:rgba(255,255,255,0.05); border-color:rgba(99,140,255,0.3); transform:translateY(-3px); }
  .mod-index { font-family:var(--mono); font-size:.68rem; color:rgba(99,140,255,0.5); font-weight:500; letter-spacing:.08em; margin-bottom:.8rem; }
  .mod-card h3 { font-family:var(--display); font-size:1rem; font-weight:600; color:#fff; margin-bottom:.5rem; }
  .mod-card p { font-size:.82rem; color:var(--text-3); line-height:1.7; }
  .mod-accent { position:absolute; bottom:0; left:0; height:2px; border-radius:0 0 0 14px; transition:width .3s; }

  /* ── TABS ── */
  .tabs { display:flex; gap:.5rem; margin-bottom:2rem; flex-wrap:wrap; }
  .tab-btn { font-family:var(--sans); font-size:.82rem; font-weight:500; background:var(--surface); border:1px solid var(--border); color:var(--text-2); border-radius:8px; padding:7px 18px; cursor:pointer; transition:all .2s; }
  .tab-btn.active { background:rgba(99,140,255,0.15); border-color:rgba(99,140,255,0.4); color:var(--blue-l); }
  .tab-btn:hover:not(.active) { border-color:rgba(255,255,255,0.15); color:var(--text); }

  /* ── TECH ── */
  .tech-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:1rem; margin-top:3rem; }
  .tech-chip { background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:1.2rem; display:flex; flex-direction:column; align-items:center; gap:.6rem; transition:all .2s; cursor:default; }
  .tech-chip:hover { border-color:var(--border-hover); transform:translateY(-2px); }

  /* ── WORKFLOW ── */
  .workflow-steps { display:flex; flex-direction:column; gap:0; margin-top:3rem; max-width:640px; }
  .wf-step { display:flex; gap:1.5rem; position:relative; padding-bottom:2.5rem; }
  .wf-step:last-child { padding-bottom:0; }
  .wf-step:not(:last-child)::before { content:''; position:absolute; left:19px; top:40px; width:2px; bottom:0; background:linear-gradient(to bottom,rgba(99,140,255,0.3),transparent); }
  .wf-num { width:40px; height:40px; border-radius:50%; background:rgba(99,140,255,0.12); border:1px solid rgba(99,140,255,0.3); display:flex; align-items:center; justify-content:center; font-family:var(--display); font-size:.85rem; font-weight:700; color:var(--blue-l); flex-shrink:0; }
  .wf-body { padding-top:.6rem; }
  .wf-body h4 { font-family:var(--display); font-size:1rem; font-weight:600; color:#fff; margin-bottom:.3rem; }
  .wf-body p { font-size:.85rem; color:var(--text-3); line-height:1.7; }

  /* ── APPS ── */
  .apps-grid { display:grid; grid-template-columns:1fr 1fr; gap:1.5rem; margin-top:3.5rem; }
  .app-card { border-radius:18px; padding:2.5rem; border:1px solid rgba(255,255,255,0.06); position:relative; overflow:hidden; }
  .app-card.students { background:linear-gradient(135deg,rgba(0,212,170,0.08),rgba(99,140,255,0.06)); }
  .app-card.devs     { background:linear-gradient(135deg,rgba(255,107,138,0.07),rgba(167,139,250,0.07)); }
  .app-label { font-size:.72rem; letter-spacing:.1em; text-transform:uppercase; font-weight:500; margin-bottom:1rem; }
  .app-card.students .app-label { color:var(--teal); }
  .app-card.devs     .app-label { color:var(--rose); }
  .app-card h3 { font-family:var(--display); font-size:1.6rem; font-weight:700; color:#fff; margin-bottom:1.2rem; }
  .app-list { list-style:none; display:flex; flex-direction:column; gap:.7rem; }
  .app-list li { display:flex; align-items:flex-start; gap:.6rem; font-size:.9rem; color:var(--text-2); }
  .app-list li::before { content:''; width:6px; height:6px; border-radius:50%; margin-top:.55rem; flex-shrink:0; }
  .app-card.students .app-list li::before { background:var(--teal); }
  .app-card.devs     .app-list li::before { background:var(--rose); }

  /* ── NOVELTY ── */
  .novelty-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:1.25rem; margin-top:3rem; }
  .novelty-card { background:var(--surface); border:1px solid var(--border); border-radius:14px; padding:1.5rem; }
  .novelty-icon { width:40px; height:40px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; margin-bottom:1rem; }
  .ni-blue{background:rgba(99,140,255,0.12);} .ni-teal{background:rgba(0,212,170,0.12);} .ni-violet{background:rgba(167,139,250,0.12);} .ni-rose{background:rgba(255,107,138,0.12);}
  .novelty-card h4 { font-family:var(--display); font-size:.95rem; font-weight:600; color:#fff; margin-bottom:.4rem; }
  .novelty-card p { font-size:.82rem; color:var(--text-3); line-height:1.7; }

  /* ── FUTURE ── */
  .future-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:1rem; margin-top:3rem; }
  .future-item { display:flex; align-items:center; gap:.8rem; background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:1rem 1.25rem; transition:all .2s; }
  .future-item:hover { border-color:rgba(99,140,255,0.3); }
  .future-bullet { width:8px; height:8px; border-radius:50%; background:linear-gradient(135deg,var(--blue),var(--teal)); flex-shrink:0; }
  .future-text { font-size:.88rem; color:var(--text-2); font-weight:500; }

  /* ── CTA ── */
  .cta-section { padding:7rem 3rem; text-align:center; position:relative; overflow:hidden; }
  .cta-section::before { content:''; position:absolute; inset:0; background:radial-gradient(ellipse 60% 50% at 50% 50%,rgba(99,140,255,0.12) 0%,transparent 70%); }
  .cta-section h2 { font-family:var(--display); font-size:clamp(2rem,5vw,3.5rem); font-weight:700; color:#fff; letter-spacing:-.025em; margin-bottom:1rem; position:relative; z-index:1; }
  .cta-section p { font-size:1.05rem; color:var(--text-2); margin-bottom:2.5rem; position:relative; z-index:1; }
  .cta-btns { display:flex; justify-content:center; gap:1rem; flex-wrap:wrap; position:relative; z-index:1; }

  /* ── FOOTER ── */
  .footer { border-top:1px solid rgba(255,255,255,0.05); padding:2rem 3rem; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:1rem; }
  .footer-logo { font-family:var(--display); font-size:1rem; font-weight:600; color:var(--text-2); }
  .footer-note { font-size:.8rem; color:var(--text-3); }

  /* ── EDITOR SHELL ── */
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
  .hl-layer .kw{color:#638CFF;} .hl-layer .fn{color:#00D4AA;} .hl-layer .str{color:#FFB547;}
  .hl-layer .cmt{color:#4A5270;font-style:italic;} .hl-layer .num{color:#FF6B8A;}
  .hl-layer .typ{color:#A78BFA;} .hl-layer .cls{color:#8AABFF;}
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

  ::-webkit-scrollbar{width:4px;height:4px;}
  ::-webkit-scrollbar-track{background:transparent;}
  ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.07);border-radius:2px;}
  ::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,.14);}

  @media(max-width:900px){
    .hero{padding:7rem 1.5rem 4rem;} .hero-visual{display:none;}
    .ckc-nav{padding:1rem 1.5rem;} .nav-links{display:none;}
    .section{padding:4rem 1.5rem;} .hero-stats{gap:1.5rem;}
    .cta-section{padding:5rem 1.5rem;} .footer{padding:1.5rem;}
    .layers-grid{grid-template-columns:1fr;} .apps-grid{grid-template-columns:1fr;}
    .efc-body{grid-template-columns:1fr;}
  }
`;

/* ═══════════════════════════════════════════════════════════════
   HOMEPAGE DATA
═══════════════════════════════════════════════════════════════ */
const modules = [
  { idx:"01", title:"Live Collaborative Editor", desc:"Google Docs-style real-time coding with multi-user cursor tracking via WebSockets + CRDT/OT and Monaco Editor.", accent:"#638CFF", isEditor:true },
  { idx:"02", title:"Real-Time Debugging Room", desc:"Share logs instantly. Teams view, annotate, and suggest fixes collaboratively — for students and developers alike.", accent:"#00D4AA" },
  { idx:"03", title:"Live Server Logs Dashboard", desc:"Stream server events in real-time. Acts as a mini DevOps monitoring layer with live error surfacing.", accent:"#FFB547" },
  { idx:"04", title:"Collaborative API Testing", desc:"Like Postman, but real-time. Teams test endpoints, share requests, and view responses together live.", accent:"#FF6B8A" },
  { idx:"05", title:"Context-Based Dev Chat", desc:"Chat linked to specific files, errors, and projects. Threaded discussions with @mention support.", accent:"#A78BFA" },
  { idx:"06", title:"Code Execution Sandbox", desc:"Run Node.js and Python in-browser securely via Docker containers. Share output in real time.", accent:"#638CFF" },
  { idx:"07", title:"Performance Monitor", desc:"Track API response time, errors per second, and execution latency with real-time graph visualization.", accent:"#00D4AA" },
  { idx:"08", title:"Behavior Tracking Engine", desc:"Monitors typing speed, backspace frequency, error rate, and idle time to understand developer cognition.", accent:"#FFB547" },
  { idx:"09", title:"Frustration Detection", desc:"Detects when users are stuck and intelligently triggers hints, learning mode, or contextual suggestions.", accent:"#FF6B8A" },
  { idx:"10", title:"Live Knowledge Graph Engine", desc:"Converts code into concepts, errors, and fixes. Builds a live visual graph: Loop → Array → Error → Fix.", accent:"#A78BFA", core:true },
  { idx:"11", title:"Adaptive AI Mentor", desc:"Beginner gets deep explanations. Intermediate gets hints. Advanced gets optimizations. Fully adaptive.", accent:"#638CFF" },
  { idx:"12", title:"Adaptive UI Engine", desc:"Dynamically changes the interface: hints for beginners, guidance for stuck users, minimal for experts.", accent:"#00D4AA" },
  { idx:"13", title:"Cognitive Analytics Dashboard", desc:"Displays productivity trends, focus levels, and weak concept identification across sessions.", accent:"#FFB547" },
];
const techStack = [
  {emoji:"⚛️",name:"React / Angular"},{emoji:"🟩",name:"Node.js"},
  {emoji:"⚡",name:"WebSockets"},{emoji:"🐘",name:"PostgreSQL"},
  {emoji:"🕸️",name:"Neo4j"},{emoji:"🔴",name:"Redis"},
  {emoji:"🐍",name:"Python AI"},{emoji:"🐳",name:"Docker"},
];
const workflowSteps = [
  {n:"1",title:"Users Join Session",desc:"Developers and students enter a real-time collaborative session with unique session IDs."},
  {n:"2",title:"Collaborative Editing",desc:"Code is co-authored using CRDT/OT conflict resolution, ensuring consistent state across all clients."},
  {n:"3",title:"Behavior Tracked",desc:"The Behavior Tracking Engine silently monitors typing patterns, idle time, and error frequency."},
  {n:"4",title:"Logs & Execution Streamed",desc:"Server logs and code execution output flow to all participants in real time via WebSockets."},
  {n:"5",title:"AI Analyzes Code & Behavior",desc:"The AI engine processes code semantics and developer state to derive contextual understanding."},
  {n:"6",title:"System Responds Adaptively",desc:"Suggestions surface, knowledge graph updates, UI adapts — all in real time without interruption."},
];

/* ═══════════════════════════════════════════════════════════════
   EDITOR CONSTANTS
═══════════════════════════════════════════════════════════════ */
const PALETTE = [
  {hex:"#638CFF",bg:"rgba(99,140,255,.22)"},{hex:"#00D4AA",bg:"rgba(0,212,170,.22)"},
  {hex:"#FF6B8A",bg:"rgba(255,107,138,.22)"},{hex:"#A78BFA",bg:"rgba(167,139,250,.22)"},
  {hex:"#FFB547",bg:"rgba(255,181,71,.22)"},{hex:"#38BDF8",bg:"rgba(56,189,248,.22)"},
];
const BOT_DEFS = [
  {name:"Aria K.",colorIdx:1},{name:"Dev M.",colorIdx:2},{name:"Sam T.",colorIdx:3},
];
const BOT_SNIPPETS = [
  "  // adaptive\n","private readonly ","  async ",
  "  session.version++;\n","  return null;\n",
  "  const hint = this","  await this.","  console.log(",
  "  ): Promise<void>",": number",
];
const STARTER_CODE = `import { KnowledgeGraph } from './graph';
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

const CH_W = 7.2, LINE_H = 21;

/* ═══════════════════════════════════════════════════════════════
   SHARED HELPERS
═══════════════════════════════════════════════════════════════ */
function genSid() {
  const chars = "abcdefghjkmnpqrstuvwxyz0123456789";
  const seg = () => Array.from({length:4},()=>chars[Math.floor(Math.random()*chars.length)]).join("");
  return seg()+"-"+seg();
}
function initials(name) {
  const i = name.split(" ").map(w=>w[0]||"").join("").toUpperCase().slice(0,2);
  return i || name[0]?.toUpperCase() || "?";
}
function posToLineCol(pos, text) {
  const before = text.slice(0,pos).split("\n");
  return {line:before.length-1, col:before[before.length-1].length};
}
function syntaxHighlight(code) {
  let s = code.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  s = s.replace(/(\/\/[^\n]*)/g,'<span class="cmt">$1</span>');
  s = s.replace(/('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g,'<span class="str">$1</span>');
  s = s.replace(/\b(string|number|boolean|void|null|undefined|any|Map|Set|Promise|WebSocketServer|KnowledgeGraph|BehaviorEngine|SessionState|Participant|Operation)\b/g,'<span class="typ">$1</span>');
  s = s.replace(/\b(import|export|from|interface|class|extends|implements|constructor|private|public|protected|readonly|async|await|const|let|var|if|else|return|new|typeof|for|of|in|this|true|false)\b/g,'<span class="kw">$1</span>');
  s = s.replace(/\b(\d+)\b/g,'<span class="num">$1</span>');
  s = s.replace(/\b([a-z][a-zA-Z0-9_]*)(?=\s*\()/g,'<span class="fn">$1</span>');
  s = s.replace(/\b([A-Z][a-zA-Z0-9_]+)\b/g,'<span class="cls">$1</span>');
  return s;
}
function nowTime() {
  return new Date().toLocaleTimeString("en",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
}

/* ═══════════════════════════════════════════════════════════════
   SHARED UI ATOMS
═══════════════════════════════════════════════════════════════ */
function LiveDot({color="#00D4AA"}) {
  return <span className="anim-blink inline-block rounded-full flex-shrink-0" style={{width:6,height:6,background:color,boxShadow:`0 0 8px ${color}`}}/>;
}
function Avatar({user,isMe}) {
  const [tip,setTip] = useState(false);
  return (
    <div className="relative flex items-center justify-center rounded-full cursor-pointer font-bold flex-shrink-0 transition-transform duration-200 hover:-translate-y-1"
      style={{width:28,height:28,background:user.bg,color:user.color,border:"2px solid #0B0E1A",marginLeft:-7,fontSize:".6rem",zIndex:tip?10:undefined,fontFamily:"'JetBrains Mono',monospace"}}
      onMouseEnter={()=>setTip(true)} onMouseLeave={()=>setTip(false)}>
      {user.inits}
      {tip && <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded text-[.62rem] whitespace-nowrap pointer-events-none z-20"
        style={{background:"#1a1f35",border:"1px solid rgba(255,255,255,.1)",color:"#E8ECFF",fontFamily:"'Instrument Sans',sans-serif"}}>
        {user.name}{isMe?" (you)":""}
      </div>}
    </div>
  );
}
function TypingDots({color}) {
  return <span className="inline-flex gap-0.5 items-center">
    {[0,1,2].map(i=><span key={i} className={`inline-block rounded-full ${i===0?"anim-td":i===1?"anim-td2":"anim-td3"}`} style={{width:3,height:3,background:color}}/>)}
  </span>;
}
function OpCard({entry}) {
  const map={insert:{bg:"rgba(0,212,170,.12)",text:"#00D4AA"},delete:{bg:"rgba(255,107,138,.12)",text:"#FF6B8A"},retain:{bg:"rgba(99,140,255,.12)",text:"#8AABFF"}};
  const c = map[entry.type]||map.retain;
  return (
    <div className="rounded-lg p-2 border border-white/[.07] bg-white/[.02]">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[.58rem] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded" style={{background:c.bg,color:c.text}}>{entry.type}</span>
        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:".6rem",color:"#4A5270"}}>{entry.time}</span>
      </div>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:".66rem",color:"#4A5270",lineHeight:1.5,wordBreak:"break-all"}}>{entry.snip}</div>
      <div className="flex items-center gap-1 mt-1" style={{fontSize:".63rem",color:"#8892B0"}}>
        <span className="rounded-full" style={{width:5,height:5,background:entry.user.color,display:"inline-block"}}/>
        {entry.user.name}
      </div>
    </div>
  );
}
function WsLine({entry}) {
  const arrow = entry.dir==="i"?"←":entry.dir==="o"?"→":"·";
  const color = entry.dir==="i"?"rgba(0,212,170,.8)":entry.dir==="o"?"rgba(99,140,255,.8)":"rgba(255,181,71,.8)";
  const border = entry.dir==="i"?"#00D4AA":entry.dir==="o"?"#638CFF":"#FFB547";
  return <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:".63rem",color,padding:".32rem .5rem",background:"rgba(255,255,255,.02)",borderRadius:5,lineHeight:1.5,borderLeft:`2px solid ${border}`,wordBreak:"break-all"}}>
    <span style={{opacity:.5}}>{entry.time}</span> {arrow} {entry.msg}
  </div>;
}

/* ═══════════════════════════════════════════════════════════════
   HOMEPAGE
═══════════════════════════════════════════════════════════════ */
function HomePage({onLaunchEditor}) {
  const [activeModTab, setActiveModTab] = useState("all");
  const filteredMods = activeModTab==="all"?modules:activeModTab==="collab"?modules.filter((_,i)=>i<6):modules.filter((_,i)=>i>=6);
  const scrollTo = id => document.getElementById(id)?.scrollIntoView({behavior:"smooth"});

  return (
    <div className="page-in" style={{minHeight:"100vh"}}>
      {/* NAV */}
      <nav className="ckc-nav">
        <div className="nav-logo">
          <div className="nav-logo-dot">⚡</div>CKC-OS
        </div>
        <div className="nav-links">
          {[["Overview","overview"],["Modules","modules"],["Architecture","architecture"],["Stack","stack"]].map(([l,id])=>(
            <button key={id} className="nav-link" onClick={()=>scrollTo(id)}>{l}</button>
          ))}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
          <button className="nav-cta" onClick={onLaunchEditor} style={{background:"linear-gradient(135deg,#638CFF,#00D4AA)"}}>
            ⚡ Launch Editor
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-mesh"/>
        <div className="hero-grid"/>
        <div style={{width:"100%"}}>
          <div className="hero-content">
            <div className="hero-badge fade-1">
              <span className="live-dot"/>AI-Powered · Real-Time · Adaptive
            </div>
            <h1 style={{fontFamily:"'Clash Display',sans-serif",fontSize:"clamp(2.8rem,6.5vw,5.4rem)",fontWeight:700,lineHeight:1.02,letterSpacing:"-.03em",color:"#fff",marginBottom:"1.25rem"}} className="fade-2">
              Cognitive Knowledge<br/><span className="grad">Coding OS</span>
            </h1>
            <p style={{fontSize:"1.1rem",color:"#8892B0",maxWidth:560,lineHeight:1.8,marginBottom:"2.5rem"}} className="fade-3">
              A next-generation intelligent ecosystem that unifies real-time collaboration, AI-driven cognitive adaptation, live knowledge graphs, and DevOps tooling — for developers and students alike.
            </p>
            <div style={{display:"flex",gap:"1rem",flexWrap:"wrap",alignItems:"center"}} className="fade-4">
              <button className="btn-launch" onClick={onLaunchEditor}>
                <span>⚡</span> Launch Collaborative Editor <span className="arrow">→</span>
              </button>
              <button className="btn-outline" onClick={()=>scrollTo("overview")}>System Overview</button>
            </div>
            <div className="hero-stats fade-5">
              <div className="stat"><div className="stat-num">13</div><div className="stat-lbl">Core Modules</div></div>
              <div className="stat"><div className="stat-num">3</div><div className="stat-lbl">System Layers</div></div>
              <div className="stat"><div className="stat-num">8+</div><div className="stat-lbl">Technologies</div></div>
            </div>
          </div>
        </div>
        {/* floating code card */}
        <div className="hero-visual">
          <div className="code-card">
            <div className="code-header">
              <span className="dot-r"/><span className="dot-y"/><span className="dot-g"/>
              <span className="code-filename">engine.ts</span>
            </div>
            <div className="code-body">
              {[
                <><span className="c-cmt">// CKC-OS Knowledge Engine</span></>,
                <><span className="c-kw">async function</span> <span className="c-fn">analyzeCode</span>(<span className="c-var">session</span>) {"{"}</>,
                <>  <span className="c-kw">const</span> <span className="c-var">graph</span> = <span className="c-kw">await</span> <span className="c-fn">buildKnowledgeGraph</span>(...);</>,
                <>  <span className="c-kw">const</span> <span className="c-var">state</span> = <span className="c-fn">detectCognition</span>(<span className="c-var">session</span>);</>,
                <></>,
                <>  <span className="c-kw">if</span> (<span className="c-var">state</span>.<span className="c-fn">isFrustrated</span>) {"{"}</>,
                <>    <span className="c-fn">triggerAdaptiveMentor</span>(<span className="c-str">'guidance'</span>);</>,
                <>  {"}"}</>,
                <></>,
                <>  <span className="c-fn">updateUI</span>({"{"} <span className="c-var">mode</span>: <span className="c-var">state</span>.<span className="c-fn">level</span> {"}"});</>,
                <>  <span className="c-kw">return</span> {"{"} <span className="c-var">graph</span>, <span className="c-var">state</span> {"}"};</>,
                <>{"}"}</>,
              ].map((l,i)=><div key={i}>{l}</div>)}
            </div>
          </div>
        </div>
      </section>

      {/* EDITOR FEATURE HIGHLIGHT */}
      <section className="section dark" id="overview">
        <div className="section-label">Module 01 — Featured</div>
        <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:"1.5rem",alignItems:"flex-end"}}>
          <div>
            <h2 className="section-title">Live Collaborative Editor</h2>
            <p className="section-desc">Google Docs-style coding. Real cursors. Real edits. Real time.</p>
          </div>
          <button className="btn-launch" onClick={onLaunchEditor} style={{fontSize:".88rem",padding:"12px 24px"}}>
            Open Editor <span className="arrow">→</span>
          </button>
        </div>
        <div className="editor-feature-card">
          <div className="efc-header">
            <div className="efc-dots">
              <span className="dot-r"/><span className="dot-y"/><span className="dot-g"/>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8,fontFamily:"'JetBrains Mono',monospace",fontSize:".72rem",color:"#8892B0"}}>
              <span className="anim-blink inline-block rounded-full" style={{width:6,height:6,background:"#00D4AA",boxShadow:"0 0 6px #00D4AA"}}/>
              engine.ts · 4 collaborators
            </div>
            <div className="efc-pills">
              <span className="efc-pill live">● Live</span>
              <span className="efc-pill ws">WebSocket</span>
              <span className="efc-pill crdt">CRDT/OT</span>
            </div>
          </div>
          <div className="efc-body">
            <div className="efc-preview">
              <div className="efc-pre-header">engine.ts — TypeScript</div>
              <div className="efc-pre-body">
                {[
                  <><span className="c-kw">export class</span> <span style={{color:"#8AABFF"}}>CKCEngine</span> {"{"}</>,
                  <>  <span className="c-kw">private</span> <span style={{color:"#E8ECFF"}}>ws</span>: <span style={{color:"#A78BFA"}}>WebSocketServer</span>;</>,
                  <>  <span className="c-kw">private</span> <span style={{color:"#E8ECFF"}}>sessions</span>: <span style={{color:"#A78BFA"}}>Map</span>&lt;<span style={{color:"#FFB547"}}>string</span>, <span style={{color:"#A78BFA"}}>SessionState</span>&gt;;</>,
                  <></>,
                  <>  <span className="c-kw">async</span> <span className="c-fn">applyOT</span>(<span style={{color:"#E8ECFF"}}>op</span>: <span style={{color:"#A78BFA"}}>Operation</span>) {"{"}</>,
                  <>    <span className="c-kw">const</span> <span style={{color:"#E8ECFF"}}>t</span> = <span className="c-fn">this</span>.<span className="c-fn">transform</span>(<span style={{color:"#E8ECFF"}}>op</span>, <span className="c-fn">this</span>.<span style={{color:"#E8ECFF"}}>version</span>);</>,
                  <>    <span className="c-fn">this</span>.<span className="c-fn">broadcast</span>(<span style={{color:"#E8ECFF"}}>t</span>); <span className="c-cmt">// ← Aria K. editing here</span></>,
                  <>  {"}"}</>,
                  <>{"}"}</>,
                ].map((l,i)=><div key={i} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:".72rem",lineHeight:"21px",whiteSpace:"pre"}}>{l}</div>)}
              </div>
            </div>
            <div className="efc-right">
              <div className="efc-stat-row">
                <div className="efc-stat">
                  <div className="efc-stat-val">4</div>
                  <div className="efc-stat-lbl">Live Users</div>
                </div>
                <div className="efc-stat">
                  <div className="efc-stat-val" style={{color:"#00D4AA"}}>247</div>
                  <div className="efc-stat-lbl">CRDT Ops</div>
                </div>
                <div className="efc-stat">
                  <div className="efc-stat-val" style={{color:"#A78BFA"}}>12ms</div>
                  <div className="efc-stat-lbl">Sync Latency</div>
                </div>
              </div>
              <div style={{fontSize:".72rem",color:"#4A5270",letterSpacing:".08em",textTransform:"uppercase",fontWeight:600}}>Collaborators</div>
              <div className="efc-users">
                {[{name:"You",color:"#638CFF",bg:"rgba(99,140,255,.2)",inits:"Y",status:"Typing…"},
                  {name:"Aria K.",color:"#00D4AA",bg:"rgba(0,212,170,.2)",inits:"AK",status:"Ln 42, Col 18"},
                  {name:"Dev M.",color:"#FF6B8A",bg:"rgba(255,107,138,.2)",inits:"DM",status:"Reviewing diff"},
                  {name:"Sam T.",color:"#A78BFA",bg:"rgba(167,139,250,.2)",inits:"ST",status:"Ln 17, Col 3"},
                ].map((u,i)=>(
                  <div key={i} className="efc-user">
                    <div className="efc-av" style={{background:u.bg,color:u.color,fontFamily:"'JetBrains Mono',monospace",fontSize:".6rem",fontWeight:700}}>{u.inits}</div>
                    <div className="efc-user-info">
                      <div className="efc-user-name">{u.name}{i===0&&<span style={{fontSize:".6rem",color:"#4A5270",marginLeft:4}}>(you)</span>}</div>
                      <div className="efc-user-status" style={{color:u.color+"99"}}>{u.status}</div>
                    </div>
                    {i===0&&<span className="anim-blink inline-block rounded-full" style={{width:6,height:6,background:u.color,boxShadow:`0 0 6px ${u.color}`}}/>}
                  </div>
                ))}
              </div>
              <button className="btn-launch" onClick={onLaunchEditor} style={{fontSize:".82rem",padding:"10px 20px",width:"100%",justifyContent:"center"}}>
                ⚡ Join Session Now <span className="arrow">→</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* LAYERS */}
      <section className="section darker">
        <div className="section-label">System Overview</div>
        <h2 className="section-title">Three Intelligent Layers<br/>Working in Concert</h2>
        <p className="section-desc">CKC-OS bridges isolated tools into a unified, behavior-aware platform.</p>
        <div className="layers-grid">
          <div className="layer-card blue-card"><div className="layer-num">01</div><div className="layer-icon">🧠</div><h3>Cognitive Layer</h3><p>Tracks real-time developer behavior — typing cadence, error frequency, idle periods — to infer frustration, focus, and proficiency level.</p><div className="layer-pills"><span className="pill pill-blue">Behavior Tracking</span><span className="pill pill-blue">Frustration Detection</span><span className="pill pill-blue">Focus Metrics</span></div></div>
          <div className="layer-card teal-card"><div className="layer-num">02</div><div className="layer-icon">🕸️</div><h3>Knowledge Layer</h3><p>Transforms raw code into structured knowledge: concepts, errors, and fixes are linked in a live Neo4j graph that grows smarter with every session.</p><div className="layer-pills"><span className="pill pill-teal">Knowledge Graph</span><span className="pill pill-teal">Concept Mapping</span><span className="pill pill-teal">Neo4j</span></div></div>
          <div className="layer-card violet-card"><div className="layer-num">03</div><div className="layer-icon">🔧</div><h3>Collaboration & DevOps Layer</h3><p>Real-time code editing, shared debugging rooms, collaborative API testing, and live performance monitoring — all synchronized via WebSockets.</p><div className="layer-pills"><span className="pill pill-violet">WebSockets</span><span className="pill pill-violet">CRDT/OT</span><span className="pill pill-violet">Docker Sandbox</span></div></div>
        </div>
      </section>

      {/* MODULES */}
      <section className="section" id="modules">
        <div className="section-label">Core Modules</div>
        <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:"1.5rem",alignItems:"flex-end",marginBottom:"2rem"}}>
          <div><h2 className="section-title">13 Integrated Modules</h2><p className="section-desc">Every module communicates in real time, forming a cohesive ecosystem rather than isolated features.</p></div>
        </div>
        <div className="tabs">
          {[["all","All Modules"],["collab","Collaboration"],["ai","AI & Cognition"]].map(([v,l])=>(
            <button key={v} className={`tab-btn${activeModTab===v?" active":""}`} onClick={()=>setActiveModTab(v)}>{l}</button>
          ))}
        </div>
        <div className="modules-grid">
          {filteredMods.map(m=>(
            <div className="mod-card" key={m.idx}
              onClick={m.isEditor?onLaunchEditor:undefined}
              style={{cursor:m.isEditor?"pointer":undefined,borderColor:m.isEditor?"rgba(99,140,255,0.2)":undefined}}>
              {m.core&&<span style={{position:"absolute",top:"1rem",right:"1rem",fontSize:".65rem",background:"rgba(255,181,71,0.12)",color:"#FFB547",border:"1px solid rgba(255,181,71,0.3)",borderRadius:"100px",padding:"3px 10px",fontWeight:500}}>CORE</span>}
              {m.isEditor&&<span style={{position:"absolute",top:"1rem",right:"1rem",fontSize:".65rem",background:"rgba(99,140,255,0.12)",color:"#8AABFF",border:"1px solid rgba(99,140,255,0.3)",borderRadius:"100px",padding:"3px 10px",fontWeight:600}}>▶ LIVE</span>}
              <div className="mod-index">{m.idx}</div>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
              {m.isEditor&&<p style={{fontSize:".78rem",color:"#638CFF",marginTop:".75rem",fontWeight:600}}>Click to open →</p>}
              <div className="mod-accent" style={{width:"0%",background:m.accent,height:"2px",position:"absolute",bottom:0,left:0,borderRadius:"0 0 0 14px",transition:"width .35s ease"}}
                onMouseEnter={e=>e.currentTarget.style.width="100%"}
                onMouseLeave={e=>e.currentTarget.style.width="0%"}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section className="section dark" id="architecture">
        <div className="section-label">System Architecture</div>
        <h2 className="section-title">Full-Stack Pipeline</h2>
        <p className="section-desc">A layered architecture connecting frontend intelligence to AI execution and graph storage.</p>
        <div style={{marginTop:"3.5rem"}}>
          <div style={{background:"rgba(11,14,26,0.8)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:20,padding:"2.5rem"}}>
            <div style={{marginBottom:"1.5rem"}}>
              <div style={{fontSize:".72rem",color:"#4A5270",letterSpacing:".1em",textTransform:"uppercase",marginBottom:"1rem"}}>Request Flow</div>
              <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:0}}>
                {["React / Angular","WebSocket Engine","Node.js Backend","AI Engine (Python)","Docker Sandbox"].map((n,i,arr)=>(
                  <span key={n}>
                    <span style={{background:"rgba(255,255,255,0.04)",border:`1px solid ${(i===0||i===3)?"rgba(99,140,255,0.5)":"rgba(255,255,255,0.08)"}`,borderRadius:12,padding:".9rem 1.4rem",fontFamily:"'JetBrains Mono',monospace",fontSize:".78rem",color:(i===0||i===3)?"#8AABFF":"#E8ECFF",fontWeight:500,whiteSpace:"nowrap",display:"inline-block"}}>{n}</span>
                    {i<arr.length-1&&<span style={{padding:"0 .5rem",color:"#4A5270",fontSize:"1rem"}}>→</span>}
                  </span>
                ))}
              </div>
            </div>
            <div style={{borderTop:"1px solid rgba(255,255,255,0.05)",paddingTop:"1.5rem"}}>
              <div style={{fontSize:".72rem",color:"#4A5270",letterSpacing:".1em",textTransform:"uppercase",marginBottom:"1rem"}}>Data Stores</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1rem"}}>
                {[{icon:"🐘",name:"PostgreSQL",role:"Users · Projects · Sessions · Logs"},{icon:"🕸️",name:"Neo4j",role:"Concepts · Errors · Fixes · Relations"},{icon:"🔴",name:"Redis",role:"Real-time Events · Caching"}].map(db=>(
                  <div key={db.name} style={{background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.06)",borderRadius:12,padding:"1.2rem",textAlign:"center"}}>
                    <div style={{fontSize:"1.4rem",marginBottom:".5rem"}}>{db.icon}</div>
                    <div style={{fontFamily:"'Clash Display',sans-serif",fontSize:".95rem",fontWeight:600,color:"#fff",marginBottom:".3rem"}}>{db.name}</div>
                    <div style={{fontSize:".75rem",color:"#4A5270"}}>{db.role}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="section darker">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"4rem",alignItems:"start"}}>
          <div>
            <div className="section-label">System Workflow</div>
            <h2 className="section-title">How It Works</h2>
            <p className="section-desc">Six orchestrated steps from session join to adaptive response — seamless and invisible to the user.</p>
          </div>
          <div className="workflow-steps">
            {workflowSteps.map(s=>(
              <div className="wf-step" key={s.n}>
                <div className="wf-num">{s.n}</div>
                <div className="wf-body"><h4>{s.title}</h4><p>{s.desc}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TECH STACK */}
      <section className="section" id="stack">
        <div className="section-label">Technologies</div>
        <h2 className="section-title">Built on Proven Tech</h2>
        <p className="section-desc">Industry-grade tools chosen for performance, scalability, and real-time capability.</p>
        <div className="tech-grid">
          {techStack.map(t=>(
            <div key={t.name} className="tech-chip">
              <div style={{fontSize:"1.4rem"}}>{t.emoji}</div>
              <div style={{fontSize:".78rem",fontWeight:500,color:"#8892B0"}}>{t.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* APPS */}
      <section className="section dark">
        <div className="section-label">Applications</div>
        <h2 className="section-title">Built for Two Audiences</h2>
        <p className="section-desc">Designed from the ground up to serve both learning journeys and professional development workflows.</p>
        <div className="apps-grid">
          <div className="app-card students">
            <div className="app-label">For Students</div>
            <h3>Learn by Doing,<br/>Together</h3>
            <ul className="app-list">
              <li>Learn coding concepts through live visual knowledge graphs</li>
              <li>Debug with AI-guided hints and explanations</li>
              <li>Practice collaboratively in shared coding sessions</li>
              <li>Track personal weak spots and productivity trends</li>
            </ul>
          </div>
          <div className="app-card devs">
            <div className="app-label">For Developers</div>
            <h3>Build Faster,<br/>Debug Smarter</h3>
            <ul className="app-list">
              <li>Collaborate on code in real time with full team sync</li>
              <li>Monitor live system performance and server logs</li>
              <li>Debug faster with shared annotation and fix suggestions</li>
              <li>Test APIs collaboratively with Postman-style real-time tooling</li>
            </ul>
          </div>
        </div>
      </section>

      {/* NOVELTY */}
      <section className="section darker">
        <div className="section-label">Innovation</div>
        <h2 className="section-title">What Makes CKC-OS Unique</h2>
        <p className="section-desc">The first platform to integrate cognitive analysis, real-time collaboration, and knowledge graph learning in one ecosystem.</p>
        <div className="novelty-grid">
          {[{icon:"🧠",cls:"ni-blue",title:"Behavior-Aware Coding",desc:"The system understands how you code — not just what you type — and responds accordingly."},
            {icon:"🕸️",cls:"ni-teal",title:"Live Knowledge Graphs",desc:"Code is automatically transformed into interconnected concept maps powered by Neo4j."},
            {icon:"🤝",cls:"ni-violet",title:"Real-Time Collaborative Debug",desc:"First platform to offer synchronized debugging rooms with shared annotations and fix suggestions."},
            {icon:"🎯",cls:"ni-rose",title:"Unified Dev + Learning Ecosystem",desc:"No more context-switching between tools. Everything lives in one adaptive, intelligent environment."},
          ].map(n=>(
            <div key={n.title} className="novelty-card">
              <div className={`novelty-icon ${n.cls}`}>{n.icon}</div>
              <h4>{n.title}</h4>
              <p>{n.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section" id="cta">
        <h2>Start Coding Together,<br/>Right Now</h2>
        <p>CKC-OS transforms how developers build and students learn — intelligently, collaboratively, and adaptively.</p>
        <div className="cta-btns">
          <button className="btn-launch" onClick={onLaunchEditor}>
            ⚡ Launch Collaborative Editor <span className="arrow">→</span>
          </button>
          <button className="btn-outline" onClick={()=>scrollTo("overview")}>Read System Overview</button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div className="nav-logo-dot" style={{width:22,height:22,fontSize:11}}>⚡</div>
          <span className="footer-logo">CKC-OS</span>
        </div>
        <div className="footer-note">Cognitive Knowledge Coding OS · AI-Powered Real-Time Adaptive Ecosystem</div>
        <div className="footer-note">Research & Industry Grade · 2025</div>
      </footer>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   LOGIN SCREEN
═══════════════════════════════════════════════════════════════ */
function LoginScreen({onJoin, onBack}) {
  const [name,setName]     = useState("");
  const [colorIdx,setCI]   = useState(0);
  const [sid,setSid]       = useState(genSid);
  const [joining,setJ]     = useState(false);
  const [stepTxt,setStep]  = useState("Connecting…");

  const doJoin = () => {
    if(!name.trim())return;
    setJ(true);
    const steps=["Connecting to session…","Syncing document…","Joining collaborators…","You're in!"];
    let i=0;
    const iv=setInterval(()=>{
      setStep(steps[i++]);
      if(i>=steps.length){
        clearInterval(iv);
        const c=PALETTE[colorIdx];
        setTimeout(()=>onJoin({name:name.trim(),color:c.hex,bg:c.bg,inits:initials(name.trim()),pos:0,line:1,col:1},sid),380);
      }
    },400);
  };

  return (
    <div className="page-in fixed inset-0 z-50 flex items-center justify-center" style={{background:"#060810"}}>
      <div className="absolute inset-0 pointer-events-none" style={{background:"radial-gradient(ellipse 65% 55% at 70% 20%,rgba(99,140,255,.13) 0%,transparent 65%),radial-gradient(ellipse 40% 35% at 20% 80%,rgba(0,212,170,.09) 0%,transparent 60%)"}}/>
      <div className="absolute inset-0 pointer-events-none" style={{backgroundImage:"linear-gradient(rgba(99,140,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(99,140,255,.04) 1px,transparent 1px)",backgroundSize:"52px 52px",maskImage:"radial-gradient(ellipse 80% 80% at 50% 50%,black 0%,transparent 100%)"}}/>

      <div className="anim-card-in relative z-10 rounded-2xl" style={{width:390,background:"rgba(11,14,26,.92)",border:"1px solid rgba(255,255,255,.09)",boxShadow:"0 40px 80px rgba(0,0,0,.6),0 0 0 1px rgba(99,140,255,.07)",padding:"2.25rem 2.25rem 1.75rem"}}>
        {/* back */}
        <button onClick={onBack} style={{position:"absolute",top:"1rem",left:"1rem",background:"none",border:"none",color:"#4A5270",cursor:"pointer",fontSize:".75rem",fontFamily:"'Instrument Sans',sans-serif",display:"flex",alignItems:"center",gap:4}} className="hover:text-[#8AABFF] transition-colors">
          ← Back to Home
        </button>

        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:"1.75rem",marginTop:".5rem"}}>
          <div style={{width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,#638CFF,#00D4AA)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,boxShadow:"0 8px 24px rgba(99,140,255,.35)"}}>⚡</div>
          <div>
            <div style={{fontFamily:"'Clash Display',sans-serif",fontSize:"1.2rem",fontWeight:700,color:"#fff",lineHeight:1}}>CKC-OS</div>
            <div style={{fontSize:".68rem",color:"#4A5270",marginTop:1}}>Collaborative Editor · Real-time</div>
          </div>
        </div>

        <h2 style={{fontFamily:"'Clash Display',sans-serif",fontSize:"1.45rem",fontWeight:700,color:"#fff",marginBottom:".35rem"}}>Join Session</h2>
        <p style={{fontSize:".82rem",color:"#4A5270",marginBottom:"1.6rem",lineHeight:1.6}}>Enter your name — your cursor and edits appear live for everyone in the session.</p>

        <div style={{marginBottom:"1rem"}}>
          <label style={{display:"block",fontSize:".68rem",fontWeight:600,color:"#8892B0",letterSpacing:".06em",textTransform:"uppercase",marginBottom:".45rem"}}>Your Name</label>
          <input style={{width:"100%",background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.1)",borderRadius:10,padding:".65rem .95rem",fontSize:".88rem",color:"#E8ECFF",fontFamily:"'Instrument Sans',sans-serif",outline:"none"}}
            placeholder="e.g. Aria, Dev, Sam…" maxLength={22} value={name} onChange={e=>setName(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&name.trim()&&doJoin()}
            onFocus={e=>{e.target.style.borderColor="rgba(99,140,255,.5)";e.target.style.boxShadow="0 0 0 3px rgba(99,140,255,.1)";}}
            onBlur={e=>{e.target.style.borderColor="rgba(255,255,255,.1)";e.target.style.boxShadow="none";}}
          />
        </div>

        <div style={{marginBottom:"1rem"}}>
          <label style={{display:"block",fontSize:".68rem",fontWeight:600,color:"#8892B0",letterSpacing:".06em",textTransform:"uppercase",marginBottom:".45rem"}}>Pick Your Cursor Color</label>
          <div style={{display:"flex",gap:".45rem",marginTop:".55rem"}}>
            {PALETTE.map((c,i)=>(
              <div key={i} onClick={()=>setCI(i)} style={{width:26,height:26,borderRadius:"50%",cursor:"pointer",background:c.hex,border:i===colorIdx?"2px solid #fff":"2px solid transparent",transform:i===colorIdx?"scale(1.1)":"scale(1)",transition:"transform .15s,border-color .15s"}}/>
            ))}
          </div>
        </div>

        <div style={{marginBottom:".5rem"}}>
          <label style={{display:"block",fontSize:".68rem",fontWeight:600,color:"#8892B0",letterSpacing:".06em",textTransform:"uppercase",marginBottom:".45rem"}}>Session ID</label>
          <div style={{display:"flex",gap:".5rem"}}>
            <input style={{flex:1,background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.1)",borderRadius:10,padding:".65rem .95rem",fontFamily:"'JetBrains Mono',monospace",fontSize:".75rem",color:"#E8ECFF",outline:"none"}}
              value={sid} onChange={e=>setSid(e.target.value)} maxLength={20}/>
            <button onClick={()=>setSid(genSid())} style={{background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.1)",borderRadius:9,padding:"0 .85rem",fontSize:".72rem",color:"#8892B0",cursor:"pointer",fontFamily:"'Instrument Sans',sans-serif",whiteSpace:"nowrap"}}>New</button>
          </div>
        </div>

        <button disabled={!name.trim()} onClick={doJoin}
          style={{width:"100%",marginTop:".65rem",background:"linear-gradient(135deg,#638CFF,#3A5FD9)",color:"#fff",border:"none",borderRadius:10,padding:".8rem",fontSize:".92rem",fontWeight:600,cursor:name.trim()?"pointer":"not-allowed",fontFamily:"'Instrument Sans',sans-serif",boxShadow:"0 8px 28px rgba(99,140,255,.35)",opacity:name.trim()?1:.45,transition:"transform .2s,box-shadow .2s"}}
          onMouseEnter={e=>name.trim()&&(e.currentTarget.style.transform="translateY(-2px)",e.currentTarget.style.boxShadow="0 14px 36px rgba(99,140,255,.5)")}
          onMouseLeave={e=>(e.currentTarget.style.transform="",e.currentTarget.style.boxShadow="0 8px 28px rgba(99,140,255,.35)")}>
          Join Coding Session →
        </button>

        <div style={{marginTop:"1.1rem",textAlign:"center",fontSize:".7rem",color:"#4A5270"}}>
          Your browser · <span style={{color:"#8AABFF"}}>No server needed · Simulated WebSocket</span>
        </div>

        {joining&&(
          <div style={{position:"absolute",inset:0,borderRadius:20,background:"rgba(6,8,16,.93)",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:".75rem",zIndex:2}}>
            <div className="anim-spin" style={{width:34,height:34,borderRadius:"50%",border:"2px solid rgba(99,140,255,.2)",borderTopColor:"#638CFF"}}/>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:".78rem",color:"#8AABFF"}}>{stepTxt}</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   EDITOR SHELL
═══════════════════════════════════════════════════════════════ */
function EditorShell({me, sid, onBack}) {
  const taRef=useRef(null), hlRef=useRef(null), ovRef=useRef(null), lnRef=useRef(null);
  const [code,setCode]       = useState(STARTER_CODE);
  const [cursor,setCursor]   = useState({line:1,col:1});
  const [bots,setBots]       = useState(()=>BOT_DEFS.map(bd=>{const c=PALETTE[bd.colorIdx];return{name:bd.name,color:c.hex,bg:c.bg,inits:initials(bd.name),pos:Math.floor(Math.random()*300)+30,isTyping:false};}));
  const [crdtLog,setCrdtLog] = useState([]);
  const [wsLog,setWsLog]     = useState([]);
  const [actLog,setActLog]   = useState([]);
  const [opCount,setOpCount] = useState(0);
  const [rpTab,setRpTab]     = useState(0);
  const opRef = useRef(0);

  const pushWS  = useCallback((dir,msg)=>setWsLog(p=>[{dir,msg,time:nowTime()},...p].slice(0,40)),[]);
  const pushAct = useCallback((user,msg)=>setActLog(p=>[{user,msg},...p].slice(0,12)),[]);
  const emitOp  = useCallback((user,type,pos,data)=>{
    opRef.current+=1; setOpCount(opRef.current);
    const snip=type==="insert"?`ins(${JSON.stringify((data||"").replace(/\n/,"↵").slice(0,18))}, pos:${pos})`:type==="delete"?`del(pos:${pos})`:`retain(pos:${pos})`;
    setCrdtLog(p=>[{type,snip,user,time:nowTime()},...p].slice(0,25));
  },[]);

  useEffect(()=>{
    pushWS("s",`⬡ WebSocket connected · session: ${sid}`);
    pushWS("o",`{type:"join",name:"${me.name}",session:"${sid}"}`);
    pushWS("i",`{type:"ack",users:${1+BOT_DEFS.length},version:0}`);
    BOT_DEFS.forEach(b=>pushWS("i",`{type:"presence",name:"${b.name}"}`));
    pushAct(me,"joined the session");
    bots.forEach(b=>pushAct(b,"already editing"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  useEffect(()=>{
    const iv=setInterval(()=>{
      setBots(prev=>prev.map(bot=>{
        if(Math.random()>.5)return bot;
        const nb={...bot,isTyping:true};
        const len=taRef.current?.value.length||0;
        nb.pos=Math.min(Math.max(bot.pos+Math.floor(Math.random()*40)-12,5),Math.max(len-5,5));
        if(Math.random()>.35){
          const snip=BOT_SNIPPETS[Math.floor(Math.random()*BOT_SNIPPETS.length)];
          emitOp(nb,"insert",nb.pos,snip);
          pushWS("i",`{type:"op",op:"insert",from:"${nb.name}",pos:${nb.pos},v:${opRef.current}}`);
          pushAct(nb,`inserted at Ln ${posToLineCol(nb.pos,taRef.current?.value||"").line+1}`);
        }else{
          emitOp(nb,"retain",nb.pos,"");
          pushWS("i",`{type:"cursor",from:"${nb.name}",pos:${nb.pos}}`);
        }
        setTimeout(()=>setBots(p=>p.map(b=>b.name===nb.name?{...b,isTyping:false}:b)),1100);
        return nb;
      }));
    },1700);
    return ()=>clearInterval(iv);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const onScroll=()=>{const ta=taRef.current;if(!ta)return;if(hlRef.current){hlRef.current.scrollTop=ta.scrollTop;hlRef.current.scrollLeft=ta.scrollLeft;}if(ovRef.current){ovRef.current.scrollTop=ta.scrollTop;ovRef.current.scrollLeft=ta.scrollLeft;}if(lnRef.current)lnRef.current.scrollTop=ta.scrollTop;};
  const updateCursor=ta=>{const pos=ta.selectionStart;const before=ta.value.slice(0,pos).split("\n");const ln=before.length;const col=before[before.length-1].length+1;setCursor({line:ln,col});Object.assign(me,{line:ln,col});};
  const onInput=e=>{const ta=e.target;const pos=ta.selectionStart;const type=e.nativeEvent.inputType?.includes("delete")?"delete":"insert";const data=(e.nativeEvent.data||"").slice(0,20);setCode(ta.value);emitOp(me,type,pos,data);pushWS("o",`{type:"op",op:"${type}",pos:${pos},data:${JSON.stringify(data)},v:${opRef.current}}`);pushAct(me,type==="insert"?`typed "${data.replace(/\n/,"↵").slice(0,12)}"` :"deleted text");updateCursor(ta);};
  const onKU=e=>updateCursor(e.target);
  const lineCount=code.split("\n").length;

  const SB = ({children,c})=><span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:".6rem",color:c||"#4A5270",whiteSpace:"nowrap"}}>{children}</span>;

  return (
    <div className="page-in flex flex-col overflow-hidden" style={{height:"100vh",background:"#060810",color:"#E8ECFF"}}>
      {/* TOPBAR */}
      <div className="flex items-center gap-3 px-4 flex-shrink-0" style={{height:50,background:"rgba(11,14,26,.97)",borderBottom:"1px solid rgba(255,255,255,.07)"}}>
        <button onClick={onBack} style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",borderRadius:7,padding:"5px 12px",fontSize:".72rem",color:"#8892B0",cursor:"pointer",fontFamily:"'Instrument Sans',sans-serif",display:"flex",alignItems:"center",gap:5,transition:"all .15s"}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(99,140,255,.4)";e.currentTarget.style.color="#8AABFF";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,.08)";e.currentTarget.style.color="#8892B0";}}>
          ← Home
        </button>
        <div style={{fontFamily:"'Clash Display',sans-serif",fontWeight:700,fontSize:".9rem",color:"#fff",display:"flex",alignItems:"center",gap:7,whiteSpace:"nowrap"}}>
          <div style={{width:22,height:22,borderRadius:6,background:"linear-gradient(135deg,#638CFF,#00D4AA)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11}}>⚡</div>CKC-OS
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6,padding:"4px 11px",borderRadius:6,background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.07)",fontFamily:"'JetBrains Mono',monospace",fontSize:".72rem",color:"#8892B0"}}>
          <LiveDot/> engine.ts
        </div>
        <div style={{flex:1}}/>
        <div style={{display:"flex",alignItems:"center",gap:5,padding:"4px 10px",borderRadius:100,background:"rgba(0,212,170,.08)",border:"1px solid rgba(0,212,170,.2)",fontSize:".68rem",color:"#00D4AA",whiteSpace:"nowrap"}}>
          <LiveDot color="#00D4AA"/> Live · <span style={{fontFamily:"'JetBrains Mono',monospace"}}>{sid}</span>
        </div>
        <div style={{display:"flex",alignItems:"center",marginLeft:4}}>
          {[me,...bots].map((u,i)=><Avatar key={i} user={u} isMe={u===me}/>)}
        </div>
        <div style={{padding:"4px 13px",borderRadius:7,background:me.color,fontSize:".73rem",fontWeight:700,color:"#fff",whiteSpace:"nowrap",fontFamily:"'Instrument Sans',sans-serif"}}>
          ⚡ {me.name}
        </div>
      </div>

      {/* MAIN */}
      <div style={{display:"flex",flex:1,minHeight:0}}>
        {/* SIDEBAR */}
        <div style={{width:205,background:"#0B0E1A",borderRight:"1px solid rgba(255,255,255,.07)",display:"flex",flexDirection:"column",flexShrink:0,overflow:"hidden"}}>
          <div style={{padding:".7rem .85rem",borderBottom:"1px solid rgba(255,255,255,.07)"}}>
            <div style={{fontSize:".58rem",letterSpacing:".12em",textTransform:"uppercase",color:"#4A5270",fontWeight:600,marginBottom:".6rem"}}>Explorer</div>
            {[["📄","engine.ts",true],["📄","graph.ts",false],["📄","behavior.ts",false],["📁","utils/",false]].map(([ic,lb,act])=>(
              <div key={lb} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 6px",borderRadius:6,cursor:"pointer",fontSize:".72rem",fontFamily:"'JetBrains Mono',monospace",background:act?"rgba(99,140,255,.12)":"transparent",color:act?"#8AABFF":"#8892B0"}}>{ic} {lb}</div>
            ))}
          </div>
          <div style={{padding:".7rem .85rem",borderBottom:"1px solid rgba(255,255,255,.07)"}}>
            <div style={{fontSize:".58rem",letterSpacing:".12em",textTransform:"uppercase",color:"#4A5270",fontWeight:600,marginBottom:".6rem"}}>Collaborators</div>
            {[me,...bots].map((u,i)=>{
              const isMe=u===me; const typing=!isMe&&u.isTyping;
              return <div key={i} style={{display:"flex",alignItems:"center",gap:".5rem",padding:".28rem 0"}}>
                <div style={{width:20,height:20,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:".57rem",fontWeight:700,background:u.bg,color:u.color,flexShrink:0,fontFamily:"'JetBrains Mono',monospace"}}>{u.inits}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:".72rem",color:"#E8ECFF",fontWeight:500,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{u.name}{isMe&&<span style={{fontSize:".58rem",color:"#4A5270",marginLeft:4}}>(you)</span>}</div>
                  <div style={{fontSize:".62rem",color:u.color+"99",display:"flex",alignItems:"center",gap:3,marginTop:1}}>
                    {typing?<><TypingDots color={u.color}/> typing</>:isMe?`Ln ${cursor.line}, Col ${cursor.col}`:"active"}
                  </div>
                </div>
              </div>;
            })}
          </div>
          <div style={{flex:1,overflowY:"auto",padding:".7rem .85rem"}}>
            <div style={{fontSize:".58rem",letterSpacing:".12em",textTransform:"uppercase",color:"#4A5270",fontWeight:600,marginBottom:".6rem"}}>Activity</div>
            {actLog.map((e,i)=>(
              <div key={i} style={{display:"flex",gap:".4rem",marginBottom:".5rem",alignItems:"flex-start"}}>
                <div style={{width:4,height:4,borderRadius:"50%",marginTop:".35rem",flexShrink:0,background:e.user.color}}/>
                <div style={{fontSize:".66rem",color:"#4A5270",lineHeight:1.5}}><b style={{color:"#8892B0"}}>{e.user.name}</b> {e.msg}</div>
              </div>
            ))}
          </div>
        </div>

        {/* EDITOR */}
        <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0}}>
          <div style={{height:35,background:"#0F1223",borderBottom:"1px solid rgba(255,255,255,.07)",display:"flex",alignItems:"center",padding:"0 .5rem",gap:".15rem",flexShrink:0}}>
            {[["⚡","engine.ts",true],["🕸️","graph.ts",false],["🧠","behavior.ts",false]].map(([ic,lb,act])=>(
              <div key={lb} style={{display:"flex",alignItems:"center",gap:5,padding:"0 11px",height:"100%",fontFamily:"'JetBrains Mono',monospace",fontSize:".68rem",cursor:"pointer",borderBottom:`2px solid ${act?"#638CFF":"transparent"}`,color:act?"#8AABFF":"#4A5270",background:act?"rgba(99,140,255,.06)":"transparent"}}>{ic} {lb}</div>
            ))}
          </div>
          <div style={{flex:1,display:"flex",minHeight:0,position:"relative",overflow:"hidden"}}>
            <div className="ln-col" ref={lnRef}>{Array.from({length:lineCount},(_,i)=><div key={i}>{i+1}</div>)}</div>
            <div ref={hlRef} className="hl-layer" dangerouslySetInnerHTML={{__html:syntaxHighlight(code)}}/>
            <textarea ref={taRef} className="code-ta" value={code} onChange={onInput} onKeyUp={onKU} onClick={onKU} onScroll={onScroll} spellCheck={false} autoComplete="off" autoCorrect="off" autoCapitalize="none"/>
            <div ref={ovRef} className="cursor-overlay">
              {bots.map(bot=>{
                const sp=Math.min(bot.pos,code.length);
                const {line,col}=posToLineCol(sp,code);
                const top=line*LINE_H, left=col*CH_W;
                return <div key={bot.name}>
                  {bot.isTyping&&<div style={{position:"absolute",top,left,width:(Math.floor(Math.random()*10)+4)*CH_W,height:LINE_H,background:bot.color,opacity:.15}}/>}
                  <div style={{position:"absolute",top,left,width:2,height:LINE_H,background:bot.color,borderRadius:1,boxShadow:`0 0 5px ${bot.color}88`}}/>
                  <div style={{position:"absolute",top:top-17,left,fontSize:".58rem",fontWeight:700,padding:"2px 5px",borderRadius:4,background:bot.color,color:"#fff",whiteSpace:"nowrap",fontFamily:"'Instrument Sans',sans-serif"}}>{bot.name}</div>
                </div>;
              })}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{width:238,background:"#0B0E1A",borderLeft:"1px solid rgba(255,255,255,.07)",display:"flex",flexDirection:"column",flexShrink:0}}>
          <div style={{display:"flex",borderBottom:"1px solid rgba(255,255,255,.07)"}}>
            {["CRDT Ops","WS Log"].map((lb,i)=>(
              <button key={i} onClick={()=>setRpTab(i)} style={{flex:1,padding:".48rem",fontSize:".66rem",fontWeight:600,cursor:"pointer",color:rpTab===i?"#8AABFF":"#4A5270",borderBottom:`2px solid ${rpTab===i?"#638CFF":"transparent"}`,background:"none",border:"none",borderBottom:`2px solid ${rpTab===i?"#638CFF":"transparent"}`,fontFamily:"'Instrument Sans',sans-serif",transition:"all .15s"}}>{lb}</button>
            ))}
          </div>
          <div style={{flex:1,overflowY:"auto",padding:".7rem",display:"flex",flexDirection:"column",gap:".55rem"}}>
            {rpTab===0?crdtLog.map((e,i)=><OpCard key={i} entry={e}/>):wsLog.map((e,i)=><WsLine key={i} entry={e}/>)}
          </div>
        </div>
      </div>

      {/* STATUS BAR */}
      <div style={{height:24,background:"#040608",borderTop:"1px solid rgba(255,255,255,.04)",display:"flex",alignItems:"center",padding:"0 .85rem",gap:"1.1rem",flexShrink:0}}>
        <SB c="#8AABFF">⬡ TypeScript</SB><SB>UTF-8</SB><SB>Spaces: 2</SB>
        <SB c="#00D4AA">● {1+bots.length} users</SB>
        <SB>Ln {cursor.line}, Col {cursor.col}</SB>
        <div style={{flex:1}}/>
        <SB c="#FFB547">↕ {opCount} ops</SB>
        <SB c="#00D4AA">⬡ WebSocket Connected</SB>
        <SB>CKC-OS v2.4</SB>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ROOT — ROUTER
═══════════════════════════════════════════════════════════════ */
export default function App() {
  // page: "home" | "login" | "editor"
  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);
  const [sid,  setSid]  = useState(null);

  const goEditor  = ()  => setPage("login");
  const goHome    = ()  => setPage("home");
  const handleJoin = (me, sessionId) => { setUser(me); setSid(sessionId); setPage("editor"); };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      {page==="home"   && <HomePage    onLaunchEditor={goEditor} />}
      {page==="login"  && <LoginScreen onJoin={handleJoin} onBack={goHome} />}
      {page==="editor" && user && <EditorShell me={user} sid={sid} onBack={goHome} />}
    </>
  );
}