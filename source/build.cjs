// Builds the AWKRD GAMING draft site (draft 3): logo = option 1 with a straight K, three round icon options.
const fs = require('fs');
const opentype = require('opentype.js');
const { chromium } = require('playwright');

const OUT = '/home/claude/awkrd-site';
const NM = __dirname + '/node_modules/@fontsource';
const load = (p, f) => { const b = fs.readFileSync(NM + '/' + p + '/files/' + f); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const F = {
  anton: load('anton', 'anton-latin-400-normal.woff'),
  inter: load('inter', 'inter-latin-900-normal.woff'),
};

const DISCORD = 'https://discord.gg/qbQ8GRJsK9';
const APPSTORE = 'https://apps.apple.com/app/id6844177331';
const JOURNAL = 'https://phasmo-journal.vercel.app/';
const SUPPORT = 'https://phasmo-journal.vercel.app/support';
const PRIVACY = 'https://phasmo-journal.vercel.app/privacy';
const EMAIL = 'casey@awkrdgaming.com';
const r1 = n => (Math.round(n * 10) / 10).toString();

// ---------- text to outlines ----------
function layout(font, text, size, track) {
  track = track || 0; const s = size / font.unitsPerEm, gs = font.stringToGlyphs(text); let x = 0; const out = [];
  gs.forEach((g, i) => { out.push({ g, x }); x += g.advanceWidth * s; if (i < gs.length - 1) x += font.getKerningValue(g, gs[i + 1]) * s + track; });
  return { out, width: x };
}
function uni(a, b) { if (!isFinite(b.x1)) return a; return { x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1), x2: Math.max(a.x2, b.x2), y2: Math.max(a.y2, b.y2) }; }
function tpath(font, text, size, x, y, o) {
  x = x || 0; y = y || 0; o = o || {}; const L = layout(font, text, size, o.track);
  const ox = o.anchor === 'middle' ? x - L.width / 2 : o.anchor === 'end' ? x - L.width : x;
  let d = '', bb = { x1: 1e9, y1: 1e9, x2: -1e9, y2: -1e9 };
  for (const it of L.out) { const p = it.g.getPath(ox + it.x, y, size); d += p.toPathData(1); bb = uni(bb, p.getBoundingBox()); }
  return { d, bb, width: L.width };
}
function tcenter(font, text, size, cx, cy, o) { const t = tpath(font, text, size, 0, 0, o); return tpath(font, text, size, cx - (t.bb.x1 + t.bb.x2) / 2, cy - (t.bb.y1 + t.bb.y2) / 2, o); }
const P = (t, fill, extra) => '<path d="' + t.d + '" fill="' + fill + '"' + (extra || '') + '/>';
const justify = (font, text, size, W) => { const n = tpath(font, text, size); return (W - (n.bb.x2 - n.bb.x1)) / (text.length - 1); };

// ---------- logo + icons ----------
function logo() { // option 1, straight K: Anton block letters, purple offset shadow, GAMING spread to the same width
  const a = tpath(F.anton, 'AWKRD', 130, 0, 0, { track: 5 }); const x0 = a.bb.x1, W = a.bb.x2 - x0;
  const tr = justify(F.inter, 'GAMING', 40, W); const t0 = tpath(F.inter, 'GAMING', 40, 0, 0, { track: tr });
  const gm = tpath(F.inter, 'GAMING', 40, x0 - t0.bb.x1, 52, { track: tr });
  return `${P(a, '#8B2FD6', ' transform="translate(7 7)"')}${P(a, '#39FF14')}${P(gm, '#F2EEF8')}`;
}
function iconBadge() { // full name in a ring
  const a = tcenter(F.anton, 'AWKRD', 27, 49.2, 44.5); const W = a.bb.x2 - a.bb.x1;
  const tr = justify(F.inter, 'GAMING', 9, W); const g0 = tpath(F.inter, 'GAMING', 9, 0, 0, { track: tr });
  const g = tpath(F.inter, 'GAMING', 9, a.bb.x1 - g0.bb.x1, 66, { track: tr });
  return `<circle cx="50" cy="50" r="49" fill="#050505"/><circle cx="50" cy="50" r="45" fill="none" stroke="#39FF14" stroke-width="2.5"/>${P(a, '#8B2FD6', ' transform="translate(1.6 1.6)"')}${P(a, '#39FF14')}${P(g, '#F2EEF8')}`;
}
function iconA() { // bold A on purple
  const a = tcenter(F.anton, 'A', 62, 48.3, 48.3);
  return `<circle cx="50" cy="50" r="49" fill="#8B2FD6"/>${P(a, '#1B0B30', ' transform="translate(3.4 3.4)"')}${P(a, '#39FF14')}`;
}
function iconAG() { // initials on black
  const s = 54, a = tpath(F.anton, 'A', s), g = tpath(F.anton, 'G', s);
  const wA = a.bb.x2 - a.bb.x1, wG = g.bb.x2 - g.bb.x1, cap = -a.bb.y1, gap = 3;
  const x0 = 48.5 - (wA + gap + wG) / 2, base = 48.5 + cap / 2;
  const A = tpath(F.anton, 'A', s, x0 - a.bb.x1, base), G = tpath(F.anton, 'G', s, x0 + wA + gap - g.bb.x1, base);
  return `<circle cx="50" cy="50" r="49" fill="#050505"/><circle cx="50" cy="50" r="45" fill="none" stroke="#8B2FD6" stroke-width="2.5"/>${P(A, '#8B2FD6', ' transform="translate(3 3)"')}${P(G, '#8B2FD6', ' transform="translate(3 3)"')}${P(A, '#39FF14')}${P(G, '#F2EEF8')}`;
}

