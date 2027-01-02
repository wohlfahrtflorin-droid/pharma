import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import zlib from 'node:zlib';
import { DIAGRAMS, DIAGRAM_META, formatPharmaHtml, formatExplanationHtml, SOLUTION_FORMULAS } from '../public/diagrams.js';

const ROOT = process.cwd();
const QUESTIONS_PATH = path.join(ROOT, 'public', 'data', 'questions.json');
const OUT_DIR = path.join(ROOT, 'public', 'downloads');
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugTag(str) {
  return String(str || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ä/gi, 'ae')
    .replace(/ö/gi, 'oe')
    .replace(/ü/gi, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_+/g, '_');
}

function ankiChecksum(plainText) {
  const hash = crypto.createHash('sha1').update(plainText, 'utf8').digest('hex');
  return parseInt(hash.slice(0, 8), 16);
}

function makeGuid(seedStr) {
  return crypto
    .createHash('sha256')
    .update(seedStr, 'utf8')
    .digest('base64url')
    .slice(0, 10);
}

function formatQuestionHtml(q) {
  let html = `<div class="q-stem">${formatPharmaHtml(q.text, { glossary: false }).replace(/\n/g, '<br>')}</div>`;

  if (Array.isArray(q.statements) && q.statements.length > 0) {
    const items = q.statements
      .map((s, i) => `<li><span class="stmt-idx">${i + 1})</span> ${formatPharmaHtml(s, { glossary: false })}</li>`)
      .join('');
    html += `<ol class="q-statements">${items}</ol>`;
  }

  if (q.table && Array.isArray(q.table.headers) && Array.isArray(q.table.rows)) {
    const ths = q.table.headers.map((h) => `<th>${formatPharmaHtml(h, { glossary: false })}</th>`).join('');
    const trs = q.table.rows
      .map((row) => `<tr>${row.map((c) => `<td>${formatPharmaHtml(c, { glossary: false })}</td>`).join('')}</tr>`)
      .join('');
    html += `<div class="q-table-wrap"><table class="q-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
  }

  return html;
}

// Minimal, spec-compliant ZIP writer (CRC32 + DEFLATE) using Node built-in zlib
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function createZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const rawBuf = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8');
    const compBuf = zlib.deflateRawSync(rawBuf, { level: 9 });
    const crc = crc32(rawBuf);

    // Local file header (30 bytes)
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4); // version needed
    lh.writeUInt16LE(0, 6); // flags
    lh.writeUInt16LE(8, 8); // compression method: deflate
    lh.writeUInt16LE(0, 10); // mod time
    lh.writeUInt16LE(0x5521, 12); // mod date
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(compBuf.length, 18);
    lh.writeUInt32LE(rawBuf.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);

    localParts.push(lh, nameBuf, compBuf);

    // Central directory file header (46 bytes)
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4); // version made by
    ch.writeUInt16LE(20, 6); // version needed
    ch.writeUInt16LE(0, 8); // flags
    ch.writeUInt16LE(8, 10); // deflate
    ch.writeUInt16LE(0, 12);
    ch.writeUInt16LE(0x5521, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(compBuf.length, 20);
    ch.writeUInt32LE(rawBuf.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt16LE(0, 30);
    ch.writeUInt16LE(0, 32);
    ch.writeUInt16LE(0, 34);
    ch.writeUInt16LE(0, 36);
    ch.writeUInt32LE(0, 38);
    ch.writeUInt32LE(offset, 42);

    centralParts.push(ch, nameBuf);
    offset += lh.length + nameBuf.length + compBuf.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

// Card CSS & Templates (works on Anki Desktop, AnkiDroid & AnkiMobile, Light & Dark mode)
const CARD_CSS = `
.card {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  font-size: 15px;
  line-height: 1.5;
  color: #162032;
  background-color: #f4f6fa;
  text-align: left;
  margin: 0;
  padding: 8px 10px;
}
.nightMode .card, .night_mode .card, .card.nightMode, .card.night_mode {
  color: #e8eef7;
  background-color: #0e1522;
}
.ph-wrap {
  --text: #162032;
  --text-muted: #58667e;
  --border: #dce3ee;
  --surface: #ffffff;
  --surface-alt: #f0f4fa;
  --primary: #1d5bb8;
  --primary-light: #e7f0fd;
  --success: #157a4c;
  --success-bg: #e7f7ef;
  --success-border: #8ad6b1;
  --inline-exp-ok-bg: #f2fbf6;
  --danger: #b42318;
  --danger-bg: #fef0ef;
  --danger-border: #f3a6a0;
  --inline-exp-err-bg: #fff6f5;
  --warning: #b54708;
  --warning-bg: #fff8e6;
  --warning-border: #f5cc7a;
  --font-math: "STIX Two Math", "Cambria Math", "Latin Modern Math", "Libertinus Math", "Times New Roman", Georgia, serif;
  max-width: 760px;
  margin: 0 auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 12px 15px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
}
.nightMode .ph-wrap, .night_mode .ph-wrap {
  --text: #e8eef7;
  --text-muted: #93a4bd;
  --border: #2c3d5c;
  --surface: #162032;
  --surface-alt: #1d2a40;
  --primary: #5ea0ff;
  --primary-light: #1a2e52;
  --success: #34d399;
  --success-bg: #103226;
  --success-border: #1e6b4f;
  --inline-exp-ok-bg: #132a24;
  --danger: #f87171;
  --danger-bg: #3b1a1d;
  --danger-border: #7f2e33;
  --inline-exp-err-bg: #2b181b;
  --warning: #fbbf24;
  --warning-bg: #34260c;
  --warning-border: #7a5813;
}
.ph-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 9px;
  padding-bottom: 7px;
  border-bottom: 1px solid var(--border);
}
.ph-badge {
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 6px;
  background: var(--surface-alt);
  color: var(--text-muted);
}
.ph-badge-primary { background: var(--primary-light); color: var(--primary); }
.ph-badge-warn { background: var(--warning-bg); color: var(--warning); border: 1px solid var(--warning-border); }
.q-stem {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.48;
  margin-bottom: 10px;
}
.q-statements {
  list-style: none;
  padding: 8px 10px;
  margin: 0 0 10px 0;
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 8px;
}
.q-statements li { margin: 3px 0; font-size: 14.5px; line-height: 1.42; }
.stmt-idx { font-weight: 700; color: var(--primary); margin-right: 4px; }
.q-table-wrap { overflow-x: auto; margin-bottom: 10px; }
.q-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
.q-table th, .q-table td { padding: 5px 8px; border: 1px solid var(--border); text-align: left; }
.q-table th { background: var(--surface-alt); font-weight: 700; }
.ph-question {
  margin: 0;
}
/* Options (compact AMBOSS-style list matching website) */
.ph-opts {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  background: var(--surface);
}
button.ph-opt, .ph-opt {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  text-align: left;
  margin: 0 !important;
  padding: 8px 12px;
  min-height: 0;
  border: none;
  border-bottom: 1px solid var(--border);
  border-radius: 0;
  background: transparent;
  color: inherit;
  font-family: inherit !important;
  font-size: 15px !important;
  font-weight: 400;
  line-height: 1.42;
  cursor: pointer;
  user-select: none;
  box-sizing: border-box;
  transition: background-color 0.12s ease;
}
#phCardBack .ph-opt {
  cursor: default;
}
.ph-opt:last-child {
  border-bottom: none;
}
.ph-opt.has-inline-exp {
  border-bottom-color: var(--success-border);
}
.ph-txt {
  flex: 1;
  font-size: 15px !important;
  line-height: 1.42;
}
#phCard button.ph-opt:hover, #phCard .ph-opt:hover {
  background: var(--primary-light);
}
button.ph-opt.correct, .ph-opt.correct {
  background: var(--success-bg) !important;
  box-shadow: inset 3px 0 0 var(--success);
}
button.ph-opt.wrong, .ph-opt.wrong {
  background: var(--danger-bg) !important;
  box-shadow: inset 3px 0 0 var(--danger);
}
.ph-letter {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--surface-alt);
  border: 1px solid var(--border);
  font-weight: 700;
  font-size: 12.5px !important;
  flex-shrink: 0;
  margin-top: 0;
}
.ph-opt.correct .ph-letter { background: var(--success); border-color: var(--success); color: #fff; }
.ph-opt.wrong .ph-letter { background: var(--danger); border-color: var(--danger); color: #fff; }
.ph-ind {
  font-weight: 700;
  font-size: 14.5px;
  flex-shrink: 0;
  margin-left: 4px;
}
.ph-opt.correct .ph-ind { color: var(--success); }
.ph-opt.wrong .ph-ind { color: var(--danger); }
.ph-hint {
  margin-top: 8px;
  font-size: 11.5px;
  color: var(--text-muted);
  text-align: center;
}
.ph-exp {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 9px;
  border: 1px solid var(--success-border);
  border-left: 4px solid var(--success);
  background: var(--success-bg);
}
.ph-exp.is-wrong {
  border-color: var(--danger-border);
  border-left-color: var(--danger);
  background: var(--danger-bg);
}
.ph-exp.ph-inline-exp {
  margin-top: 0;
  border: none;
  border-bottom: 1px solid var(--border);
  border-left: 3px solid var(--success);
  border-radius: 0;
  padding: 9px 14px 9px 46px;
  background: var(--inline-exp-ok-bg);
}
.ph-exp.ph-inline-exp:last-child {
  border-bottom: none;
}
.ph-exp.ph-inline-exp.is-wrong {
  border-left-color: var(--danger);
  background: var(--inline-exp-err-bg);
}
.ph-exp-title { font-weight: 700; margin-bottom: 4px; font-size: 14.5px; }
.ph-exp-body { font-size: 14.5px; line-height: 1.48; }
.ph-uncertain {
  margin-top: 7px;
  padding: 6px 9px;
  border-radius: 7px;
  background: var(--warning-bg);
  border: 1px solid var(--warning-border);
  color: var(--warning);
  font-size: 12.5px;
  font-weight: 500;
}
.ph-drugs {
  margin-top: 7px;
  padding-top: 6px;
  border-top: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-muted);
}
.ph-auto-bar {
  margin-top: 10px;
  display: flex;
  align-items: center;
}
.ph-next-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  width: 100%;
  margin: 0 !important;
  padding: 9px 14px;
  border-radius: 9px;
  border: 1.5px solid #157a4c;
  background: #157a4c;
  color: #ffffff;
  font-family: inherit !important;
  font-size: 14.5px !important;
  font-weight: 700;
  line-height: 1.3;
  text-align: center;
  cursor: pointer;
  user-select: none;
  box-sizing: border-box;
}
.ph-next-btn:hover { filter: brightness(1.06); }
.ph-next-btn.is-again {
  border-color: #b42318;
  background: #b42318;
  color: #ffffff;
}
.nightMode .ph-next-btn, .night_mode .ph-next-btn {
  border-color: #10b981;
  background: #059669;
  color: #ffffff;
}
.nightMode .ph-next-btn.is-again, .night_mode .ph-next-btn.is-again {
  border-color: #ef4444;
  background: #dc2626;
  color: #ffffff;
}
.ph-next-sub {
  font-size: 12px;
  font-weight: 500;
  opacity: 0.9;
}