async function measure(id, g) {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent(`<svg xmlns="http://www.w3.org/2000/svg" width="3000" height="3000"><g id="${id}">${g}</g></svg>`);
  const bb = await p.evaluate(i => { const r = document.getElementById(i).getBBox(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, id);
  await b.close(); return bb;
}

(async () => {
  const lg = logo(); const m = await measure('L', lg); const pad = 10;
  const LOGO = { vb: `${r1(m.x - pad)} ${r1(m.y - pad)} ${r1(m.w + 2 * pad)} ${r1(m.h + 2 * pad)}`, w: m.w + 2 * pad, h: m.h + 2 * pad };
  const ICONS = {
    1: ['Badge', 'The full name inside a ring. It matches the logo best.', iconBadge()],
    2: ['A mark', 'A bold green A on purple. The cleanest of the three at tiny sizes.', iconA()],
    3: ['AG mark', 'AWKRD GAMING initials on black with a purple ring.', iconAG()],
  };
  const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="L1" viewBox="${LOGO.vb}">${lg}</symbol>${[1, 2, 3].map(n => `<symbol id="I${n}" viewBox="0 0 100 100">${ICONS[n][2]}</symbol>`).join('')}</svg>`;
  const theLogo = cls => `<svg class="${cls || ''}" viewBox="0 0 ${r1(LOGO.w)} ${r1(LOGO.h)}" role="img" aria-label="AWKRD GAMING"><use href="#L1"/></svg>`;
  const icon = (n, cls) => `<svg class="${cls || ''}" viewBox="0 0 100 100" aria-hidden="true"><use href="#I${n}"/></svg>`;

  // ---------- illustrations (ids get a suffix so a page can use the same art twice) ----------
  const artPhasmo = s => `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="pa${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050812"/><stop offset="1" stop-color="#1D2F55"/></linearGradient><radialGradient id="pgl${s}"><stop offset="0" stop-color="#39FF14" stop-opacity=".6"/><stop offset="1" stop-color="#39FF14" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="220" fill="url(#pa${s})"/><g fill="#fff" opacity=".8"><circle cx="40" cy="30" r="1.2"/><circle cx="96" cy="52" r="1"/><circle cx="150" cy="22" r="1.4"/><circle cx="220" cy="40" r="1"/><circle cx="262" cy="18" r="1.2"/><circle cx="372" cy="96" r="1"/><circle cx="20" cy="88" r="1"/></g>
<circle cx="322" cy="68" r="26" fill="#E9F1FF" opacity=".15"/><circle cx="322" cy="68" r="16" fill="#EEF4FF"/><path d="M0 170Q100 140 200 158T400 150V220H0Z" fill="#0B1324"/>
<g transform="translate(140 66)"><path d="M0 114V52L62 10L124 52V114Z" fill="#0A0F1C"/><path d="M62 10L124 52L130 48L62 2L-6 48L0 52Z" fill="#1C2A47"/><rect x="78" y="62" width="26" height="30" fill="#39FF14"/><circle cx="91" cy="77" r="38" fill="url(#pgl${s})"/><path d="M84 92v-16q7-11 14 0v16l-3.5-3-3.5 3-3.5-3Z" fill="#0A0F1C" opacity=".9"/><rect x="20" y="62" width="26" height="30" fill="#141D33"/><rect x="50" y="84" width="24" height="30" fill="#05080F"/></g>
<path d="M0 198Q200 180 400 194V220H0Z" fill="#05080F"/></svg>`;
  let gseed = 5; const grn = () => (gseed = gseed * 16807 % 2147483647) / 2147483647;
  let sky = ''; for (let x = 0; x < 400;) { const w = 14 + Math.round(grn() * 22), h = 18 + Math.round(grn() * 56); sky += `<rect x="${x}" y="${190 - h}" width="${w - 2}" height="${h}"/>`; x += w; }
  const palm = (x, y, h, lean) => `<path d="M${x} ${y}q${lean} ${-h / 2} ${lean * 1.6} ${-h}" stroke="#12071F" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="translate(${x + lean * 1.6} ${y - h})" stroke="#12071F" stroke-width="6" fill="none" stroke-linecap="round"><path d="M0 0q-20-10-40 6"/><path d="M0 0q-14-20-34-18"/><path d="M0 0q4-24 22-28"/><path d="M0 0q22-12 40 2"/><path d="M0 0q20 0 32 18"/><path d="M0 0q-20 2-30 20"/></g>`;
  const artGta = s => `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gs${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B0F4C"/><stop offset=".6" stop-color="#D63A7F"/><stop offset="1" stop-color="#FF9D4D"/></linearGradient><clipPath id="gsun${s}"><circle cx="200" cy="150" r="66"/></clipPath></defs>
<rect width="400" height="220" fill="url(#gs${s})"/><g clip-path="url(#gsun${s})"><rect x="120" y="80" width="160" height="140" fill="#FFD23F"/><g fill="#E24A7E"><rect x="120" y="140" width="160" height="4"/><rect x="120" y="152" width="160" height="6"/><rect x="120" y="166" width="160" height="8"/><rect x="120" y="182" width="160" height="10"/></g></g>
<g fill="#1A0B2E">${sky}</g>${palm(64, 222, 104, 10)}${palm(342, 222, 88, -8)}<rect y="190" width="400" height="30" fill="#1A0B2E"/><g stroke="#FF9D4D" stroke-width="2" opacity=".6"><path d="M150 200h100M170 208h60M185 215h30"/></g></svg>`;
  const artSiege = s => `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sg${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3342"/><stop offset="1" stop-color="#11161F"/></linearGradient><pattern id="brick${s}" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 0H40M0 10H40M0 20H40M20 0V10M0 10V20M40 10V20" stroke="#1B222D" stroke-width="2"/></pattern></defs>
<rect width="400" height="220" fill="url(#sg${s})"/><rect width="400" height="220" fill="url(#brick${s})" opacity=".6"/><rect x="140" y="34" width="120" height="186" fill="#07090D"/>
<g fill="#8A5A2B" stroke="#5A3A1B" stroke-width="3"><rect x="124" y="70" width="152" height="18" rx="3" transform="rotate(-8 200 79)"/><rect x="124" y="120" width="152" height="18" rx="3" transform="rotate(6 200 129)"/><rect x="124" y="166" width="152" height="18" rx="3" transform="rotate(-4 200 175)"/></g>
<g stroke="#FF5A4F" stroke-width="4" fill="none"><circle cx="262" cy="74" r="26"/><path d="M262 40v20M262 88v20M228 74h20M276 74h20"/></g><circle cx="262" cy="74" r="4" fill="#FF5A4F"/></svg>`;

  const NIGHT = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03050B"/><stop offset=".62" stop-color="#0F1B36"/><stop offset="1" stop-color="#24375F"/></linearGradient>
<radialGradient id="nmoon"><stop offset=".55" stop-color="#E9F1FF"/><stop offset="1" stop-color="#E9F1FF" stop-opacity="0"/></radialGradient>
<linearGradient id="ncone" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></linearGradient>
<radialGradient id="nglow"><stop offset="0" stop-color="#39FF14" stop-opacity=".55"/><stop offset="1" stop-color="#39FF14" stop-opacity="0"/></radialGradient>
<linearGradient id="nshade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#03050B" stop-opacity=".9"/><stop offset=".45" stop-color="#03050B" stop-opacity=".4"/><stop offset=".7" stop-color="#03050B" stop-opacity="0"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#nsky)"/><g data-stars="1600x560" fill="#fff"></g>
<circle cx="1290" cy="170" r="100" fill="url(#nmoon)"/><circle cx="1290" cy="170" r="64" fill="#EEF4FF"/><circle cx="1312" cy="156" r="10" fill="#CFDCF2"/><circle cx="1272" cy="192" r="7" fill="#CFDCF2"/>
<path d="M0 640Q300 560 620 610T1200 590T1600 600V900H0Z" fill="#0D1628"/>
<g fill="#09101E"><path d="M1470 640l40-240 40 240Z M1530 640l30-170 30 170Z M40 660l34-200 34 200Z M100 660l26-140 26 140Z"/></g>
<g transform="translate(850 330)"><path d="M0 330V140L170 20L340 140V330Z" fill="#0A0F1C"/><path d="M170 20L340 140L352 132L170 0L-12 132L0 140Z" fill="#1C2A47"/><rect x="250" y="40" width="34" height="80" fill="#0A0F1C"/>
<path d="M340 330V190L470 110L560 190V330Z" fill="#080C17"/><path d="M470 110L560 190L570 182L470 96L330 182L340 190Z" fill="#17223B"/>
<rect x="130" y="250" width="80" height="80" fill="#05080F"/><circle cx="196" cy="292" r="4" fill="#39FF14" opacity=".7"/><rect x="40" y="180" width="64" height="76" fill="#141D33"/>
<rect x="236" y="180" width="64" height="76" fill="#39FF14" opacity=".92"/><circle cx="268" cy="218" r="80" fill="url(#nglow)"/><path d="M252 256v-46q16-26 32 0v46l-8-8-8 8-8-8Z" fill="#0A0F1C" opacity=".88"/><circle cx="262" cy="222" r="3" fill="#39FF14"/><circle cx="274" cy="222" r="3" fill="#39FF14"/>
<rect x="40" y="180" width="64" height="76" fill="none" stroke="#1C2A47" stroke-width="6"/><rect x="236" y="180" width="64" height="76" fill="none" stroke="#1C2A47" stroke-width="6"/><rect x="420" y="230" width="56" height="60" fill="#141D33" stroke="#17223B" stroke-width="6"/><path d="M-40 330H620" stroke="#0D1628" stroke-width="8"/></g>
<ellipse cx="1000" cy="672" rx="640" ry="34" fill="#CFE0FF" opacity=".06"/>
<g transform="translate(1462 560)"><polygon class="beam" points="14,106 -470,-70 -470,190" fill="url(#ncone)"/><path d="M40 200q-6-90 30-120q36 30 30 120Z" fill="#04060C"/><circle cx="70" cy="64" r="22" fill="#04060C"/><path d="M48 58q22-22 44 0" stroke="#39FF14" stroke-width="5" fill="none"/><rect x="10" y="100" width="40" height="12" rx="4" fill="#04060C"/></g>
<path d="M0 770Q400 730 800 760T1600 750V900H0Z" fill="#05080F"/><rect width="1600" height="900" fill="url(#nshade)"/></svg>`;

  const VHS = `<svg viewBox="0 0 360 240" role="img" aria-label="A stack of VHS tapes labeled Funny Moments">
<g transform="rotate(-4 180 68)"><rect x="40" y="40" width="280" height="56" rx="6" fill="#151515"/><rect x="80" y="52" width="200" height="32" rx="3" fill="#ECE3CF"/><text x="180" y="75" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="23" fill="#2A2117">Funny Moments 1</text></g>
<g transform="rotate(3 175 128)"><rect x="30" y="100" width="290" height="56" rx="6" fill="#1D1D1D"/><rect x="75" y="112" width="200" height="32" rx="3" fill="#E3D7BD"/><text x="175" y="135" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="22" fill="#2A2117">Funny Moments 2</text></g>
<g transform="rotate(-2 182 188)"><rect x="44" y="160" width="276" height="56" rx="6" fill="#151515"/><rect x="82" y="172" width="200" height="32" rx="3" fill="#ECE3CF"/><text x="182" y="195" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="22" fill="#2A2117">Funny Moments 3</text></g></svg>`;

  const PHONE = `<div class="phone" role="img" aria-label="Phasmo Journal app screen: two evidence ticked, four ghosts left, and why others are crossed off"><div class="scr">
<div class="sbar"><span>9:41</span><span>Nightmare</span></div><div class="jhead"><b>Evidence</b><small>2 found, 1 may be hidden</small></div>
<div class="jlist"><div class="row on"><span class="box">✓</span>EMF Level 5</div><div class="row on"><span class="box">✓</span>Freezing Temperatures</div><div class="row"><span class="box"></span>Spirit Box</div><div class="row"><span class="box"></span>Ultraviolet</div><div class="row"><span class="box"></span>Ghost Orbs</div><div class="row"><span class="box"></span>Ghost Writing</div><div class="row"><span class="box"></span>D.O.T.S. Projector</div></div>
<div class="why"><b>Why they're out</b><p><s>Demon</s> never shows EMF 5</p><p><s>Spirit</s> never shows Freezing</p><p><s>Mare</s> shows neither</p></div>
<div class="timer"><span>Smudge timer</span><b>1:12</b><small>A hunt now means Demon</small></div>
<div class="ghosts"><small>4 ghosts left. Try D.O.T.S. next.</small><div class="gl"><span>Oni</span><span>Jinn</span><span>Shade</span><span>The Twins</span></div></div></div></div>`;

  const SIL = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="36" r="18" fill="#3B3152"/><path d="M18 92c2-20 16-32 32-32s30 12 32 32Z" fill="#3B3152"/></svg>`;
  const IC = {
    pad: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 22c4-6 12-7 18-3c6-4 14-3 18 3c5 8 8 19 5 26c-3 6-10 6-14 1l-5-6H28l-5 6c-4 5-11 5-14-1c-3-7 0-18 5-26Z" fill="#8B2FD6"/><path d="M20 31h8M24 27v8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="29" r="3" fill="#39FF14"/><circle cx="47" cy="35" r="3" fill="#FFD23F"/></svg>`,
    chat: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 12h40a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H30l-12 10V46h-6a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6Z" fill="#39FF14"/><circle cx="24" cy="29" r="3.5" fill="#050505"/><circle cx="32" cy="29" r="3.5" fill="#050505"/><circle cx="40" cy="29" r="3.5" fill="#050505"/></svg>`,
    cal: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="12" width="48" height="44" rx="8" fill="#FFD23F"/><rect x="8" y="12" width="48" height="13" rx="6" fill="#E8A33D"/><path d="M20 8v10M44 8v10" stroke="#050505" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="36" r="3.5" fill="#050505"/><circle cx="32" cy="36" r="3.5" fill="#050505"/><circle cx="42" cy="36" r="3.5" fill="#050505"/><circle cx="22" cy="46" r="3.5" fill="#050505"/><circle cx="32" cy="46" r="3.5" fill="#8B2FD6"/></svg>`,
    phone: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="6" width="28" height="52" rx="6" fill="#8B2FD6"/><rect x="22" y="13" width="20" height="34" rx="2" fill="#ECE3CF"/><path d="M26 22h12M26 28h12M26 34h8" stroke="#2A2117" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="52" r="2.5" fill="#39FF14"/></svg>`,
    laugh: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#FFD23F"/><path d="M19 27q4-5 8 0M37 27q4-5 8 0" stroke="#050505" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M18 36h28q-2 14-14 14t-14-14Z" fill="#050505"/></svg>`,
    life: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 16q22-10 44 0L32 58Z" fill="#FFD23F"/><path d="M10 16q22-10 44 0" stroke="#E8A33D" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="27" cy="26" r="4" fill="#D6453D"/><circle cx="38" cy="33" r="4" fill="#D6453D"/><circle cx="31" cy="43" r="3.5" fill="#D6453D"/></svg>`,
  };

  // ---------- shared bits ----------
  const phasmoCard = (wide, s) => `<article class="cc big${wide ? ' wide' : ''}"><div class="art">${artPhasmo(s)}</div><div class="body">
<div class="chips"><span class="chip hot">Open now</span><span class="chip age">18+</span><span class="chip">PC</span><span class="chip">Xbox</span><span class="chip">PlayStation</span></div>
<h3>Phasmophobia</h3><p>Co-op ghost hunting with a friendly 18+ crew. The Discord, hunt nights and our free app are all on the Phasmophobia page.</p>
<div class="btns"><a class="btn go" href="phasmophobia.html">Open the Phasmophobia page</a></div></div></article>`;
  const SOON = { gta: ['GTA 6', 'Our GTA 6 community and Discord are on the way.', artGta], siege: ['Rainbow Six Siege', 'Our Rainbow Six Siege community and Discord are on the way.', artSiege] };
  const soonCard = (k, v, s) => `<article class="cc soon${v || ''}"><span class="tape">Coming soon</span><div class="art">${SOON[k][2](s)}</div><div class="body"><h3>${SOON[k][0]}</h3><p>${SOON[k][1]}</p></div></article>`;
  const feats4 = `<div class="feat"><div><b>Knows the difficulty</b><span>Nightmare and Insanity aware. Never waits on hidden evidence.</span></div><div><b>Smudge timer</b><span>Reads the result for you: a hunt before 1:30 means Demon.</span></div><div><b>All 30 ghosts, sketched</b><span>Plain-English pages, tests and look-alikes.</span></div><div><b>Squad rooms</b><span>One live journal shared with your whole team.</span></div></div>`;

  const LAUNCH = `<div class="launch" role="group" aria-label="AWKRD communities at a glance">
<div class="lhead">${theLogo('lmark')}</div>
<p class="lcap">Communities</p>
<div class="lrow open"><span class="thumb">${artPhasmo('t')}</span><div class="lname"><b>Phasmophobia</b><span class="sts"><span class="st on">Open now</span><span class="st age">18+</span></span></div><a class="btn go sm" href="phasmophobia.html">Open</a></div>
<div class="lrow"><span class="thumb">${artGta('t')}</span><div class="lname"><b>GTA 6</b><span class="sts"><span class="st off">Coming soon</span></span></div></div>
<div class="lrow"><span class="thumb">${artSiege('t')}</span><div class="lname"><b>Rainbow Six Siege</b><span class="sts"><span class="st off">Coming soon</span></span></div></div></div>`;

  const NAV = [['index.html', 'Home'], ['index.html#who', 'About'], ['communities.html', 'Communities'], ['team.html', 'Team']];
  const footer = () => `<footer class="foot band"><div class="wrap"><div class="fgrid">
<div><a class="brand" href="index.html" aria-label="AWKRD GAMING home">${theLogo('logo')}</a><p class="lede" style="font-size:16px;max-width:36ch">A chill gaming community, growing one game at a time.</p></div>
<div><h4>Explore</h4><ul>${NAV.map(([h, x]) => `<li><a href="${h}">${x === 'Team' ? 'Meet the team' : x}</a></li>`).join('')}</ul></div>
<div><h4>Contact</h4><ul><li><a href="mailto:${EMAIL}">${EMAIL}</a></li></ul></div></div>
<p class="legal">© 2026 AWKRD GAMING. Unofficial fan communities. Phasmophobia is a trademark of Kinetic Games, and GTA 6 and Rainbow Six Siege are trademarks of their owners. AWKRD GAMING isn't affiliated with any of them.</p></div></footer>`;

  const JS = `{const r=document.documentElement;let ic='';try{ic=localStorage.getItem('awkrd-icon')||''}catch(e){}if(/^[123]$/.test(ic))r.dataset.icon=ic;
const sync=()=>document.querySelectorAll('button[data-icon]').forEach(b=>{const on=b.dataset.icon===r.dataset.icon;b.setAttribute('aria-pressed',String(on));b.textContent=on?'Picked':'Pick this one';});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-icon]');if(!b)return;r.dataset.icon=b.dataset.icon;try{localStorage.setItem('awkrd-icon',b.dataset.icon)}catch(e){}sync();});sync();
const mb=document.getElementById('menuBtn'),mp=document.getElementById('menu');if(mb&&mp)mb.addEventListener('click',()=>{const o=mp.hidden;mp.hidden=!o;mb.setAttribute('aria-expanded',String(o));});
document.querySelectorAll('[data-stars]').forEach(g=>{const d=g.dataset.stars.split('x').map(Number);let s=11;const rn=()=>(s=s*16807%2147483647)/2147483647;let o='';for(let i=0;i<110;i++)o+='<circle cx="'+(rn()*d[0]).toFixed(0)+'" cy="'+(rn()*d[1]).toFixed(0)+'" r="'+(rn()*1.6+.4).toFixed(1)+'" opacity="'+(rn()*.6+.3).toFixed(2)+'"/>';g.innerHTML=o;});
if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelectorAll('video[autoplay]').forEach(v=>{v.removeAttribute('autoplay');v.pause();});}`;

  const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Caveat:wght@700&family=Inter:wght@400;600;700;800;900&family=Special+Elite&family=Creepster&display=swap" rel="stylesheet">';
  const BASE = fs.readFileSync(__dirname + '/site.css', 'utf8');

  const DESC = {
    'index.html': 'AWKRD GAMING is a chill gaming community growing one game at a time. Join our Phasmophobia community, with GTA 6 and Rainbow Six Siege coming soon.',
    'communities.html': 'Every game gets its own Discord at AWKRD GAMING. Phasmophobia is open now, and GTA 6 and Rainbow Six Siege are coming soon.',
    'phasmophobia.html': 'The AWKRD Phasmophobia community: an 18+ Discord for PC, Xbox and PlayStation players, hunt nights, and Phasmo Journal, our free ghost evidence app.',
    'team.html': 'Meet the team behind AWKRD GAMING: Casey, Founder, and Angelina, Community &amp; Creative Lead.',
    '404.html': 'This page could not be found.',
  };
  const SITE = 'https://awkrdgaming.com';
  const DIST = OUT + '/dist';
  fs.rmSync(DIST, { recursive: true, force: true }); fs.mkdirSync(DIST, { recursive: true });
  const rootLinks = h => h.replace(/href="index\.html#([\w-]+)"/g, 'href="/#$1"').replace(/href="index\.html"/g, 'href="/"').replace(/href="([a-z0-9-]+)\.html(#[\w-]+)?"/g, 'href="/$1$2"');
  function writePage(prod, { file, title, search, active, body, cta, prodOnly }) {
    if (prod && file === 'logos.html') return;
    if (!prod && prodOnly) return;
    const isIndex = file === 'index.html';
    const nav = NAV.map(([h, x]) => `<a href="${h}"${active === h ? ' aria-current="page"' : ''}>${x}</a>`).join('');
    const ctaBtn = cta || '<a class="btn go" href="communities.html">Find your community</a>';
    const draftBar = prod ? '' : '<div class="draft" role="region" aria-label="Draft notes"><span>Draft, matches the live site</span><a href="logos.html">See the logo and icon options</a></div>\n';
    const url = SITE + '/' + (isIndex ? '' : file.replace('.html', ''));
    const meta = prod
      ? `<meta name="description" content="${DESC[file]}">\n<link rel="canonical" href="${url}">\n<meta property="og:type" content="website"><meta property="og:site_name" content="AWKRD GAMING"><meta property="og:title" content="${title}"><meta property="og:description" content="${DESC[file]}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#050505">`
      : `<meta name="claude:search" content="${search}">${isIndex ? '\n<meta name="claude:viewport-fit-sides" content="cover">' : ''}`;
    const head = `<title>${title}</title>\n${meta}\n${FONTS}\n<style>${BASE}</style>`;
    const markup = `${SPRITE}
<a class="skip" href="#main">Skip to content</a>
${draftBar}<header class="top"><div class="bar"><a class="brand" href="index.html" aria-label="AWKRD GAMING home">${theLogo('logo')}</a><nav class="nav" aria-label="Main">${nav}</nav>${ctaBtn}<button class="menubtn" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div><nav class="menu" id="menu" aria-label="Menu" hidden>${nav}${ctaBtn}</nav></header>
<main id="main">${body}</main>
${footer()}
<script>${JS}</script>`;
    const full = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n${head}</head><body>${markup}</body></html>`;
    if (prod) fs.writeFileSync(DIST + '/' + file, rootLinks(full));
    else fs.writeFileSync(OUT + '/' + file, isIndex ? head + '\n' + markup : full);
  }
  const PAGES = []; const page = spec => PAGES.push(spec);

  // ---------- pages ----------
  page({ file: 'index.html', title: 'AWKRD GAMING', active: 'index.html', search: 'Draft website for AWKRD GAMING, a chill gaming community growing one game at a time. The home page has an introduction with a game-launcher style panel showing the logo and each community with its status, a purple Who we are section with an at-a-glance card, a What we do section with three cards, and a closing call to open the Phasmophobia page. Black, neon green and purple, like a game launcher or Discord community site.', body: `
<section class="band" style="padding-top:clamp(32px,5vw,72px)"><div class="wrap hero">
<div><h1>Gaming communities for everyday players</h1><p class="lede">Find your game, meet the crew and play with people who keep it fun. Phasmophobia is open now, with more games on the way.</p>
<div class="btns"><a class="btn go" href="communities.html">Find your community</a><a class="btn line" href="#who">Who we are</a></div></div>
${LAUNCH}</div></section>
<section class="band qband" id="who"><div class="wrap who"><div><h2>Who we are</h2>
<p>AWKRD GAMING is a chill gaming community that's just getting started and looking to grow. We're everyday gamers who like playing with good people and keeping things relaxed.</p>
<p>It started when Casey built Phasmo Journal, a free app for Phasmophobia players. The people around it became our first community, and we're building from there, one game at a time.</p>
<div class="btns"><a class="btn cream" href="team.html">Meet the team</a></div></div>
<aside class="glance"><h3>At a glance</h3><dl><div><dt>Communities</dt><dd>Phasmophobia is open. GTA 6 and Rainbow Six Siege are coming soon.</dd></div><div><dt>Team</dt><dd>Casey, Founder, and Angelina, Community &amp; Creative Lead</dd></div><div><dt>Where it started</dt><dd>Phasmo Journal, our free Phasmophobia app</dd></div></dl></aside></div></section>
<section class="band" id="what"><div class="wrap"><h2>What we do</h2><p class="lede">Everything we do is built around playing together.</p><div class="steps">
<div class="step">${IC.pad}<h3>Run game communities</h3><p>Every game we play gets its own Discord, so each community stays focused on its game.</p><a class="more" href="communities.html">See our communities →</a></div>
<div class="step">${IC.cal}<h3>Host game nights</h3><p>We play together on nights announced inside each community, and anyone in it can join.</p></div>
<div class="step">${IC.phone}<h3>Build free tools</h3><p>Phasmo Journal is our free Phasmophobia companion app. It lives on the Phasmophobia page.</p><a class="more" href="phasmophobia.html#journal">See the app →</a></div></div></div></section>
<section class="band tight"><div class="wrap"><div class="endcta"><div><h2>Start with Phasmophobia</h2><p class="lede">Our first community is open. Head to the Phasmophobia page for the Discord, hunt nights and our free app.</p>
<div class="btns"><a class="btn go" href="phasmophobia.html">Open the Phasmophobia page</a><a class="btn line" href="communities.html">See all communities</a></div></div><div class="endart">${artPhasmo('e')}</div></div></div></section>` });

  page({ file: 'communities.html', title: 'Communities | AWKRD GAMING', search: 'AWKRD GAMING communities page. Phasmophobia is open with its own 18+ Discord; GTA 6 and Rainbow Six Siege are marked coming soon. Explains that every game gets its own Discord server.', active: 'communities.html', body: `
<section class="band phead"><div class="wrap"><h1>Our communities</h1><p class="lede">Every game gets its own Discord, so each community stays focused on the game you came for. Pick yours.</p></div></section>
<section class="band tight"><div class="wrap">${phasmoCard(true, 'c')}<div class="cpair">${soonCard('gta', ' v', 'c')}${soonCard('siege', ' v', 'c')}</div></div></section>
<section class="band"><div class="wrap"><h2>How it works</h2><div class="steps">
<div class="step">${IC.pad}<h3>Pick your game</h3><p>Find the community for the game you actually play.</p></div>
<div class="step">${IC.chat}<h3>Join its Discord</h3><p>Each community has its own server, its own rules and its own people.</p></div>
<div class="step">${IC.cal}<h3>Show up and play</h3><p>Game nights are announced in each server. Join in whenever you can.</p></div></div></div></section>` });

  page({ file: 'phasmophobia.html', title: 'Phasmophobia | AWKRD GAMING', search: 'AWKRD Phasmophobia community page styled like its Discord banner: a dark brick haunted house front with an arched door, white horror lettering and red typewriter text. 18+ only, PC, Xbox and PlayStation. Buttons to join the Phasmo Discord and get the free Phasmo Journal app, hunt nights, clip sharing, Funny Moments videos coming soon, the app features and house rules.', cta: `<a class="btn go" href="${DISCORD}">Join Phasmo Discord</a>`, body: `<div class="phasmo">
<section class="ph-hero"><h1 class="sr">AWKRD GAMING Phasmophobia community</h1><div class="ph-banner"><video autoplay muted loop playsinline preload="auto" poster="media/ph-banner.jpg" aria-hidden="true"><source src="media/ph-banner.mp4" type="video/mp4"></video></div></section>
<section class="band brick ph-intro"><div class="wrap ph-split"><div>
<p class="tw">Phasmophobia community</p><p class="big">Co-op ghost hunts with a chill crew. Any difficulty, any skill level.</p>
<div class="chips"><span class="chip age">18+ only</span><span class="chip">PC</span><span class="chip">Xbox</span><span class="chip">PlayStation</span><span class="chip">Crossplay</span></div>
<div class="btns"><a class="btn go" href="${DISCORD}">Join the Phasmo Discord</a><a class="btn cream" href="#journal">Get Phasmo Journal</a></div></div>
<dl class="dossier"><div><dt class="tw">Where</dt><dd>Our Phasmophobia Discord</dd></div><div><dt class="tw">Who</dt><dd>Adults 18+ who play for fun</dd></div><div><dt class="tw">Platforms</dt><dd>PC, Xbox and PlayStation</dd></div><div><dt class="tw">Hunt nights</dt><dd>Announced in the Discord</dd></div></dl></div></section>
<section class="band"><div class="wrap"><h2>The community</h2><p class="lede">A chill group of adults who play Phasmophobia together. New hunters are always welcome.</p>
<div class="pgrid">
<div class="pcard"><h3>Hunt nights</h3><p>We play together on nights we announce in the Discord.</p><p class="tw sm">Turn on notifications</p><a class="btn ink" href="${DISCORD}">Join the Discord</a></div>
<div class="pcard"><h3>Share your clips</h3><p>Got a great moment? Post it in the #clips channel on the Discord.</p><p class="tw sm">Funny, scary or both</p><a class="btn ink" href="${DISCORD}">Post a clip</a></div>
<div class="pcard"><h3>New to the game?</h3><p>Everyone's welcome, whatever your skill level. Phasmo Journal can help you learn the basics.</p><p class="tw sm">All skill levels</p><a class="btn ink" href="#journal">See the app</a></div></div></div></section>
<section class="band brick"><div class="wrap vgrid"><div class="vhs">${VHS}<span class="stamp">Coming soon</span></div>
<div><h2>Funny Moments</h2><p class="lede">Highlights from our sessions, cut into episodes. New edits are coming soon.</p><div class="btns"><a class="btn line" href="${DISCORD}">Get updates in the Discord</a></div></div></div></section>
<section class="band ph-journal" id="journal"><div class="wrap"><div class="jband"><div>
<div class="chips"><span class="chip hot">Free</span><span class="chip">iPhone</span><span class="chip">iPad</span><span class="chip">Web</span></div>
<h2 style="margin-top:16px">Phasmo Journal</h2><p class="lede">Our free companion app for Phasmophobia. Tick the evidence you find and it crosses off every ghost it can't be, then shows you exactly why each one is out.</p>
<div class="btns"><a class="btn go" href="${APPSTORE}">Download on the App Store</a><a class="btn line" href="${JOURNAL}">Use it on the web</a></div>
<div class="alinks"><a href="${SUPPORT}">App support</a><a href="${PRIVACY}">Privacy</a></div></div>${PHONE}</div>
<div class="agrid">
<div class="acard"><b>Knows the difficulty</b><span>Professional, Nightmare, Insanity or no-evidence. It never waits on evidence that won't show up.</span></div>
<div class="acard"><b>Questions that cross ghosts off</b><span>Out of evidence? Answer what you saw, like whether it turned the breaker back on.</span></div>
<div class="acard"><b>Smudge timer and hunt counter</b><span>A hunt before 1:30 after a smudge means Demon. The timer reads it for you.</span></div>
<div class="acard"><b>All 30 ghosts, sketched</b><span>A hand-drawn field sketch and a plain-English page for every ghost.</span></div>
<div class="acard"><b>Gear, controls and cursed objects</b><span>Step-by-step for every tool, with the right buttons for PC, Xbox or PlayStation.</span></div>
<div class="acard"><b>Squad rooms</b><span>Share one live journal with your team. Jump in as a guest, no email needed.</span></div></div>
<p class="fine">Works offline. No ads. No tracking. Phasmo Journal is an unofficial fan-made app and isn't affiliated with Kinetic Games.</p></div></section>
<section class="band brick" id="rules"><div class="wrap rules"><div><h2>House rules</h2><p class="lede">Keep it simple.</p><span class="bigstamp">18+</span></div>
<ol class="rlist"><li>18+ only. No minors or children.<span>If you're under 18, this isn't the server for you.</span></li><li>Use common sense.<span>Treat people the way you would in real life.</span></li><li>Be respectful.<span>Everyone's here to have a good time.</span></li></ol></div></section>
<section class="band ph-cta"><div class="wrap ph-ctagrid"><div class="ph-door"><video autoplay muted loop playsinline preload="metadata" poster="media/ph-icon.jpg" aria-hidden="true"><source src="media/ph-icon.mp4" type="video/mp4"></video></div>
<div><h2>Ready to hunt?</h2><p class="tw">AWKRD GAMING</p><p class="lede">Join the Discord and grab the free app.</p><div class="btns"><a class="btn go" href="${DISCORD}">Join the Phasmo Discord</a><a class="btn cream" href="${APPSTORE}">Get Phasmo Journal</a></div></div></div></section></div>` });

  const SOC = [['TikTok', '@lilcaseytiktok', 'https://www.tiktok.com/@lilcaseytiktok'], ['YouTube', '@LiLCaseyGaming', 'https://www.youtube.com/@LiLCaseyGaming'], ['Twitch', 'lilcaseyttv', 'https://www.twitch.tv/lilcaseyttv'], ['Kick', 'lilcaseyttv', 'https://kick.com/lilcaseyttv'], ['Instagram', 'lilcaseygaming', 'https://www.instagram.com/lilcaseygaming'], ['Facebook', 'lilcaseygaming', 'https://www.facebook.com/lilcaseygaming']];
  page({ file: 'team.html', title: 'Meet the team | AWKRD GAMING', search: 'Meet the team page for AWKRD GAMING with profile cards for Casey, the founder, and Angelina, Community and Creative Lead, with photo placeholders, bios, games played and LiL Casey social links.', active: 'team.html', body: `
<section class="band phead"><div class="wrap"><h1>Meet the team</h1><p class="lede">The people behind AWKRD GAMING.</p></div></section>
<section class="band tight"><div class="wrap">
<article class="member"><div class="photo">${SIL}<span>Photo coming soon</span></div><div>
<div class="mname"><h2>Casey</h2></div><span class="role">Founder</span>
<p class="bio">Casey started AWKRD GAMING to build a laid-back community for people who love games. He spent 11 years in the car business, working his way up from detailing cars to sales management, and he also owned his own electronics store. Today he builds AI systems and websites, including Phasmo Journal, the free Phasmophobia app behind AWKRD's first community. When he isn't building, you'll find him playing GTA 6, Phasmophobia, Rainbow Six Siege or WWE.</p>
<div class="mfacts"><div class="mfact"><b>Playing</b><span>GTA 6, Phasmophobia, Rainbow Six Siege, WWE</span></div><div class="mfact"><b>Building</b><span>AI systems, websites and apps</span></div><div class="mfact"><b>Background</b><span>11 years in automotive, former electronics store owner</span></div></div>
<div class="socials">${SOC.map(([n, h, u]) => `<a class="soc" href="${u}">${n} <small>${h}</small></a>`).join('')}</div></div></article>
<article class="member small"><div class="photo">${SIL}<span>Photo coming soon</span></div><div>
<div class="mname"><h2>Angelina</h2></div><span class="role pu">Community &amp; Creative Lead</span>
<div class="tags"><span class="chip">Runs the community</span><span class="chip">Hunts and streams with Casey</span><span class="chip">Creative and content</span></div>
<p class="bio">Angelina keeps the AWKRD community running and helps shape everything we put out. By day she works in data and AI, and she brings years of hands-on video editing and content creation to the crew's clips and videos. Off the clock she's usually hunting ghosts in Phasmophobia, surviving Dead by Daylight or dropping into Fortnite. If it's a horror game, she's in.</p>
<div class="mfacts"><div class="mfact"><b>Playing</b><span>Phasmophobia, Dead by Daylight, Fortnite</span></div><div class="mfact"><b>Day job</b><span>Data and AI</span></div><div class="mfact"><b>Skills</b><span>Video editing and content creation</span></div></div></div></article></div></section>` });

  page({ file: 'logos.html', title: 'Logo and icon | AWKRD GAMING', search: 'Draft-only page for AWKRD GAMING branding: the chosen block-letter wordmark in neon green with a purple shadow, shown on black and purple, plus three round icon options (a name badge, an A mark and an AG mark) previewed in a Discord server list, as an app icon and in a browser tab.', body: `
<section class="band phead"><div class="wrap"><h1>Logo and icon</h1><p class="lede">The logo is option 1 from the last draft, now with a straight K. Below it are three icons for the round spots, like your Discord server picture and the app. Pick the one you like and I'll make the final files.</p></div></section>
<section class="band tight"><div class="wrap">
<div class="lmain"><div class="stage">${theLogo()}</div><div class="stage pu">${theLogo()}</div></div>
<h2 class="ihead">Pick an icon</h2>
<div class="igrid">${[1, 2, 3].map(n => `<article class="iopt" id="ic${n}"><div class="ibig">${icon(n)}</div>
<h3>${n}. ${ICONS[n][0]} <span class="chosen">Picked</span></h3><p>${ICONS[n][1]}</p>
<div class="prev"><figure><div class="dsc"><span class="srv">${icon(n)}</span><span class="srv"></span><span class="srv"></span></div><figcaption>Discord</figcaption></figure><figure><div class="ai">${icon(n)}</div><figcaption>App icon</figcaption></figure><figure><div class="tabm">${icon(n)}<span>AWKRD GAMING</span></div><figcaption>Browser tab</figcaption></figure></div>
<button class="btn go" type="button" data-icon="${n}" aria-pressed="false">Pick this one</button></article>`).join('')}</div></div></section>` });

  page({ file: '404.html', title: 'Page not found | AWKRD GAMING', prodOnly: true, body: `<section class="band phead"><div class="wrap"><h1>Page not found</h1><p class="lede">That page doesn't exist, or it moved when we rebuilt the site.</p><div class="btns"><a class="btn go" href="index.html">Go to the home page</a><a class="btn line" href="communities.html">See our communities</a></div></div></section><section class="band tight"></section>` });
  for (const sp of PAGES) { writePage(false, sp); writePage(true, sp); }

  // live-site extras: browser-tab icon, home-screen icon, share preview image, Vercel settings
  fs.writeFileSync(DIST + '/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${iconA()}</svg>`);
  fs.writeFileSync(DIST + '/vercel.json', JSON.stringify({ cleanUrls: true }, null, 2) + '\n');
  for (const d of [OUT + '/media', DIST + '/media']) { fs.mkdirSync(d, { recursive: true }); for (const f of fs.readdirSync(__dirname + '/ph-media')) fs.copyFileSync(__dirname + '/ph-media/' + f, d + '/' + f); }
  fs.writeFileSync(DIST + '/robots.txt', 'User-agent: *\nAllow: /\n');
  const FSRC = __dirname + '/node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2';
  const tmp = __dirname + '/.render.html';
  const b2 = await chromium.launch();
  const pg2 = await b2.newPage({ viewport: { width: 1200, height: 630 } });
  fs.writeFileSync(tmp, `<html><head><style>@font-face{font-family:I;src:url('file://${FSRC}') format('woff2');font-weight:800}body{margin:0}</style></head><body><div style="width:1200px;height:630px;display:grid;place-items:center;background:radial-gradient(60% 70% at 50% 42%,#2a1050 0%,#0b0614 62%,#050505 100%)"><div style="display:grid;justify-items:center;gap:40px"><svg viewBox="${LOGO.vb}" style="width:620px">${lg}</svg><div style="font:800 36px I,sans-serif;color:#d8cfe8">Gaming communities for everyday players</div></div></div></body></html>`);
  await pg2.goto('file://' + tmp); await pg2.evaluate(() => document.fonts.ready); await pg2.waitForTimeout(300);
  await pg2.screenshot({ path: DIST + '/og-image.png' });
  await pg2.setViewportSize({ width: 180, height: 180 });
  fs.writeFileSync(tmp, `<html><body style="margin:0"><svg width="180" height="180" viewBox="0 0 100 100">${iconA().replace('<circle cx="50" cy="50" r="49" fill="#8B2FD6"/>', '<rect width="100" height="100" fill="#8B2FD6"/>')}</svg></body></html>`);
  await pg2.goto('file://' + tmp); await pg2.screenshot({ path: DIST + '/apple-touch-icon.png' });
  await b2.close(); fs.rmSync(tmp, { force: true });

  fs.mkdirSync(__dirname + '/logo-files', { recursive: true });
  fs.writeFileSync(`${__dirname}/logo-files/awkrd-logo.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO.vb}">${lg}</svg>`);
  for (const n of [1, 2, 3]) fs.writeFileSync(`${__dirname}/logo-files/awkrd-icon-${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${ICONS[n][2]}</svg>`);
  console.log('built, logo viewBox', LOGO.vb);
})();