/* Inline SVG Diagrams (Light & Anki Dark Mode) */
.ph-diagrams { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }
.ph-diag-card { border: 1px solid var(--border); border-radius: 9px; background: var(--surface); overflow: hidden; }
.ph-diag-card summary { padding: 7px 11px; font-size: 12.5px; font-weight: 700; cursor: pointer; background: var(--surface-alt); color: var(--text); }
.ph-diag-head { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 6px; vertical-align: middle; }
.ph-diag-kind { display: inline-flex; align-items: center; padding: 1px 7px; border: 1px solid var(--border); border-radius: 999px; background: var(--surface); color: var(--text-muted); font-size: 10.5px; font-weight: 700; letter-spacing: 0.02em; line-height: 1.35; white-space: nowrap; }
.ph-diag-title { line-height: 1.3; }
.ph-diag-body { padding: 9px 11px; container-type: inline-size; container-name: diagbody; }
.ph-diag-cap { font-size: 12px; color: var(--text-muted); margin-top: 6px; line-height: 1.45; }
.ph-svg { width: 100%; height: auto; display: block; font-family: inherit; --svg-fs-body: 11.5px; --svg-fs-head: 10.8px; --svg-fs-sub: 10.3px; --svg-fs-badge: 9.6px; font-size: var(--svg-fs-body); }
@container diagbody (min-width: 660px) { .ph-svg { --svg-fs-body: 11.8px; --svg-fs-head: 11.1px; --svg-fs-sub: 10.6px; --svg-fs-badge: 9.9px; } }
@container diagbody (min-width: 760px) { .ph-svg { --svg-fs-body: 10.7px; --svg-fs-head: 10.0px; --svg-fs-sub: 9.6px; --svg-fs-badge: 8.9px; } }
@container diagbody (min-width: 860px) { .ph-svg { --svg-fs-body: 9.5px; --svg-fs-head: 8.9px; --svg-fs-sub: 8.5px; --svg-fs-badge: 7.9px; } }
@container diagbody (min-width: 980px) { .ph-svg { --svg-fs-body: 8.5px; --svg-fs-head: 8.0px; --svg-fs-sub: 7.7px; --svg-fs-badge: 7.1px; } }
.ph-svg line, .ph-svg rect, .ph-svg circle, .ph-svg path:not(.svg-tubule-outer):not(.svg-tubule-inner) { vector-effect: non-scaling-stroke; }
.svg-axis { stroke: var(--text-muted); stroke-width: 0.95; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.svg-grid { stroke: var(--border); stroke-width: 0.75; stroke-dasharray: 4 4; }
.svg-grid-strong { stroke: var(--border); stroke-width: 0.85; stroke-dasharray: 5 3; }
.svg-drop-muted { stroke: var(--text-muted); stroke-width: 0.75; stroke-dasharray: 3 3; opacity: 0.65; }
.svg-drop-primary { stroke: var(--primary); stroke-width: 0.85; stroke-dasharray: 3 3; }
.svg-arrow-muted { stroke: var(--text-muted); stroke-width: 0.95; }
.svg-fill-muted { fill: var(--text-muted); }
.svg-fill-text { fill: var(--text); }
.svg-curve-text { fill: none; stroke: var(--text); stroke-width: 1.45; stroke-linecap: round; stroke-linejoin: round; }
.svg-curve-muted { fill: none; stroke: var(--text-muted); stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; }
.svg-curve-primary { fill: none; stroke: var(--primary); stroke-width: 1.55; stroke-linecap: round; stroke-linejoin: round; }
.svg-curve-success { fill: none; stroke: var(--success); stroke-width: 1.45; stroke-linecap: round; stroke-linejoin: round; }
.svg-curve-warn { fill: none; stroke: var(--warning); stroke-width: 1.45; stroke-linecap: round; stroke-linejoin: round; }
.svg-curve-danger { fill: none; stroke: var(--danger); stroke-width: 1.35; stroke-linecap: round; stroke-linejoin: round; }
.svg-dashed { stroke-dasharray: 5.5 3.5; }
.svg-dashed-thin { stroke-dasharray: 5 4; stroke-width: 1.05; }
.svg-area-muted { fill: var(--text-muted); opacity: 0.09; }
.svg-area-primary { fill: var(--primary); opacity: 0.11; }
.svg-area-success { fill: var(--success); opacity: 0.15; }
.svg-dot-text { fill: var(--text); stroke: var(--surface); stroke-width: 1.1; }
.svg-dot-primary { fill: var(--primary); stroke: var(--surface); stroke-width: 1.1; }
.svg-dot-success { fill: var(--success); stroke: var(--surface); stroke-width: 1.1; }
.svg-dot-warn { fill: var(--warning); stroke: var(--surface); stroke-width: 1.1; }
.svg-dot-danger { fill: var(--danger); stroke: var(--surface); stroke-width: 1.1; }
.svg-dot-muted { fill: var(--text-muted); stroke: var(--surface); stroke-width: 1.1; }
.svg-box { fill: var(--surface-alt); stroke: var(--border); stroke-width: 0.85; }
.svg-box-primary { fill: var(--primary-light); stroke: var(--primary); stroke-width: 0.9; }
.svg-box-success { fill: var(--success-bg); stroke: var(--success); stroke-width: 0.85; }
.svg-box-warn { fill: var(--warning-bg); stroke: var(--warning); stroke-width: 0.85; }
.svg-box-danger { fill: var(--danger-bg); stroke: var(--danger); stroke-width: 0.85; }
.svg-card { fill: var(--surface); stroke: var(--border); stroke-width: 0.8; }
.svg-card-outline { fill: none; stroke: var(--border); stroke-width: 0.8; }
.svg-box-key { fill: var(--surface); stroke: color-mix(in srgb, var(--text-muted) 42%, var(--border)); stroke-width: 0.9; }
.svg-divider { stroke: var(--border); stroke-width: 0.75; }
.svg-pill { fill: var(--surface); stroke: var(--border); stroke-width: 0.8; }
.svg-tubule-outer { fill: none; stroke: var(--border); stroke-width: 11.2; stroke-linecap: round; stroke-linejoin: round; }
.svg-tubule-inner { fill: none; stroke: var(--surface); stroke-width: 9.2; stroke-linecap: round; stroke-linejoin: round; }
.svg-accent-danger { fill: var(--danger); }
.svg-accent-warn { fill: var(--warning); }
.svg-accent-success { fill: var(--success); }
.svg-sym-danger { fill: var(--danger); font-weight: 700; }
.svg-sym-warn { fill: var(--warning); font-weight: 700; }
.svg-sym-success { fill: var(--success); font-weight: 700; }
.svg-drug-lbl { fill: var(--text); font-size: var(--svg-fs-body); font-weight: 600; }
.svg-conn { fill: none; stroke: var(--text-muted); stroke-width: 0.85; stroke-dasharray: 4 3; }
.svg-tbar-danger { stroke: var(--danger); stroke-width: 1.2; stroke-linecap: round; }
.svg-num-ring { fill: var(--surface); stroke: var(--border); stroke-width: 0.85; }
.svg-num-txt { fill: var(--text-muted); font-size: var(--svg-fs-badge); font-weight: 700; }
.svg-row-bg { fill: transparent; }
.svg-row-matchbar { fill: var(--primary); opacity: 0; }
.svg-fill-success { fill: var(--success); }
.svg-lbl { fill: var(--text); font-size: var(--svg-fs-body); font-weight: 400; }
.svg-lbl-bold { fill: var(--text); font-size: var(--svg-fs-body); font-weight: 700; }
.svg-lbl-primary { fill: var(--primary); font-size: var(--svg-fs-sub); font-weight: 700; }
.svg-lbl-success { fill: var(--success); font-size: var(--svg-fs-sub); font-weight: 700; }
.svg-lbl-warn { fill: var(--warning); font-size: var(--svg-fs-sub); font-weight: 700; }
.svg-lbl-danger { fill: var(--danger); font-size: var(--svg-fs-sub); font-weight: 700; }
.svg-mini { fill: var(--text-muted); font-size: var(--svg-fs-sub); font-weight: 400; }
.svg-col-head { fill: var(--text); font-size: var(--svg-fs-head); font-weight: 700; }
.svg-axis-title { fill: var(--text-muted); font-size: var(--svg-fs-sub); font-weight: 600; }
.svg-formula { fill: var(--text); font-size: calc(var(--svg-fs-body) * 1.04); font-weight: 400; font-family: var(--font-math); font-style: normal; }
.svg-math { font-family: var(--font-math); font-style: normal; }
tspan.svg-math { font-size: 1.04em; }
.svg-mini.svg-math, .svg-axis-title.svg-math, .svg-lbl-primary.svg-math, .svg-lbl-success.svg-math, .svg-lbl-warn.svg-math, .svg-lbl-danger.svg-math { font-size: calc(var(--svg-fs-sub) * 1.04); }
.svg-lbl.svg-math, .svg-lbl-bold.svg-math { font-size: calc(var(--svg-fs-body) * 1.04); }
.svg-var { font-style: italic; }
.svg-sub, .svg-sup { font-size: 72%; }
sub, sup { font-size: 0.72em; line-height: 0; position: relative; vertical-align: baseline; }
sup { top: -0.44em; }
sub { bottom: -0.22em; }
.chem-sc { font-size: 0.78em; letter-spacing: 0.02em; }
.chem-it { font-style: italic; }
.math-inline { font-family: var(--font-math); font-size: 1.04em; font-style: normal; }
.pk-var { font-style: italic; padding-right: 0.04em; }
.pk-op { display: inline-block; margin: 0 0.5em; }
.pk-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.pk-card { background: var(--surface-alt); border: 1px solid var(--border); border-radius: 9px; padding: 10px 11px; display: flex; flex-direction: column; gap: 5px; }
.pk-grid .pk-card { background: var(--surface); }
.pk-title { font-size: 12px; font-weight: 700; line-height: 1.25; color: var(--text); }
.pk-primary { color: var(--primary); }
.pk-success { color: var(--success); }
.pk-warn { color: var(--warning); }
.pk-eq { display: flex; align-items: center; flex-wrap: wrap; gap: 3px; font-family: var(--font-math); font-size: 15.5px; font-weight: 400; font-variant-numeric: lining-nums tabular-nums; letter-spacing: 0.01em; color: var(--text); min-height: 36px; line-height: 1.28; }
.pk-eq > .pk-op { margin: 0 5px; }
.pk-frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; font-size: 0.92em; line-height: 1.16; }
.pk-num { padding: 0 5px 2px; border-bottom: 1.15px solid currentColor; text-align: center; }
.pk-den { padding: 2px 5px 0; text-align: center; }
.pk-qty { display: inline-flex; align-items: center; gap: 0.16em; vertical-align: middle; white-space: nowrap; }
.pk-unit-frac { font-style: normal; font-size: 0.78em; line-height: 1.08; margin: 0 0.04em; }
.pk-unit-frac > .pk-num { padding: 0 0.18em 0.09em; border-bottom-width: 1px; }
.pk-unit-frac > .pk-den { padding: 0.09em 0.18em 0; }
.pk-frac .pk-unit-frac { font-size: 0.82em; }
.pk-num:has(.pk-unit-frac) { padding-bottom: 4px; }
.pk-den:has(.pk-unit-frac) { padding-top: 4px; }
.pk-note { font-size: 11px; color: var(--text-muted); line-height: 1.38; }
.sol-calc { display: flex; flex-direction: column; gap: 7px; margin-top: 3px; }
.sol-steps { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.sol-steps-multi { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.sol-step { background: var(--surface); }
.sol-lines { display: flex; flex-direction: column; gap: 7px; }
.sol-lines.sol-align { display: grid; grid-template-columns: max-content auto minmax(0, 1fr); align-items: center; column-gap: 8px; row-gap: 7px; }
.sol-lhs, .sol-op, .sol-rhs { font-family: var(--font-math); font-size: 16.5px; font-weight: 400; font-variant-numeric: lining-nums tabular-nums; letter-spacing: 0.01em; color: var(--text); line-height: 1.42; }
.sol-lhs { text-align: right; justify-self: end; white-space: nowrap; }
.sol-op { text-align: center; justify-self: center; }
.sol-rhs { text-align: left; min-width: 0; }
.sol-divider { grid-column: 1 / -1; border-top: 1px solid var(--border); margin: 1px 0; }
.sol-eq { display: block; min-height: 0; line-height: 1.42; }
.sol-eq-result { color: var(--text); font-weight: 700; }
.sol-eq-result .pk-unit-frac { font-weight: 600; }
.sol-note { line-height: 1.42; }
abbr.ph-abbr { text-decoration: none; border-bottom: 1px dotted currentColor; cursor: help; }
abbr.ph-drug { border-bottom-color: var(--primary); }
.ov-danger { color: var(--danger); }
.ov-drug { font-weight: 600; }
.ov-matrix-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 9px; background: var(--surface); }
.ov-matrix { width: 100%; border-collapse: collapse; font-size: 12px; line-height: 1.38; color: var(--text); }
.ov-matrix th, .ov-matrix td { padding: 6px 9px; border-bottom: 1px solid var(--border); border-right: 1px solid var(--border); text-align: left; vertical-align: top; }
.ov-matrix th:first-child { padding-left: 11px; }
.ov-matrix th:last-child, .ov-matrix td:last-child { border-right: none; }
.ov-matrix tbody tr:last-child th, .ov-matrix tbody tr:last-child td { border-bottom: none; }
.ov-matrix thead th { background: var(--surface-alt); font-size: 11.5px; font-weight: 700; white-space: nowrap; }
.ov-matrix tbody th { background: var(--surface-alt); font-weight: 600; width: 30%; min-width: 150px; }
.ov-matrix tbody td { width: 35%; min-width: 140px; }
.ov-matrix.is-group tbody th { width: 38%; min-width: 150px; }
.ov-matrix.is-group tbody td:nth-of-type(1) { width: 62%; min-width: 170px; }
.ov-matrix tr.ov-row-group th, .ov-matrix tr.ov-row-group td { border-top: 2px solid var(--border); }
.ov-rowhead { display: grid; grid-template-columns: 64px 1fr; align-items: center; gap: 8px; }
.ov-stack { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; }
.ov-stack-head { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; font-weight: 700; font-size: 12px; line-height: 1.25; color: var(--text); }
.ov-rec { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; font-weight: 700; font-size: 12px; white-space: nowrap; }
.ov-sub { font-size: 11px; font-weight: 400; color: var(--text-muted); line-height: 1.3; }
.ov-badge { display: inline-block; padding: 1px 6px; border-radius: 999px; background: var(--surface); color: var(--text-muted); border: 1px solid var(--border); font-size: 10px; font-weight: 700; line-height: 1.35; white-space: nowrap; }
.ov-cell-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
.ov-muted { color: var(--text-muted); font-style: italic; }
@media (max-width: 520px) {
  .ph-exp.ph-inline-exp { padding: 8px 11px; }
  .sol-steps-multi { grid-template-columns: 1fr; }
}
`;

const FRONT_TEMPLATE = `
<div class="ph-wrap" id="phCard" data-id="{{OrigID}}" data-correct="{{KorrektIndex}}">
  <div class="ph-meta">
    <span class="ph-badge ph-badge-primary">{{Dellas}}</span>
    <span class="ph-badge">{{Unterthema}}</span>
    <span class="ph-badge">Orig. {{OrigID}}</span>
    {{#UnsicherHinweis}}<span class="ph-badge ph-badge-warn">* Lösung unsicher</span>{{/UnsicherHinweis}}
  </div>

  <div class="ph-question">{{Frage}}</div>

  <div class="ph-opts" id="phOpts">
    <div class="ph-opt" role="button" tabindex="0" data-orig="0"><span class="ph-letter">A</span><span class="ph-txt">{{OptA}}</span></div>
    <div class="ph-opt" role="button" tabindex="0" data-orig="1"><span class="ph-letter">B</span><span class="ph-txt">{{OptB}}</span></div>
    <div class="ph-opt" role="button" tabindex="0" data-orig="2"><span class="ph-letter">C</span><span class="ph-txt">{{OptC}}</span></div>
    <div class="ph-opt" role="button" tabindex="0" data-orig="3"><span class="ph-letter">D</span><span class="ph-txt">{{OptD}}</span></div>
    <div class="ph-opt" role="button" tabindex="0" data-orig="4"><span class="ph-letter">E</span><span class="ph-txt">{{OptE}}</span></div>
  </div>

  <div class="ph-hint" id="phHint">Option antippen oder Taste A–E / 1–5 zum Kreuzen &amp; direkt Antwort anzeigen (Reihenfolge wird gemischt)</div>
</div>

<script>
(function() {
  if (window._phBackKeyHandler) {
    document.removeEventListener('keydown', window._phBackKeyHandler, true);
    window._phBackKeyHandler = null;
  }
  if (window._phFrontKeyHandler) {
    document.removeEventListener('keydown', window._phFrontKeyHandler, true);
    window._phFrontKeyHandler = null;
  }

  var card = document.getElementById('phCard');
  var list = document.getElementById('phOpts');
  if (!card || !list) return;
  var correct = parseInt(card.getAttribute('data-correct'), 10);
  var qid = card.getAttribute('data-id') || 'q';
  var btns = Array.prototype.slice.call(list.querySelectorAll('.ph-opt'));
  var letters = ['A', 'B', 'C', 'D', 'E'];

  // Shuffle options A-E on every review so you learn the content, not the slot
  for (var i = btns.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = btns[i]; btns[i] = btns[j]; btns[j] = tmp;
  }
  var order = [];
  btns.forEach(function(b, idx) {
    order.push(parseInt(b.getAttribute('data-orig'), 10));
    b.querySelector('.ph-letter').textContent = letters[idx];
    list.appendChild(b);
  });

  try {
    sessionStorage.setItem('ph_order_' + qid, JSON.stringify(order));
    sessionStorage.removeItem('ph_pick_' + qid);
  } catch (e) {}

  var locked = false;
  function pickOption(b) {
    if (locked || !b) return;
    locked = true;
    if (window._phFrontKeyHandler) {
      document.removeEventListener('keydown', window._phFrontKeyHandler, true);
      window._phFrontKeyHandler = null;
    }
    var orig = parseInt(b.getAttribute('data-orig'), 10);
    try { sessionStorage.setItem('ph_pick_' + qid, String(orig)); } catch (e) {}
    btns.forEach(function(other) {
      var o = parseInt(other.getAttribute('data-orig'), 10);
      if (o === correct) other.classList.add('correct');
      else if (o === orig && orig !== correct) other.classList.add('wrong');
    });
    var hint = document.getElementById('phHint');
    if (hint) {
      hint.textContent = orig === correct
        ? '✓ Richtig!'
        : '✗ Falsch – richtige Antwort ist grün markiert.';
    }
    // Flip immediately to Back ("Antwort anzeigen") on Anki Desktop, AnkiDroid & AnkiMobile
    if (typeof pycmd === 'function') {
      pycmd('ans');
    } else if (typeof showAnswer === 'function') {
      showAnswer();
    } else if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.ans) {
      window.webkit.messageHandlers.ans.postMessage('');
    }
  }

  btns.forEach(function(b) {
    b.addEventListener('click', function() { pickOption(b); });
    b.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pickOption(b);
      }
    });
  });

  // Keyboard shortcuts A-E and 1-5 to select displayed options A-E
  window._phFrontKeyHandler = function(e) {
    if (locked || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    var k = (e.key || '').toLowerCase();
    var slot = ['a', 'b', 'c', 'd', 'e'].indexOf(k);
    if (slot < 0) slot = ['1', '2', '3', '4', '5'].indexOf(k);
    if (slot >= 0 && slot < btns.length) {
      e.preventDefault();
      e.stopPropagation();
      pickOption(btns[slot]);
    }
  };
  document.addEventListener('keydown', window._phFrontKeyHandler, true);
})();
</script>
`;

const BACK_TEMPLATE = `
<div class="ph-wrap" id="phCardBack" data-id="{{OrigID}}" data-correct="{{KorrektIndex}}">
  <div class="ph-meta">
    <span class="ph-badge ph-badge-primary">{{Dellas}}</span>
    <span class="ph-badge">{{Unterthema}}</span>
    <span class="ph-badge">Orig. {{OrigID}}</span>
    {{#UnsicherHinweis}}<span class="ph-badge ph-badge-warn">* Lösung unsicher</span>{{/UnsicherHinweis}}
  </div>

  <div class="ph-question">{{Frage}}</div>

  <div class="ph-opts" id="phOptsBack">
    <div class="ph-opt" data-orig="0"><span class="ph-letter">A</span><span class="ph-txt">{{OptA}}</span><span class="ph-ind"></span></div>
    <div class="ph-opt" data-orig="1"><span class="ph-letter">B</span><span class="ph-txt">{{OptB}}</span><span class="ph-ind"></span></div>
    <div class="ph-opt" data-orig="2"><span class="ph-letter">C</span><span class="ph-txt">{{OptC}}</span><span class="ph-ind"></span></div>
    <div class="ph-opt" data-orig="3"><span class="ph-letter">D</span><span class="ph-txt">{{OptD}}</span><span class="ph-ind"></span></div>
    <div class="ph-opt" data-orig="4"><span class="ph-letter">E</span><span class="ph-txt">{{OptE}}</span><span class="ph-ind"></span></div>
  </div>

  <div class="ph-exp" id="phExpBox">
    <div class="ph-exp-title" id="phExpTitle">✓ Richtige Antwort: {{LoesungText}}</div>
    <div class="ph-exp-body">{{Erklaerung}}</div>
    {{#UnsicherHinweis}}<div class="ph-uncertain">⚠️ {{UnsicherHinweis}}</div>{{/UnsicherHinweis}}
    {{#Wirkstoffe}}<div class="ph-drugs"><strong>Wirkstoffe:</strong> {{Wirkstoffe}}</div>{{/Wirkstoffe}}
  </div>
  {{#Diagramm}}<div class="ph-diagrams">{{Diagramm}}</div>{{/Diagramm}}

  <div class="ph-auto-bar" id="phAutoBar" style="display:none;">
    <div class="ph-next-btn" role="button" tabindex="0" id="phAutoNext"></div>
  </div>
</div>

<script>
(function() {
  if (window._phFrontKeyHandler) {
    document.removeEventListener('keydown', window._phFrontKeyHandler, true);
    window._phFrontKeyHandler = null;
  }
  if (window._phBackKeyHandler) {
    document.removeEventListener('keydown', window._phBackKeyHandler, true);
    window._phBackKeyHandler = null;
  }

  var card = document.getElementById('phCardBack');
  var list = document.getElementById('phOptsBack');
  if (!card || !list) return;
  var correct = parseInt(card.getAttribute('data-correct'), 10);
  var qid = card.getAttribute('data-id') || 'q';
  var letters = ['A', 'B', 'C', 'D', 'E'];

  var byOrig = {};
  Array.prototype.slice.call(list.querySelectorAll('.ph-opt')).forEach(function(el) {
    byOrig[parseInt(el.getAttribute('data-orig'), 10)] = el;
  });

  var order = [0, 1, 2, 3, 4];
  var pick = null;
  try {
    var savedOrder = sessionStorage.getItem('ph_order_' + qid);
    if (savedOrder) order = JSON.parse(savedOrder);
    var savedPick = sessionStorage.getItem('ph_pick_' + qid);
    if (savedPick !== null) pick = parseInt(savedPick, 10);
  } catch (e) {}

  var correctLetter = letters[correct] || '';
  var correctEl = null;
  order.forEach(function(origIdx, displayIdx) {
    var el = byOrig[origIdx];
    if (!el) return;
    el.querySelector('.ph-letter').textContent = letters[displayIdx];
    var ind = el.querySelector('.ph-ind');
    if (origIdx === correct) {
      el.classList.add('correct');
      if (ind) ind.textContent = '✓';
      correctLetter = letters[displayIdx];
      correctEl = el;
    } else if (pick !== null && origIdx === pick) {
      el.classList.add('wrong');
      if (ind) ind.textContent = '✗';
    }
    list.appendChild(el);
  });

  // Compact AMBOSS-style inline explanation directly below the correct option
  var expBox = document.getElementById('phExpBox');
  var expTitle = document.getElementById('phExpTitle');
  if (expBox) {
    if (correctEl) {
      correctEl.classList.add('has-inline-exp');
      correctEl.insertAdjacentElement('afterend', expBox);
      expBox.classList.add('ph-inline-exp');
    }
    if (expTitle && pick !== null) {
      if (pick === correct) {
        expTitle.textContent = '✓ Richtig! (' + correctLetter + ')';
      } else {
        expBox.classList.add('is-wrong');
        expTitle.textContent = '✗ Falsch – richtig ist ' + correctLetter;
      }
    }
  }

  // Automatic binary rating on Back: right -> "Gut" (ease3), wrong -> "Nochmal" (ease1)
  if (pick !== null) {
    var isCorrect = pick === correct;
    var autoEase = isCorrect ? 3 : 1;
    var rated = false;

    function triggerAutoRate() {
      if (rated) return;
      rated = true;
      if (window._phBackKeyHandler) {
        document.removeEventListener('keydown', window._phBackKeyHandler, true);
        window._phBackKeyHandler = null;
      }
      if (typeof pycmd === 'function') {
        pycmd('ease' + autoEase);
      } else if (autoEase === 1 && typeof buttonAnswerEase1 === 'function') {
        buttonAnswerEase1();
      } else if (autoEase === 3 && typeof buttonAnswerEase3 === 'function') {
        buttonAnswerEase3();
      } else if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers['ease' + autoEase]) {
        window.webkit.messageHandlers['ease' + autoEase].postMessage('');
      }
    }

    var autoBar = document.getElementById('phAutoBar');
    var nextBtn = document.getElementById('phAutoNext');
    if (autoBar && nextBtn) {
      autoBar.style.display = 'flex';
      nextBtn.className = 'ph-next-btn ' + (isCorrect ? 'is-good' : 'is-again');
      nextBtn.innerHTML = isCorrect
        ? '<span>✓ Weiter → Gut</span><span class="ph-next-sub">(Klick / Leertaste)</span>'
        : '<span>✗ Weiter → Nochmal</span><span class="ph-next-sub">(Klick / Leertaste)</span>';
      nextBtn.addEventListener('click', triggerAutoRate);
      nextBtn.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          triggerAutoRate();
        }
      });
    }

    window._phBackKeyHandler = function(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        triggerAutoRate();
      }
    };
    document.addEventListener('keydown', window._phBackKeyHandler, true);
  }
})();
</script>
`;

// Primary exam hierarchy in exact study order (each question appears once in its earliest exam;
// overlapping chapters remain filterable across all exams via pruefung::* tags)
const ANKI_EXAMS = [
  {
    id: 'allg',
    name: '01 Allg. Pharma (5. Sem.)',
    desc: 'Klausur nach dem 5. Semester · Dellas Kap. 1–7, 9.2, 11, 12.2, 14, 23 (537 Fragen).',
  },
  {
    id: 'modul_herz',
    name: '02 Modul Herz',
    desc: 'Modulklausur Herz · Dellas Kap. 26–30 (83 Fragen).',
  },
  {
    id: 'modul_lunge',
    name: '03 Modul Lunge',
    desc: 'Modulklausur Lunge · Dellas Kap. 33 (7 Fragen).',
  },
  {
    id: 'modul_niere',
    name: '04 Modul Niere',
    desc: 'Modulklausur Niere · Dellas Kap. 35, 37 (24 Fragen).',
  },
  {
    id: 'modul_gastro',
    name: '05 Modul Gastro',
    desc: 'Modulklausur Gastro · Dellas Kap. 13, 15, 34 (56 Fragen).',
  },
  {
    id: 'modul_msk',
    name: '06 Modul MSK',
    desc: 'Modulklausur MSK · Dellas Kap. 16, 17, 38 (weitere MSK-Kapitel 6, 12.2, 29 liegen bereits in 01 Allg. Pharma / 02 Modul Herz – alle 104 MSK-Fragen über Tag pruefung::modul_msk).',
  },
  {
    id: 'modul_system',
    name: '07 Modul System',
    desc: 'Modulklausur System · Dellas Kap. 9.1, 24, 25, 39, 40 (weitere System-Kapitel 9.2, 16, 23 liegen bereits in 01 Allg. Pharma / 06 Modul MSK – alle 276 System-Fragen über Tag pruefung::modul_system).',
  },
  {
    id: 'zns_tox',
    name: '08 ZNS, Psyche & Weitere',
    desc: 'Übrige Kapitel · Dellas Kap. 8, 10, 18–22, 31–32, 41–46 (155 Fragen).',
  },
];

function getPrimaryExam(q) {
  const exams = Array.isArray(q.exams) ? q.exams : [];
  for (const ex of ANKI_EXAMS) {
    if (exams.includes(ex.id)) return ex;
  }
  return ANKI_EXAMS[ANKI_EXAMS.length - 1];
}

function buildApkg({ outFilename, parentDeckName, modelId, modelName, parentDeckId, guidPrefix, desc, filterFn }) {
  const allQuestions = JSON.parse(fs.readFileSync(QUESTIONS_PATH, 'utf8'));
  const questions = allQuestions.filter((q) => q.duplicateOf == null && filterFn(q));
  const outApkg = path.join(OUT_DIR, outFilename);
  const tmpDb = path.join(OUT_DIR, `.tmp_${outFilename}.anki2`);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  if (fs.existsSync(tmpDb)) fs.unlinkSync(tmpDb);

  const db = new DatabaseSync(tmpDb);
  const nowSec = Math.floor(Date.now() / 1000);
  const nowMs = Date.now();

  // Exact Anki schema11 tables
  db.exec(`
    CREATE TABLE col (
      id integer primary key,
      crt integer not null,
      mod integer not null,
      scm integer not null,
      ver integer not null,
      dty integer not null,
      usn integer not null,
      ls integer not null,
      conf text not null,
      models text not null,
      decks text not null,
      dconf text not null,
      tags text not null
    );
    CREATE TABLE notes (
      id integer primary key,
      guid text not null,
      mid integer not null,
      mod integer not null,
      usn integer not null,
      tags text not null,
      flds text not null,
      sfld integer not null,
      csum integer not null,
      flags integer not null,
      data text not null
    );
    CREATE TABLE cards (
      id integer primary key,
      nid integer not null,
      did integer not null,
      ord integer not null,
      mod integer not null,
      usn integer not null,
      type integer not null,
      queue integer not null,
      due integer not null,
      ivl integer not null,
      factor integer not null,
      reps integer not null,
      lapses integer not null,
      left integer not null,
      odue integer not null,
      odid integer not null,
      flags integer not null,
      data text not null
    );
    CREATE TABLE revlog (
      id integer primary key,
      cid integer not null,
      usn integer not null,
      ease integer not null,
      ivl integer not null,
      lastIvl integer not null,
      factor integer not null,
      time integer not null,
      type integer not null
    );
    CREATE TABLE graves (
      usn integer not null,
      oid integer not null,
      type integer not null
    );
    CREATE INDEX ix_notes_usn ON notes (usn);
    CREATE INDEX ix_cards_usn ON cards (usn);
    CREATE INDEX ix_revlog_usn ON revlog (usn);
    CREATE INDEX ix_cards_nid ON cards (nid);
    CREATE INDEX ix_cards_sched ON cards (did, queue, due);
    CREATE INDEX ix_revlog_cid ON revlog (cid);
    CREATE INDEX ix_notes_csum ON notes (csum);
  `);

  // Build 3-level deck hierarchy: Parent -> Exam subdeck -> Dellas chapter sub-subdeck
  const makeDeck = (id, name, desc = '', collapsed = false) => ({
    id,
    mod: nowSec,
    name,
    usn: -1,
    lrnToday: [0, 0],
    revToday: [0, 0],
    newToday: [0, 0],
    timeToday: [0, 0],
    collapsed,
    browserCollapsed: false,
    desc,
    dyn: 0,
    conf: 1,
    extendNew: 0,
    extendRev: 0,
  });

  const decks = {
    '1': makeDeck(1, 'Default'),
    [String(parentDeckId)]: makeDeck(parentDeckId, parentDeckName, desc, false),
  };

  // Group chapters per primary exam in exact exam & Dellas chapter order
  const examChaptersMap = new Map();
  for (const ex of ANKI_EXAMS) examChaptersMap.set(ex.id, new Set());
  for (const q of questions) {
    const ex = getPrimaryExam(q);
    examChaptersMap.get(ex.id).add(q.chapter);
  }

  const examOrderIndex = new Map(ANKI_EXAMS.map((ex, idx) => [ex.id, idx]));
  const subdeckIdByKey = new Map(); // `${examId}::${chapter}` -> deckId
  let examDeckCount = 0;
  let chapterDeckCount = 0;

  ANKI_EXAMS.forEach((ex, examIdx) => {
    const chSet = examChaptersMap.get(ex.id);
    if (!chSet || chSet.size === 0) return;

    const examDid = parentDeckId + (examIdx + 1) * 100;
    const examFullName = `${parentDeckName}::${ex.name}`;
    decks[String(examDid)] = makeDeck(examDid, examFullName, ex.desc, true);
    examDeckCount++;

    const sortedChapters = [...chSet].sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));
    sortedChapters.forEach((ch, chIdx) => {
      const chDid = examDid + chIdx + 1;
      subdeckIdByKey.set(`${ex.id}::${ch}`, chDid);
      decks[String(chDid)] = makeDeck(chDid, `${examFullName}::${ch}`, '', false);
      chapterDeckCount++;
    });
  });

  // Sort cards cleanly by exam order -> Dellas chapter order -> existing question order
  const orderedQuestions = questions
    .map((q, origIdx) => ({ q, origIdx, examIdx: examOrderIndex.get(getPrimaryExam(q).id) ?? 99 }))
    .sort(
      (a, b) =>
        a.examIdx - b.examIdx ||
        a.q.chapter.localeCompare(b.q.chapter, 'de', { numeric: true }) ||
        a.origIdx - b.origIdx
    )
    .map((x) => x.q);

  const fieldNames = [
    'OrigID',
    'Kapitel',
    'Unterthema',
    'Dellas',
    'Frage',
    'OptA',
    'OptB',
    'OptC',
    'OptD',
    'OptE',
    'KorrektIndex',
    'LoesungBuchstabe',
    'LoesungText',
    'Erklaerung',
    'UnsicherHinweis',
    'Wirkstoffe',
    'Diagramm',
  ];

  const models = {
    [String(modelId)]: {
      id: modelId,
      name: modelName,
      type: 0,
      mod: nowSec,
      usn: -1,
      sortf: 0,
      did: parentDeckId,
      tmpls: [
        {
          name: 'Kreuzfrage',
          ord: 0,
          qfmt: FRONT_TEMPLATE.trim(),
          afmt: BACK_TEMPLATE.trim(),
          bqfmt: '',
          bafmt: '',
          did: null,
          bfont: '',
          bsize: 0,
        },
      ],
      flds: fieldNames.map((name, ord) => ({
        name,
        ord,
        sticky: false,
        rtl: false,
        font: 'Arial',
        size: 18,
        media: [],
      })),
      css: CARD_CSS.trim(),
      latexPre:
        '\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n',
      latexPost: '\\end{document}',
      latexsvg: false,
      req: [[0, 'all', [4]]],
    },
  };

  const conf = {
    nextPos: 1,
    estTimes: true,
    activeDecks: [parentDeckId],
    sortType: 'noteFld',
    timeLim: 0,
    sortBackwards: false,
    addToCur: true,
    curDeck: parentDeckId,
    newBury: true,
    newSpread: 0,
    dueCounts: true,
    curModel: String(modelId),
    collapseTime: 1200,
  };

  const dconf = {
    '1': {
      id: 1,
      mod: nowSec,
      name: 'Default',
      usn: 0,
      maxTaken: 60,
      autoplay: true,
      timer: 0,
      replayq: true,
      new: {
        bury: true,
        delays: [1, 10],
        initialFactor: 2500,
        ints: [1, 4, 7],
        order: 1,
        perDay: 30,
      },
      rev: {
        bury: true,
        ease4: 1.3,
        fuzz: 0.05,
        ivlFct: 1,
        maxIvl: 36500,
        minSpace: 1,
        perDay: 200,
      },
      lapse: {
        delays: [10],
        leechAction: 0,
        leechFails: 8,
        minInt: 1,
        mult: 0,
      },
    },
  };

  const insertCol = db.prepare(
    'INSERT INTO col (id, crt, mod, scm, ver, dty, usn, ls, conf, models, decks, dconf, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertCol.run(
    1,
    nowSec,
    nowMs,
    nowMs,
    11,
    0,
    0,
    0,
    JSON.stringify(conf),
    JSON.stringify(models),
    JSON.stringify(decks),
    JSON.stringify(dconf),
    '{}'
  );

  const insertNote = db.prepare(
    'INSERT INTO notes (id, guid, mid, mod, usn, tags, flds, sfld, csum, flags, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const insertCard = db.prepare(
    'INSERT INTO cards (id, nid, did, ord, mod, usn, type, queue, due, ivl, factor, reps, lapses, left, odue, odid, flags, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );

  db.exec('BEGIN');
  orderedQuestions.forEach((q, idx) => {
    const nid = parentDeckId * 10 + q.id;
    const cid = parentDeckId * 10 + 100000 + q.id;
    const primaryExam = getPrimaryExam(q);
    const did = subdeckIdByKey.get(`${primaryExam.id}::${q.chapter}`) || parentDeckId;
    const guid = makeGuid(`${guidPrefix}_${q.id}`);

    const origIdStr = q.origLabel || `#${q.id}`;
    const isNumeric = q.type === 'numeric';
    const opts = isNumeric ? [] : (q.options || []);
    const correctText = isNumeric
      ? (q.solutionLetter || `${String(q.numericAnswer).replace('.', ',')} ${q.numericUnit || ''}`.trim())
      : ((q.options || [])[q.correct] || '');
    const uncertainNote = q.uncertain
      ? q.uncertainNote || 'Lösung laut Fragenkatalog unsicher / Frage unklar – bitte im Dellas gegenprüfen.'
      : '';

    const diagramHtml = (q.diagrams || [])
      .map((did) => {
        const d = DIAGRAMS[did];
        if (!d) return '';
        const openAttr = d.defaultOpen ? ' open' : '';
        const capHtml = d.caption && d.caption.trim()
          ? `<div class="ph-diag-cap">${formatPharmaHtml(d.caption)}</div>`
          : '';
        const kind = DIAGRAM_META[did]?.kind || 'Tabelle';
        return `<details class="ph-diag-card"${openAttr}><summary><span class="ph-diag-head"><span class="ph-diag-kind">${escapeHtml(kind)}</span><span class="ph-diag-title">${formatPharmaHtml(d.title)}</span></span></summary><div class="ph-diag-body">${d.svg.trim()}${capHtml}</div></details>`;
      })
      .filter(Boolean)
      .join('');

    const fields = [
      origIdStr,
      escapeHtml(q.chapter),
      escapeHtml(q.subtopic),
      escapeHtml(q.dellas || q.chapter),
      formatQuestionHtml(q),
      formatPharmaHtml(opts[0] || '', { glossary: false }),
      formatPharmaHtml(opts[1] || '', { glossary: false }),
      formatPharmaHtml(opts[2] || '', { glossary: false }),
      formatPharmaHtml(opts[3] || '', { glossary: false }),
      formatPharmaHtml(opts[4] || '', { glossary: false }),
      String(q.correct),
      q.solutionLetter || LETTERS[q.correct] || '',
      formatPharmaHtml(correctText),
      SOLUTION_FORMULAS[q.id]
        ? formatExplanationHtml(q)
        : formatPharmaHtml(q.explanation || '').replace(/\n/g, '<br>'),
      uncertainNote ? formatPharmaHtml(uncertainNote) : '',
      formatPharmaHtml((q.drugs || []).join(', ')),
      diagramHtml,
    ];

    const tagSet = new Set([slugTag(q.dellas || q.chapter), slugTag(q.subtopic)]);
    for (const ex of q.exams || []) {
      tagSet.add(`pruefung::${slugTag(ex)}`);
    }
    if (q.uncertain) tagSet.add('loesung_unsicher');
    if (Array.isArray(q.statements)) tagSet.add('k_typ');
    for (const d of (q.drugs || []).slice(0, 6)) {
      tagSet.add(`wirkstoff::${slugTag(d)}`);
    }
    const tagsStr = ` ${[...tagSet].filter(Boolean).join(' ')} `;

    insertNote.run(
      nid,
      guid,
      modelId,
      nowSec,
      -1,
      tagsStr,
      fields.join('\x1f'),
      origIdStr,
      ankiChecksum(origIdStr),
      0,
      ''
    );

    insertCard.run(
      cid,
      nid,
      did,
      0,
      nowSec,
      -1,
      0, // type: new
      0, // queue: new
      idx + 1, // due order
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      '{}'
    );
  });
  db.exec('COMMIT');
  db.close();

  const dbBuf = fs.readFileSync(tmpDb);
  const zipBuf = createZipBuffer([
    { name: 'collection.anki2', data: dbBuf },
    { name: 'media', data: Buffer.from('{}', 'utf8') },
  ]);

  fs.writeFileSync(outApkg, zipBuf);
  fs.unlinkSync(tmpDb);

  console.log(`Anki deck generated: ${outApkg}`);
  console.log(`  Cards:        ${orderedQuestions.length}`);
  console.log(`  Exam decks:   ${examDeckCount}`);
  console.log(`  Dellas decks: ${chapterDeckCount}`);
  console.log(`  Size:         ${(zipBuf.length / 1024).toFixed(1)} KB`);
}

// Clean up legacy separate 5th-semester deck if still present
const legacy5SemApkg = path.join(OUT_DIR, 'pharma_5semester_anki.apkg');
if (fs.existsSync(legacy5SemApkg)) {
  fs.unlinkSync(legacy5SemApkg);
}

buildApkg({
  outFilename: 'pharma_gesamt_anki.apkg',
  parentDeckName: 'Pharma (MLU Halle)',
  modelId: 1766790100002,
  modelName: 'Pharma Kreuztrainer (MLU Halle)',
  parentDeckId: 1766790300000,
  guidPrefix: 'pharma_gesamt_mlu',
  desc: 'Alle 1.085 bereinigten Pharmakologie-Übungsfragen (Hauptsammlung, Dosierungen & Wechselwirkungen; MLU Halle / Dellas) – gegliedert in Klausur-Unterdecks (01 Allg. Pharma 5. Sem., 02–07 Modulklausuren, 08 ZNS/Weitere) und Dellas-Kapitel als Unter-Unterdecks, inkl. pruefung::*-Tags für Mehrfach-Kapitel.',
  filterFn: () => true,
});
