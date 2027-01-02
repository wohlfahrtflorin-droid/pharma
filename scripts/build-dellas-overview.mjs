import fs from 'node:fs';
import path from 'node:path';
import {
  DIAGRAMS,
  DIAGRAM_META,
  formatPharmaHtml,
  applyGermanTypography,
  escapeHtml,
  getDrugInfo,
} from '../public/diagrams.js';

const ROOT = process.cwd();
const OUT_FILE = path.join(ROOT, 'dellas_uebersicht.html');

// Complete Claudia Dellas "Kurzlehrbuch Pharmakologie" chapter catalog (Kap. 01–46)
const DELLAS_CHAPTERS = [
  // Teil I – Allgemeine Pharmakologie (Kap. 01–25)
  { code: '01',   part: 1, title: 'Grundlagen der Pharmakologie' },
  { code: '02',   part: 1, title: 'Vegetatives Nervensystem' },
  { code: '03',   part: 1, title: 'Renin-Angiotensin-Aldosteron-System' },
  { code: '04',   part: 1, title: 'Gefäßwirksame Pharmaka' },
  { code: '05',   part: 1, title: 'Antiarrhythmika' },
  { code: '06',   part: 1, title: 'Arzneimittel im Gerinnungssystem' },
  { code: '07',   part: 1, title: 'Diuretika' },
  { code: '08',   part: 1, title: 'Hypothalamische & hypophysäre Hormone' },
  { code: '09.2', part: 1, title: 'Glukokortikoide (inkl. 9.3 Mineralokortikoide)' },
  { code: '09.4', part: 1, title: 'Sexualhormone (Steroidhormone)' },
  { code: '10',   part: 1, title: 'Gewebehormone (Histamin, Serotonin & Eikosanoide)' },
  { code: '11',   part: 1, title: 'Pankreashormone & Antidiabetika' },
  { code: '12.2', part: 1, title: 'Schilddrüsenhormone & Thyreostatika' },
  { code: '12.4', part: 1, title: 'Kalzium- & Knochenstoffwechsel' },
  { code: '13',   part: 1, title: 'Lipid- & Harnsäuresenker' },
  { code: '14',   part: 1, title: 'Pharmaka bei Lungenerkrankungen' },
  { code: '15',   part: 1, title: 'Magen- & Darmfunktion' },
  { code: '16',   part: 1, title: 'Analgetika' },
  { code: '17',   part: 1, title: 'Anästhetika' },
  { code: '18',   part: 1, title: 'Sedativa & Hypnotika' },
  { code: '19',   part: 1, title: 'Neuroleptika (Antipsychotika) & Lithiumsalze' },
  { code: '20',   part: 1, title: 'Antidepressiva & Antidementiva' },
  { code: '21',   part: 1, title: 'Antikonvulsiva (Anfallssuppressiva)' },
  { code: '22',   part: 1, title: 'Antiparkinsonmittel' },
  { code: '23',   part: 1, title: 'Antimikrobielle Substanzen' },
  { code: '24',   part: 1, title: 'Zytostatika' },
  { code: '25',   part: 1, title: 'Immunsystem & Immunsuppressiva' },

  // Teil II – Spezielle Pharmakologie (Kap. 26–46)
  { code: '26',   part: 2, title: 'Blutdrucktherapie' },
  { code: '27',   part: 2, title: 'Therapie der Herzinsuffizienz' },
  { code: '28',   part: 2, title: 'Therapie der koronaren Herzkrankheit' },
  { code: '29',   part: 2, title: 'Antithrombotische & thrombolytische Therapie' },
  { code: '30',   part: 2, title: 'Therapie von Herzrhythmusstörungen' },
  { code: '31',   part: 2, title: 'Wasser-, Elektrolyt- & Säure-Basen-Haushalt' },
  { code: '32',   part: 2, title: 'Therapie von Anämien' },
  { code: '33',   part: 2, title: 'Therapie von Atemwegserkrankungen' },
  { code: '34',   part: 2, title: 'Therapie von Erkrankungen im GI-Trakt' },
  { code: '35',   part: 2, title: 'Therapie von Schilddrüsenerkrankungen' },
  { code: '36',   part: 2, title: 'Therapie der Osteoporose' },
  { code: '37',   part: 2, title: 'Therapie des Diabetes mellitus' },
  { code: '38',   part: 2, title: 'Therapie von Hyperlipoproteinämien & Gicht' },
  { code: '39',   part: 2, title: 'Praktische Schmerztherapie' },
  { code: '40',   part: 2, title: 'Therapie rheumatischer Erkrankungen' },
  { code: '41',   part: 2, title: 'Antimikrobielle Therapie' },
  { code: '42',   part: 2, title: 'Therapie neurologischer Erkrankungen' },
  { code: '43',   part: 2, title: 'Therapie psychiatrischer Erkrankungen' },
  { code: '44',   part: 2, title: 'Therapie von Haut- & Augenerkrankungen' },
  { code: '45',   part: 2, title: 'Gynäkologie, Urologie & Anästhesie' },
  { code: '46',   part: 2, title: 'Therapie von Vergiftungen' },
];

function parseChapterCodes(chaptersStr) {
  const matches = String(chaptersStr || '').match(/\d+(?:\.\d+)?/g) || [];
  return matches.map((m) => (m.includes('.') ? m.padStart(4, '0') : m.padStart(2, '0')));
}

// Enrich .ov-drug[data-drug] elements inside diagram HTML with title/data-full tooltips
function enrichDrugTooltips(html) {
  return html.replace(/<([a-z]+)\b([^>]*\bclass="[^"]*\bov-drug\b[^"]*"[^>]*)>/gi, (full, tag, attrs) => {
    if (/\bdata-full=/.test(attrs)) return full;
    const drugMatch = attrs.match(/\bdata-drug="([^"]+)"/i);
    if (!drugMatch) return full;
    const primaryDrug = drugMatch[1].split('|')[0].trim();
    const info = getDrugInfo(primaryDrug);
    if (!info) return full;
    const esc = escapeHtml(info);
    return `<${tag}${attrs} data-glossary-tip="1" data-kind="drug" data-full="${esc}" title="${esc}">`;
  });
}

// Group diagrams by primary chapter, and collect cross-references for secondary chapters
const primaryByChapter = new Map();
const refsByChapter = new Map();

for (const ch of DELLAS_CHAPTERS) {
  primaryByChapter.set(ch.code, []);
  refsByChapter.set(ch.code, []);
}

const allEntries = Object.keys(DIAGRAM_META)
  .filter((id) => Boolean(DIAGRAMS[id]))
  .map((id) => {
    const def = DIAGRAMS[id];
    const meta = DIAGRAM_META[id];
    const codes = parseChapterCodes(meta.chapters);
    const primaryCode = codes[0] || '01';
    const secondaryCodes = codes.slice(1);
    const isSvg = /<svg\b/i.test(def.svg || '');
    const kindLabel = meta.kind || (meta.category === 'formula'
      ? (isSvg ? 'Diagramm' : 'Formeln')
      : meta.category === 'mechanism'
        ? (isSvg ? 'Schema' : 'Tabelle')
        : 'Tabelle');
    return {
      id,
      def,
      meta,
      codes,
      primaryCode,
      secondaryCodes,
      isSvg,
      kindLabel,
    };
  });

for (const entry of allEntries) {
  if (!primaryByChapter.has(entry.primaryCode)) {
    primaryByChapter.set(entry.primaryCode, []);
  }
  primaryByChapter.get(entry.primaryCode).push(entry);

  for (const sec of entry.secondaryCodes) {
    if (refsByChapter.has(sec)) {
      refsByChapter.get(sec).push(entry);
    }
  }
}

// Chapters that have either primary diagrams or cross-references
const activeChapters = DELLAS_CHAPTERS.filter(
  (ch) => (primaryByChapter.get(ch.code)?.length || 0) > 0 || (refsByChapter.get(ch.code)?.length || 0) > 0
);

const part1Chapters = activeChapters.filter((c) => c.part === 1);
const part2Chapters = activeChapters.filter((c) => c.part === 2);

const CHEVRON_SVG = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>';

function renderTocGroup(partId, partTitle, chapters) {
  const items = chapters
    .map((ch) => {
      const prims = primaryByChapter.get(ch.code) || [];
      const refs = refsByChapter.get(ch.code) || [];
      const slug = ch.code.replace('.', '-');
      const hasChildren = prims.length > 1;
      const isRefOnly = prims.length === 0 && refs.length > 0;
      const fullTitle = `Kap. ${ch.code} – ${ch.title}`;

      const toggleBtn = hasChildren
        ? `<button type="button" class="toc-chevron" aria-expanded="false" aria-label="Unterpunkte für Kapitel ${escapeHtml(ch.code)} umschalten">${CHEVRON_SVG}</button>`
        : '<span class="toc-chevron-spacer" aria-hidden="true"></span>';

      const refMark = isRefOnly
        ? '<span class="toc-ref-mark" title="Verweise auf Teil I">↗</span>'
        : '';

      const childrenHtml = hasChildren
        ? `<ul class="toc-sublist" hidden>
            ${prims
              .map(
                (entry) => `<li data-toc-diag="${escapeHtml(entry.id)}">
                  <a class="toc-sublink" href="#diag-${escapeHtml(entry.id)}" data-target="diag-${escapeHtml(entry.id)}" title="${escapeHtml(entry.meta.shortTitle)}">
                    ${escapeHtml(entry.meta.shortTitle)}
                  </a>
                </li>`
              )
              .join('\n')}
          </ul>`
        : '';

      return `<li class="toc-item${isRefOnly ? ' is-ref-only' : ''}" data-toc-chapter="${escapeHtml(ch.code)}">
        <div class="toc-row">
          ${toggleBtn}
          <a class="toc-link" href="#kap-${slug}" data-target="kap-${slug}" title="${escapeHtml(fullTitle)}">
            <span class="toc-code">${escapeHtml(ch.code)}</span>
            <span class="toc-label">${escapeHtml(ch.title)}</span>
            ${refMark}
          </a>
        </div>
        ${childrenHtml}
      </li>`;
    })
    .join('\n');

  return `<details class="toc-part" data-part="${partId}" open>
    <summary class="toc-part-head">
      <span class="toc-part-chevron">${CHEVRON_SVG}</span>
      <span>${escapeHtml(partTitle)}</span>
    </summary>
    <ul class="toc-list">
      ${items}
    </ul>
  </details>`;
}

function renderDiagramBlock(entry) {
  const enrichedBody = applyGermanTypography(enrichDrugTooltips(entry.def.svg || ''));
  const captionHtml = entry.def.caption && entry.def.caption.trim()
    ? `<div class="diag-caption">${applyGermanTypography(formatPharmaHtml(entry.def.caption))}</div>`
    : '';

  return `<article class="doc-block" id="diag-${escapeHtml(entry.id)}" data-id="${escapeHtml(entry.id)}" data-chapters="${escapeHtml(entry.codes.join(' '))}">
    <header class="doc-block-head">
      <h3 class="doc-block-title">${formatPharmaHtml(entry.def.title)}</h3>
      <span class="doc-block-meta">${escapeHtml(entry.kindLabel)} · ${escapeHtml(entry.meta.chapters)}</span>
    </header>
    <div class="diag-body">
      ${enrichedBody}
      ${captionHtml}
    </div>
  </article>`;
}

function renderChapterPage(ch) {
  const prims = primaryByChapter.get(ch.code) || [];
  const refs = refsByChapter.get(ch.code) || [];
  const slug = ch.code.replace('.', '-');
  const firstBlockHtml = prims.length > 0 ? renderDiagramBlock(prims[0]) : '';
  const restBlocksHtml = prims.slice(1).map(renderDiagramBlock).join('\n');

  const refsHtml = refs.length > 0
    ? `<div class="doc-refs">
        <span class="doc-refs-label">Siehe auch (Teil I):</span>
        <div class="doc-refs-list">
          ${refs
            .map(
              (r) =>
                `<a class="doc-ref-link" href="#diag-${escapeHtml(r.id)}" data-ref-id="${escapeHtml(r.id)}">↗ ${formatPharmaHtml(r.meta.shortTitle, { glossary: false })} <span class="doc-ref-chap">(${escapeHtml(r.meta.chapters)})</span></a>`
            )
            .join('')}
        </div>
      </div>`
    : '';

  const headHtml = `<header class="doc-page-head">
      <span class="doc-page-num">Kapitel ${escapeHtml(ch.code)}</span>
      <h2 class="doc-page-title">${escapeHtml(ch.title)}</h2>
    </header>`;

  const pageClasses = ['doc-page'];
  if (prims.length === 0) pageClasses.push('is-ref-page');
  if (prims.length === 1) pageClasses.push('is-single-block');

  const contentHtml = firstBlockHtml
    ? `<div class="doc-page-lead">
        ${headHtml}
        ${firstBlockHtml}
      </div>
      ${restBlocksHtml ? `<div class="doc-blocks">${restBlocksHtml}</div>` : ''}`
    : headHtml;

  return `<section class="${pageClasses.join(' ')}" id="kap-${slug}" data-chapter="${escapeHtml(ch.code)}" data-part="${ch.part}">
    ${contentHtml}
    ${refsHtml}
  </section>`;
}

const html = `<!DOCTYPE html>
<html lang="de" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dellas Pharmakologie – Übersicht</title>
  <style>
:root {
  --reader-bg: #e9ecf1;
  --toolbar-bg: #f7f8fa;
  --sidebar-bg: #f8f9fb;
  --surface: #ffffff;
  --surface-alt: #f5f7fa;
  --surface-hover: #edf1f7;
  --text: #18212f;
  --text-muted: #5c687c;
  --border: #d9e0ea;
  --border-subtle: #e7ecf3;
  --primary: #1d5bb8;
  --primary-hover: #174996;
  --primary-light: #e7f0fd;
  --success: #157a4c;
  --success-bg: #e7f7ef;
  --success-border: #8ad6b1;
  --danger: #b42318;
  --danger-bg: #fef0ef;
  --warning: #b54708;
  --warning-bg: #fff8e6;
  --study: #0f766e;
  --study-bg: #e6f7f5;
  --toolbar-h: 46px;
  --sidebar-w: 288px;
  --page-shadow: 0 1px 3px rgba(15, 23, 42, 0.08), 0 4px 14px rgba(15, 23, 42, 0.04);
  --shadow-lg: 0 10px 28px rgba(15, 23, 42, 0.16);
  --font-math: "STIX Two Math", "Cambria Math", "Latin Modern Math", "Libertinus Math", "Times New Roman", Georgia, serif;
}

[data-theme="dark"] {
  --reader-bg: #111621;
  --toolbar-bg: #182030;
  --sidebar-bg: #151c2a;
  --surface: #1b2436;
  --surface-alt: #222d42;
  --surface-hover: #29364f;
  --text: #e8eef7;
  --text-muted: #93a4bd;
  --border: #2c3a54;
  --border-subtle: #25324a;
  --primary: #5c9bff;
  --primary-hover: #79adff;
  --primary-light: #1e3152;
  --success: #34d399;
  --success-bg: #0e2c22;
  --success-border: #1e6b4f;
  --danger: #f87171;
  --danger-bg: #35181a;
  --warning: #fbbf24;
  --warning-bg: #32250b;
  --study: #2dd4bf;
  --study-bg: #0f2c2a;
  --page-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
  --shadow-lg: 0 14px 36px rgba(0, 0, 0, 0.55);
}

* { box-sizing: border-box; margin: 0; padding: 0; }
[hidden] { display: none !important; }

html, body {
  height: 100%;
  overflow: hidden;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
  background: var(--reader-bg);
  color: var(--text);
  line-height: 1.5;
  display: flex;
  flex-direction: column;
}

sub, sup { font-size: 0.72em; line-height: 0; position: relative; vertical-align: baseline; }
sup { top: -0.44em; }
sub { bottom: -0.22em; }
.chem-sc { font-size: 0.78em; letter-spacing: 0.02em; }
.chem-it { font-style: italic; }
.math-inline { font-family: var(--font-math); font-size: 1.04em; font-style: normal; }
.pk-var { font-style: italic; padding-right: 0.04em; }
.pk-op { display: inline-block; margin: 0 0.5em; }

/* Slim PDF-Reader Toolbar */
.toolbar {
  height: var(--toolbar-h);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0 0.75rem;
  background: var(--toolbar-bg);
  border-bottom: 1px solid var(--border);
  z-index: 40;
  user-select: none;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
}

.toolbar-sep {
  width: 1px;
  height: 20px;
  background: var(--border);
  margin: 0 0.15rem;
  flex-shrink: 0;
}

.doc-title {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.doc-subtitle {
  font-size: 0.76rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.icon-btn {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
}

.icon-btn:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.icon-btn[aria-pressed="true"],
.icon-btn[aria-expanded="true"] {
  background: var(--primary-light);
  color: var(--primary);
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  width: 230px;
  max-width: 42vw;
}

.search-icon {
  position: absolute;
  left: 0.55rem;
  color: var(--text-muted);
  pointer-events: none;
  display: inline-flex;
}

.search-input {
  width: 100%;
  height: 30px;
  padding: 0 3.6rem 0 1.85rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: var(--text);
  font-size: 0.8rem;
  outline: none;
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}

.search-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 18%, transparent);
}

.search-input::placeholder {
  color: var(--text-muted);
}

.search-meta {
  position: absolute;
  right: 1.55rem;
  font-size: 0.7rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.search-clear {
  position: absolute;
  right: 0.25rem;
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.9rem;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.search-clear:hover {
  background: var(--surface-hover);
  color: var(--text);
}

/* Split Reader Body */
.reader-body {
  flex: 1;
  min-height: 0;
  display: flex;
  position: relative;
  overflow: hidden;
}

/* Left Collapsible Sidebar (TOC / Bookmarks) */
.sidebar {
  width: var(--sidebar-w);
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--border);
  overflow: hidden;
  transition: margin-left 0.2s ease, opacity 0.18s ease;
  z-index: 30;
}

body.sidebar-collapsed .sidebar {
  margin-left: calc(var(--sidebar-w) * -1);
  opacity: 0;
  pointer-events: none;
}

.sidebar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.65rem 0.7rem 0.55rem 0.9rem;
  border-bottom: 1px solid var(--border-subtle);
  flex-shrink: 0;
}

.sidebar-title {
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.sidebar-close {
  width: 26px;
  height: 26px;
}

.toc-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 0.45rem 0.5rem 1.25rem;
  scrollbar-width: thin;
}

.toc-part {
  margin-bottom: 0.55rem;
}

.toc-part:last-child {
  margin-bottom: 0;
}

.toc-part-head {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.38rem 0.45rem;
  border-radius: 6px;
  font-size: 0.73rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.03em;
  cursor: pointer;
  user-select: none;
}

.toc-part-head::-webkit-details-marker { display: none; }
.toc-part-head::marker { display: none; content: ''; }

.toc-part-head:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.toc-part-chevron {
  display: inline-flex;
  transition: transform 0.15s ease;
  flex-shrink: 0;
}

.toc-part[open] > .toc-part-head .toc-part-chevron {
  transform: rotate(90deg);
}

.toc-list,
.toc-sublist {
  list-style: none;
}

.toc-list {
  margin-top: 0.12rem;
}

.toc-row {
  display: flex;
  align-items: center;
  gap: 0.1rem;
}

.toc-chevron,
.toc-chevron-spacer {
  width: 20px;
  height: 24px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.toc-chevron {
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease, transform 0.15s ease;
}

.toc-chevron:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.toc-chevron[aria-expanded="true"] svg {
  transform: rotate(90deg);
}

.toc-chevron svg {
  transition: transform 0.15s ease;
}

.toc-link {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  padding: 0.3rem 0.5rem 0.3rem 0.35rem;
  border-radius: 6px;
  text-decoration: none;
  color: var(--text);
  font-size: 0.8rem;
  line-height: 1.35;
  transition: background 0.12s ease, color 0.12s ease;
}

.toc-item.is-ref-only .toc-link {
  color: var(--text-muted);
}

.toc-link:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.toc-link.is-active {
  background: var(--primary-light);
  color: var(--primary);
  font-weight: 600;
}

.toc-code {
  flex-shrink: 0;
  min-width: 1.75rem;
  font-size: 0.72rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
}

.toc-link.is-active .toc-code {
  color: var(--primary);
}

.toc-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toc-ref-mark {
  margin-left: auto;
  flex-shrink: 0;
  font-size: 0.72rem;
  color: var(--text-muted);
  opacity: 0.75;
}

.toc-sublist {
  margin: 0.08rem 0 0.28rem 1.35rem;
  padding-left: 0.55rem;
  border-left: 1px solid var(--border);
}

.toc-sublink {
  display: block;
  padding: 0.24rem 0.45rem;
  border-radius: 5px;
  text-decoration: none;
  color: var(--text-muted);
  font-size: 0.76rem;
  line-height: 1.32;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background 0.12s ease, color 0.12s ease;
}

.toc-sublink:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.toc-sublink.is-active {
  background: var(--primary-light);
  color: var(--primary);
  font-weight: 600;
}

.sidebar-backdrop {
  display: none;
}

/* Document Viewport (PDF Canvas) */
.doc-viewport {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  scroll-behavior: smooth;
  padding: 1.5rem 1.75rem 3.5rem;
}

.doc-canvas {
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.part-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.2rem 0.1rem;
  color: var(--text-muted);
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.part-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}

/* Paper Page per Chapter */
.doc-page {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  box-shadow: var(--page-shadow);
  padding: 1.65rem 1.9rem 1.75rem;
  scroll-margin-top: 1.25rem;
}

.doc-page.is-ref-page {
  padding: 1.1rem 1.9rem 1.2rem;
}

.doc-page-head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.25rem 0.7rem;
  padding-bottom: 0.7rem;
  border-bottom: 1px solid var(--border);
}

.doc-page.is-ref-page .doc-page-head {
  padding-bottom: 0.5rem;
  border-bottom-color: var(--border-subtle);
}

.doc-page-num {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--primary);
  font-variant-numeric: tabular-nums;
}

.doc-page-title {
  font-size: 1.16rem;
  font-weight: 700;
  color: var(--text);
  letter-spacing: -0.01em;
  line-height: 1.3;
}

.doc-blocks {
  display: flex;
  flex-direction: column;
}

.doc-block {
  padding-top: 1.2rem;
  scroll-margin-top: 1.25rem;
  border-radius: 6px;
  transition: background-color 0.35s ease;
}

.doc-block + .doc-block,
.doc-page-lead + .doc-blocks > .doc-block:first-child {
  margin-top: 1.35rem;
  border-top: 1px solid var(--border-subtle);
}

.doc-page-lead:has(> .doc-block[hidden]) + .doc-blocks > .doc-block:first-child {
  margin-top: 0;
  border-top: none;
}

.doc-block.is-flash {
  background: color-mix(in srgb, var(--primary-light) 45%, transparent);
}

.doc-block-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.3rem 0.8rem;
  margin-bottom: 0.75rem;
}

.doc-block-title {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--text);
  line-height: 1.35;
}

.doc-block-meta {
  font-size: 0.73rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.doc-refs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.6rem;
  margin-top: 0.9rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border-subtle);
  font-size: 0.79rem;
}

.doc-page.is-ref-page .doc-refs {
  margin-top: 0.65rem;
  padding-top: 0;
  border-top: none;
}

.doc-refs-label {
  color: var(--text-muted);
  font-weight: 600;
}

.doc-refs-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 0.75rem;
}

.doc-ref-link {
  color: var(--primary);
  text-decoration: none;
  font-weight: 500;
}

.doc-ref-link:hover {
  text-decoration: underline;
}

.doc-ref-chap {
  color: var(--text-muted);
  font-weight: 400;
}

.empty-notice {
  text-align: center;
  padding: 2.5rem 1.25rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-muted);
  font-size: 0.88rem;
}

/* Diagram / Formula / Matrix CSS */
.diag-body {
  container-type: inline-size;
  container-name: diagbody;
}

.diag-caption {
  font-size: 0.81rem;
  color: var(--text-muted);
  margin-top: 0.65rem;
  line-height: 1.5;
}

.ph-svg {
  width: 100%;
  height: auto;
  display: block;
  font-family: inherit;
  --svg-fs-body: 11.5px;
  --svg-fs-head: 10.8px;
  --svg-fs-sub: 10.3px;
  --svg-fs-badge: 9.6px;
  font-size: var(--svg-fs-body);
}

@container diagbody (min-width: 660px) {
  .ph-svg {
    --svg-fs-body: 11.8px;
    --svg-fs-head: 11.1px;
    --svg-fs-sub: 10.6px;
    --svg-fs-badge: 9.9px;
  }
}

@container diagbody (min-width: 760px) {
  .ph-svg {
    --svg-fs-body: 10.7px;
    --svg-fs-head: 10.0px;
    --svg-fs-sub: 9.6px;
    --svg-fs-badge: 8.9px;
  }
}

@container diagbody (min-width: 860px) {
  .ph-svg {
    --svg-fs-body: 9.5px;
    --svg-fs-head: 8.9px;
    --svg-fs-sub: 8.5px;
    --svg-fs-badge: 7.9px;
  }
}

@container diagbody (min-width: 980px) {
  .ph-svg {
    --svg-fs-body: 8.5px;
    --svg-fs-head: 8.0px;
    --svg-fs-sub: 7.7px;
    --svg-fs-badge: 7.1px;
  }
}

.ph-svg line,
.ph-svg rect,
.ph-svg circle,
.ph-svg path:not(.svg-tubule-outer):not(.svg-tubule-inner) {
  vector-effect: non-scaling-stroke;
}

.svg-axis { stroke: var(--text-muted); stroke-width: 0.95; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.svg-grid { stroke: var(--border); stroke-width: 0.75; stroke-dasharray: 4 4; }
.svg-grid-strong { stroke: var(--border); stroke-width: 0.85; stroke-dasharray: 5 3; }
.svg-drop-muted { stroke: var(--text-muted); stroke-width: 0.75; stroke-dasharray: 3 3; opacity: 0.65; }
.svg-drop-primary { stroke: var(--primary); stroke-width: 0.85; stroke-dasharray: 3 3; }
.svg-arrow-muted { stroke: var(--text-muted); stroke-width: 0.95; }
.svg-fill-muted { fill: var(--text-muted); }
.svg-fill-text { fill: var(--text); }
.svg-fill-success { fill: var(--success); }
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
.svg-badge-num { fill: var(--surface); font-size: var(--svg-fs-badge); font-weight: 700; }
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
.svg-row.is-match .svg-card {
  fill: color-mix(in srgb, var(--primary-light) 52%, var(--surface));
  stroke: color-mix(in srgb, var(--primary) 45%, var(--border));
}
.svg-row.is-match .svg-row-bg {
  fill: color-mix(in srgb, var(--primary-light) 52%, var(--surface));
}
.svg-row.is-match .svg-row-accent { fill: var(--primary); }
.svg-row.is-match .svg-row-matchbar { opacity: 1; }
.svg-row.is-match .svg-divider { stroke: color-mix(in srgb, var(--primary) 28%, var(--border)); }
.svg-row.is-match .svg-num-ring { fill: var(--primary-light); stroke: var(--primary); }
.svg-row.is-match .svg-num-txt { fill: var(--primary); }
.svg-site.is-match .svg-num-ring { fill: var(--primary); stroke: var(--surface); stroke-width: 1.2; }
.svg-site.is-match .svg-num-txt { fill: var(--surface); }
tspan.ov-drug.is-match { fill: var(--primary); font-weight: 700; }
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
.svg-mini.svg-math,
.svg-axis-title.svg-math,
.svg-lbl-primary.svg-math,
.svg-lbl-success.svg-math,
.svg-lbl-warn.svg-math,
.svg-lbl-danger.svg-math { font-size: calc(var(--svg-fs-sub) * 1.04); }
.svg-lbl.svg-math,
.svg-lbl-bold.svg-math { font-size: calc(var(--svg-fs-body) * 1.04); }
.svg-var { font-style: italic; }
.svg-sub, .svg-sup { font-size: 72%; }

/* PK Formula Cards */
.pk-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.65rem;
}

.pk-card {
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0.72rem 0.82rem;
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
}

.pk-grid .pk-card { background: var(--surface); }
.pk-title { font-size: 0.8rem; font-weight: 700; line-height: 1.25; color: var(--text); }
.pk-primary { color: var(--primary); }
.pk-success { color: var(--success); }
.pk-warn { color: var(--warning); }
.ov-danger { color: var(--danger); }

.ov-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.ov-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 0.68rem 0.82rem;
  display: flex;
  flex-direction: column;
  gap: 0.36rem;
}

.ov-title { font-size: 0.8rem; font-weight: 700; line-height: 1.25; }
.ov-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.24rem; font-size: 0.82rem; line-height: 1.42; color: var(--text); }
.ov-drug { font-weight: 600; cursor: help; }
.ov-drug.is-match {
  display: inline-block;
  padding: 0 0.32rem;
  border-radius: 5px;
  background: var(--primary-light);
  color: var(--primary);
  font-weight: 700;
}

.ov-matrix-wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
}

.ov-matrix {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
  line-height: 1.38;
  color: var(--text);
}

.ov-matrix th,
.ov-matrix td {
  padding: 0.38rem 0.6rem;
  border-bottom: 1px solid var(--border);
  border-right: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}

.ov-matrix th:first-child { padding-left: 0.78rem; }
.ov-matrix th:last-child, .ov-matrix td:last-child { border-right: none; }
.ov-matrix tbody tr:last-child th, .ov-matrix tbody tr:last-child td { border-bottom: none; }
.ov-matrix thead th { background: var(--surface-alt); font-size: 0.75rem; font-weight: 700; white-space: nowrap; }
.ov-matrix tbody th { background: var(--surface-alt); font-weight: 600; width: 30%; min-width: 185px; }
.ov-matrix tbody td { width: 35%; min-width: 160px; }
.ov-matrix.is-group tbody th { width: 38%; min-width: 175px; }
.ov-matrix.is-group tbody td:nth-of-type(1) { width: 62%; min-width: 190px; }
.ov-matrix tr.ov-row-group th, .ov-matrix tr.ov-row-group td { border-top: 2px solid var(--border); }

.ov-matrix tbody tr:has(.ov-drug.is-match) th {
  background: color-mix(in srgb, var(--primary-light) 55%, var(--surface-alt));
  box-shadow: inset 3px 0 0 var(--primary);
}
.ov-matrix tbody tr:has(.ov-drug.is-match) td {
  background: color-mix(in srgb, var(--primary-light) 28%, var(--surface));
}
.ov-card:has(.ov-drug.is-match) {
  border-color: color-mix(in srgb, var(--primary) 45%, var(--border));
  box-shadow: inset 3px 0 0 var(--primary);
}

.ov-rowhead { display: grid; grid-template-columns: 4.5rem 1fr; align-items: center; gap: 0.5rem; }
.ov-stack { display: flex; flex-direction: column; align-items: flex-start; gap: 0.2rem; }
.ov-stack-head { display: flex; flex-direction: column; align-items: flex-start; gap: 0.2rem; font-weight: 700; font-size: 0.8rem; line-height: 1.25; color: var(--text); }
.ov-rec { display: flex; flex-direction: column; align-items: flex-start; gap: 0.18rem; font-weight: 700; font-size: 0.81rem; white-space: nowrap; }
.ov-sub { font-size: 0.72rem; font-weight: 400; color: var(--text-muted); line-height: 1.3; }
.ov-badge {
  display: inline-block;
  margin-left: calc(-0.42rem - 1px);
  padding: 0.04rem 0.42rem;
  border-radius: 999px;
  background: var(--surface);
  color: var(--text-muted);
  border: 1px solid var(--border);
  font-size: 0.67rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  line-height: 1.35;
  white-space: nowrap;
}
.ov-cell-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.16rem; }
.ov-note {
  padding: 0.48rem 0.85rem;
  border-top: 1px solid var(--border);
  background: var(--surface-alt);
  font-size: 0.77rem;
  line-height: 1.42;
  color: var(--text-muted);
}
.ov-note strong { color: var(--text); }
.ov-note:has(.ov-drug.is-match) {
  background: color-mix(in srgb, var(--primary-light) 45%, var(--surface-alt));
  box-shadow: inset 3px 0 0 var(--primary);
}
.ov-muted { color: var(--text-muted); font-style: italic; }
.ov-flag {
  display: inline-block;
  padding: 0.02rem 0.34rem;
  margin-left: 0.14rem;
  border-radius: 4px;
  font-size: 0.67rem;
  font-weight: 700;
  line-height: 1.32;
  vertical-align: 0.04em;
  white-space: nowrap;
}
.ov-flag-old {
  background: var(--warning-bg);
  color: var(--warning);
  border: 1px solid color-mix(in srgb, var(--warning) 28%, transparent);
}
.ov-flag-new {
  background: var(--study-bg);
  color: var(--study);
  border: 1px solid color-mix(in srgb, var(--study) 28%, transparent);
}

.pk-eq {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.22rem;
  font-family: var(--font-math);
  font-size: 1.04rem;
  font-weight: 400;
  font-variant-numeric: lining-nums tabular-nums;
  letter-spacing: 0.01em;
  color: var(--text);
  min-height: 2.4rem;
  line-height: 1.28;
}
.pk-eq > .pk-op { margin: 0 0.34rem; }
.pk-frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 0.14rem; font-size: 0.92em; line-height: 1.16; }
.pk-num { padding: 0 0.34rem 0.16rem; border-bottom: 1.15px solid currentColor; text-align: center; }
.pk-den { padding: 0.16rem 0.34rem 0; text-align: center; }
.pk-qty { display: inline-flex; align-items: center; gap: 0.16em; vertical-align: middle; white-space: nowrap; }
.pk-unit-frac { font-style: normal; font-size: 0.78em; line-height: 1.08; margin: 0 0.04em; }
.pk-unit-frac > .pk-num { padding: 0 0.18em 0.09em; border-bottom-width: 1px; }
.pk-unit-frac > .pk-den { padding: 0.09em 0.18em 0; }
.pk-frac .pk-unit-frac { font-size: 0.82em; }
.pk-num:has(.pk-unit-frac) { padding-bottom: 0.24rem; }
.pk-den:has(.pk-unit-frac) { padding-top: 0.24rem; }
.pk-note { font-size: 0.72rem; color: var(--text-muted); line-height: 1.38; }

/* Glossary tooltips */
abbr.ph-abbr {
  text-decoration: none;
  border-bottom: 1px dotted color-mix(in srgb, currentColor 48%, transparent);
  cursor: help;
  border-radius: 2px;
}
abbr.ph-abbr:hover { background: color-mix(in srgb, var(--primary) 13%, transparent); border-bottom-color: currentColor; }
abbr.ph-drug { border-bottom-color: color-mix(in srgb, var(--primary) 58%, transparent); }

.abbr-tooltip {
  position: fixed;
  z-index: 120;
  max-width: min(360px, calc(100vw - 16px));
  padding: 0.48rem 0.72rem;
  border-radius: 6px;
  background: var(--text);
  color: var(--surface);
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.42;
  box-shadow: var(--shadow-lg);
  pointer-events: none;
  word-wrap: break-word;
}

/* Mobile / narrow screens: slide-over drawer sidebar */
@media (max-width: 900px) {
  .doc-subtitle { display: none; }
  .doc-viewport { padding: 1rem 0.85rem 2.5rem; }
  .doc-page { padding: 1.15rem 1.1rem 1.25rem; }
  .doc-page.is-ref-page { padding: 0.9rem 1.1rem 1rem; }

  .sidebar {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    width: min(300px, 84vw);
    margin-left: 0 !important;
    box-shadow: var(--shadow-lg);
    transform: translateX(0);
    transition: transform 0.2s ease;
  }

  body.sidebar-collapsed .sidebar {
    transform: translateX(-105%);
    opacity: 1;
    pointer-events: none;
  }

  .sidebar-backdrop {
    display: block;
    position: absolute;
    inset: 0;
    background: rgba(15, 23, 42, 0.35);
    z-index: 25;
    opacity: 1;
    transition: opacity 0.2s ease;
  }

  body.sidebar-collapsed .sidebar-backdrop {
    opacity: 0;
    pointer-events: none;
  }
}

@media (max-width: 780px) {
  .pk-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 600px) {
  .pk-grid, .ov-grid { grid-template-columns: 1fr; }
  .search-box { width: 160px; }
}

.print-doc-header {
  display: none;
}

@page {
  size: A4 portrait;
  margin: 12mm 11mm 13mm 11mm;
  @top-left {
    content: "Dellas Pharmakologie – Übersicht";
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
    font-size: 7.5pt;
    color: #64748b;
  }
  @top-right {
    content: "Kap. 01–46";
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
    font-size: 7.5pt;
    color: #64748b;
  }
  @bottom-left {
    content: "";
  }
  @bottom-right {
    content: "Seite " counter(page) " / " counter(pages);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
    font-size: 7.5pt;
    color: #64748b;
  }
}

@page :first {
  @top-left { content: ""; }
  @top-right { content: ""; }
}

@media print {
  :root,
  html,
  [data-theme="dark"],
  html[data-theme="dark"] {
    color-scheme: light !important;
    --reader-bg: #ffffff;
    --toolbar-bg: #ffffff;
    --sidebar-bg: #ffffff;
    --surface: #ffffff;
    --surface-alt: #f5f7fa;
    --surface-hover: #f5f7fa;
    --text: #111827;
    --text-muted: #4b5563;
    --border: #cbd5e1;
    --border-subtle: #e2e8f0;
    --primary: #1a4f9c;
    --primary-hover: #1a4f9c;
    --primary-light: #eef4fc;
    --success: #146c43;
    --success-bg: #edf8f2;
    --success-border: #86cfa9;
    --danger: #a61e16;
    --danger-bg: #fdf1f0;
    --warning: #9a3d06;
    --warning-bg: #fff7e6;
    --study: #0f6b64;
    --study-bg: #eaf7f5;
    --page-shadow: none;
    --shadow-lg: none;
  }

  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  html,
  body {
    display: block !important;
    height: auto !important;
    overflow: visible !important;
    background: #ffffff !important;
    color: var(--text) !important;
    font-size: 13.5px;
    line-height: 1.44;
    orphans: 3;
    widows: 3;
  }

  h1,
  h2,
  h3,
  .doc-page-title,
  .doc-block-title,
  .pk-title,
  .ov-title {
    text-wrap: balance;
  }

  .ov-matrix td,
  .ov-cell-list li,
  .ov-note,
  .pk-note,
  .diag-caption {
    text-wrap: pretty;
  }

  .ov-sub,
  .ov-note,
  .pk-note,
  .diag-caption {
    hyphens: auto;
    -webkit-hyphens: auto;
    hyphenate-limit-chars: 9 4 4;
  }

  .ov-drug,
  .ov-badge,
  .ov-flag {
    hyphens: none;
    -webkit-hyphens: none;
  }

  .toolbar,
  .sidebar,
  .sidebar-backdrop,
  .doc-refs,
  .doc-page.is-ref-page,
  .abbr-tooltip {
    display: none !important;
  }

  .reader-body,
  .doc-viewport,
  .doc-canvas,
  .doc-blocks {
    display: block !important;
    height: auto !important;
    overflow: visible !important;
    padding: 0 !important;
    margin: 0 !important;
    max-width: none !important;
  }

  .print-doc-header {
    display: flex !important;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
    padding-bottom: 0.35rem;
    margin-bottom: 0.55rem;
    border-bottom: 1.5px solid var(--primary);
    break-after: avoid;
    page-break-after: avoid;
  }

  .print-doc-title {
    font-size: 1.18rem;
    font-weight: 700;
    color: var(--text);
    letter-spacing: -0.015em;
  }

  .print-doc-sub {
    font-size: 0.74rem;
    color: var(--text-muted);
    white-space: nowrap;
  }

  .part-divider {
    display: block !important;
    font-size: 0.68rem;
    padding: 0 0 0.22rem;
    margin: 0.65rem 0 0.4rem;
    color: var(--text-muted);
    border-bottom: 1px solid var(--border);
    break-after: avoid !important;
    page-break-after: avoid !important;
  }

  .part-divider::after {
    display: none !important;
  }

  .part-divider:first-of-type {
    margin-top: 0.1rem;
  }

  #part1Divider:not([hidden]) ~ #part2Divider {
    margin-top: 0.1rem;
    break-before: page !important;
    page-break-before: always !important;
  }

  /* Clean textbook section page breaks when printing the full overview */
  body:not(.is-searching) #kap-02,
  body:not(.is-searching) #kap-09-2,
  body:not(.is-searching) #kap-14,
  body:not(.is-searching) #kap-17,
  body:not(.is-searching) #kap-23 {
    break-before: page !important;
    page-break-before: always !important;
  }

  .doc-page {
    display: block !important;
    border: none !important;
    box-shadow: none !important;
    border-radius: 0 !important;
    background: transparent !important;
    padding: 0 !important;
    margin: 0 0 0.88rem 0 !important;
  }

  .doc-page-lead,
  .doc-page.is-single-block,
  .doc-page.is-single-visible {
    display: block !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
    -webkit-column-break-inside: avoid;
  }

  .doc-page-head {
    display: block !important;
    padding-bottom: 0.24rem;
    margin-bottom: 0.36rem;
    border-bottom: 1.2px solid var(--primary);
    break-after: avoid !important;
    page-break-after: avoid !important;
  }

  .doc-page-num {
    display: inline;
    margin-right: 0.5rem;
    font-size: 0.7rem;
  }

  .doc-page-title {
    display: inline;
    font-size: 0.96rem;
  }

  .doc-block {
    display: block !important;
    padding-top: 0 !important;
    margin-top: 0 !important;
    margin-bottom: 0.56rem;
    border-top: none !important;
    border-radius: 0 !important;
    background: transparent !important;
    break-inside: avoid !important;
    page-break-inside: avoid !important;
    -webkit-column-break-inside: avoid;
  }

  .doc-block:last-child {
    margin-bottom: 0;
  }

  .doc-block + .doc-block,
  .doc-page-lead + .doc-blocks > .doc-block:first-child {
    margin-top: 0.56rem !important;
    padding-top: 0.44rem !important;
    border-top: 1px solid var(--border-subtle) !important;
  }

  .doc-page-lead:has(> .doc-block[hidden]) + .doc-blocks > .doc-block:first-child {
    margin-top: 0 !important;
    padding-top: 0 !important;
    border-top: none !important;
  }

  .doc-block-head {
    display: table !important;
    width: 100%;
    margin-bottom: 0.3rem;
    break-after: avoid !important;
    page-break-after: avoid !important;
  }

  .doc-block-title {
    display: table-cell;
    vertical-align: baseline;
    font-size: 0.83rem;
  }

  .doc-block-meta {
    display: table-cell;
    vertical-align: baseline;
    text-align: right;
    padding-left: 0.75rem;
    font-size: 0.67rem;
  }

  .diag-body {
    container-type: normal !important;
    padding: 0 !important;
  }

  .diag-body .ph-svg {
    --svg-fs-body: 9.2px;
    --svg-fs-head: 8.6px;
    --svg-fs-sub: 8.2px;
    --svg-fs-badge: 7.6px;
    max-height: 112mm;
    width: 100%;
    height: auto;
  }

  .diag-caption {
    font-size: 0.72rem;
    margin-top: 0.32rem;
    line-height: 1.38;
  }

  .pk-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    gap: 0.4rem !important;
  }

  .pk-card {
    padding: 0.44rem 0.55rem;
    gap: 0.24rem;
    border-radius: 6px;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .pk-title {
    font-size: 0.74rem;
  }

  .pk-eq {
    font-size: 0.9rem;
    min-height: 1.95rem;
  }

  .pk-note {
    font-size: 0.67rem;
    line-height: 1.32;
  }

  .ov-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 0.4rem !important;
  }

  .ov-card {
    padding: 0.45rem 0.58rem;
    gap: 0.24rem;
    border-radius: 6px;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .ov-title {
    font-size: 0.75rem;
  }

  .ov-list {
    font-size: 0.74rem;
    gap: 0.16rem;
    line-height: 1.34;
  }

  .ov-matrix-wrap {
    overflow: visible !important;
    border-radius: 5px;
  }

  .ov-matrix {
    font-size: 0.735rem;
    line-height: 1.37;
  }

  .ov-cell-list {
    gap: 0.2rem;
  }

  .ov-matrix thead {
    display: table-header-group;
  }

  .ov-matrix tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .ov-matrix th,
  .ov-matrix td {
    padding: 0.25rem 0.48rem;
    min-width: 0 !important;
  }

  .ov-matrix th:first-child {
    padding-left: 0.6rem;
  }

  .ov-matrix thead th {
    font-size: 0.71rem;
    padding-top: 0.27rem;
    padding-bottom: 0.27rem;
  }

  .ov-matrix tbody th {
    width: 31%;
  }

  .ov-matrix tbody td {
    width: auto;
  }

  .ov-matrix.is-group tbody th {
    width: 33%;
  }

  .ov-matrix.is-group tbody td:nth-of-type(1) {
    width: 67%;
  }

  .ov-rec,
  .ov-stack-head {
    font-size: 0.74rem;
  }

  .ov-sub {
    font-size: 0.66rem;
    line-height: 1.26;
  }

  .ov-badge {
    font-size: 0.62rem;
    padding: 0.02rem 0.34rem;
    margin-left: calc(-0.34rem - 1px);
  }

  .ov-flag {
    font-size: 0.62rem;
    padding: 0.01rem 0.28rem;
  }

  .ov-note {
    padding: 0.32rem 0.6rem;
    font-size: 0.7rem;
    line-height: 1.34;
  }

  abbr.ph-abbr {
    border-bottom: none !important;
    background: transparent !important;
  }
}
  </style>
</head>
<body>
  <header class="toolbar">
    <div class="toolbar-left">
      <button type="button" class="icon-btn" id="btnSidebarToggle" aria-expanded="true" aria-controls="tocSidebar" title="Inhaltsverzeichnis ein-/ausklappen">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="2.5" y="3.5" width="15" height="13" rx="2"/>
          <line x1="7.5" y1="3.5" x2="7.5" y2="16.5"/>
          <line x1="4.7" y1="7" x2="5.6" y2="7"/>
          <line x1="4.7" y1="10" x2="5.6" y2="10"/>
          <line x1="4.7" y1="13" x2="5.6" y2="13"/>
        </svg>
      </button>
      <span class="toolbar-sep" aria-hidden="true"></span>
      <span class="doc-title">Dellas Pharmakologie</span>
      <span class="doc-subtitle">Kap. 01–46 · ${allEntries.length} Übersichten</span>
    </div>

    <div class="toolbar-right">
      <div class="search-box">
        <span class="search-icon" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
            <circle cx="7" cy="7" r="4.8"/>
            <line x1="10.6" y1="10.6" x2="14" y2="14"/>
          </svg>
        </span>
        <input type="text" id="searchInput" class="search-input" placeholder="Suchen…" autocomplete="off" aria-label="Dokument durchsuchen">
        <span class="search-meta" id="searchMeta"></span>
        <button type="button" class="search-clear" id="btnSearchClear" hidden aria-label="Suche zurücksetzen">×</button>
      </div>
      <span class="toolbar-sep" aria-hidden="true"></span>
      <button type="button" class="icon-btn" id="btnTheme" title="Hell-/Dunkelmodus umschalten" aria-label="Hell-/Dunkelmodus umschalten">
        <svg id="iconMoon" viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M16.2 12.6A6.8 6.8 0 0 1 7.4 3.8a6.8 6.8 0 1 0 8.8 8.8z"/>
        </svg>
        <svg id="iconSun" viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" hidden>
          <circle cx="10" cy="10" r="3.5"/>
          <path d="M10 2.5v2M10 15.5v2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M2.5 10h2M15.5 10h2M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4"/>
        </svg>
      </button>
      <button type="button" class="icon-btn" id="btnPrint" title="Drucken / Als PDF speichern" aria-label="Drucken">
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 7V3.5h8V7"/>
          <rect x="3" y="7" width="14" height="7" rx="1.5"/>
          <path d="M6 12h8v4.5H6z"/>
        </svg>
      </button>
    </div>
  </header>

  <div class="reader-body">
    <aside class="sidebar" id="tocSidebar" aria-label="Inhaltsverzeichnis">
      <div class="sidebar-head">
        <span class="sidebar-title">Inhaltsverzeichnis</span>
        <button type="button" class="icon-btn sidebar-close" id="btnSidebarClose" title="Sidebar einklappen" aria-label="Inhaltsverzeichnis einklappen">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
            <path d="M4 4l8 8M12 4l-8 8"/>
          </svg>
        </button>
      </div>
      <nav class="toc-scroll" id="tocScroll">
        ${renderTocGroup('1', 'Teil I · Allgemeine Pharma', part1Chapters)}
        ${renderTocGroup('2', 'Teil II · Spezielle Pharma', part2Chapters)}
      </nav>
    </aside>

    <div class="sidebar-backdrop" id="sidebarBackdrop" aria-hidden="true"></div>

    <main class="doc-viewport" id="docViewport">
      <div class="doc-canvas">
        <header class="print-doc-header">
          <span class="print-doc-title">Dellas Pharmakologie – Übersicht</span>
          <span class="print-doc-sub">Kap. 01–46 · ${allEntries.length} Übersichten</span>
        </header>
        <div class="part-divider" id="part1Divider">Teil I · Allgemeine Pharmakologie (Kap. 01–25)</div>
        ${part1Chapters.map(renderChapterPage).join('\n\n')}

        <div class="part-divider" id="part2Divider">Teil II · Spezielle Pharmakologie (Kap. 26–46)</div>
        ${part2Chapters.map(renderChapterPage).join('\n\n')}

        <div class="empty-notice" id="emptyNotice" hidden>
          Keine Einträge für diese Suche gefunden.
        </div>
      </div>
    </main>
  </div>

  <div class="abbr-tooltip" id="tipBox" hidden></div>

  <script>
    (() => {
      const body = document.body;
      const viewport = document.getElementById('docViewport');
      const btnSidebarToggle = document.getElementById('btnSidebarToggle');
      const btnSidebarClose = document.getElementById('btnSidebarClose');
      const sidebarBackdrop = document.getElementById('sidebarBackdrop');
      const searchInput = document.getElementById('searchInput');
      const searchMeta = document.getElementById('searchMeta');
      const btnSearchClear = document.getElementById('btnSearchClear');
      const btnTheme = document.getElementById('btnTheme');
      const iconMoon = document.getElementById('iconMoon');
      const iconSun = document.getElementById('iconSun');
      const btnPrint = document.getElementById('btnPrint');
      const emptyNotice = document.getElementById('emptyNotice');
      const part1Divider = document.getElementById('part1Divider');
      const part2Divider = document.getElementById('part2Divider');

      const pages = Array.from(document.querySelectorAll('.doc-page'));
      const blocks = Array.from(document.querySelectorAll('.doc-block'));
      const tocItems = Array.from(document.querySelectorAll('.toc-item'));
      const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
      const tocSublinks = Array.from(document.querySelectorAll('.toc-sublink'));

      const MOBILE_MQ = window.matchMedia('(max-width: 900px)');

      function setSidebarOpen(open) {
        body.classList.toggle('sidebar-collapsed', !open);
        btnSidebarToggle.setAttribute('aria-expanded', String(open));
        try {
          if (!MOBILE_MQ.matches) {
            localStorage.setItem('dellas_toc_open', open ? '1' : '0');
          }
        } catch {}
      }

      // Initial sidebar state: collapsed on narrow screens, remembered (default open) on desktop
      if (MOBILE_MQ.matches) {
        setSidebarOpen(false);
      } else {
        let saved = '1';
        try { saved = localStorage.getItem('dellas_toc_open') || '1'; } catch {}
        setSidebarOpen(saved !== '0');
      }

      btnSidebarToggle.addEventListener('click', () => {
        setSidebarOpen(body.classList.contains('sidebar-collapsed'));
      });
      btnSidebarClose.addEventListener('click', () => setSidebarOpen(false));
      sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false));

      // Expand/collapse sub-items inside TOC chapters & smooth-scroll links
      document.getElementById('tocScroll').addEventListener('click', (e) => {
        const chev = e.target.closest('.toc-chevron');
        if (chev) {
          const item = chev.closest('.toc-item');
          const sublist = item && item.querySelector('.toc-sublist');
          if (!sublist) return;
          const next = chev.getAttribute('aria-expanded') !== 'true';
          chev.setAttribute('aria-expanded', String(next));
          sublist.hidden = !next;
          item.dataset.userOpen = next ? '1' : '0';
          return;
        }

        const link = e.target.closest('.toc-link, .toc-sublink');
        if (link) {
          const targetId = link.dataset.target;
          const target = targetId && document.getElementById(targetId);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            try { history.replaceState(null, '', '#' + targetId); } catch {}
          }
          if (MOBILE_MQ.matches) {
            setSidebarOpen(false);
          }
        }
      });

      // Live search across blocks and chapters
      const blockText = new Map(blocks.map((b) => [b, (b.textContent || '').toLowerCase()]));

      function applySearch() {
        const q = (searchInput.value || '').trim().toLowerCase();
        body.classList.toggle('is-searching', q.length > 0);
        btnSearchClear.hidden = q.length === 0;
        let visibleBlocks = 0;

        for (const block of blocks) {
          const show = !q || (blockText.get(block) || '').includes(q);
          block.hidden = !show;
          if (show) visibleBlocks++;

          const drugs = block.querySelectorAll('.ov-drug[data-drug]');
          for (const d of drugs) {
            const aliases = (d.getAttribute('data-drug') || '').toLowerCase().split('|');
            const hit = q.length >= 2 && aliases.some((a) => a.includes(q));
            d.classList.toggle('is-match', hit);
            const svgRow = d.closest('.svg-row');
            if (svgRow) svgRow.classList.toggle('is-match', hit);
          }
        }

        const visibleChapters = new Set();
        let part1Visible = 0;
        let part2Visible = 0;

        for (const page of pages) {
          const pageBlocks = Array.from(page.querySelectorAll('.doc-block'));
          const visibleCount = pageBlocks.filter((b) => !b.hidden).length;
          const hasVisibleBlock = visibleCount > 0;
          page.classList.toggle('is-single-visible', visibleCount === 1);

          const refLinks = Array.from(page.querySelectorAll('.doc-ref-link'));
          let hasVisibleRef = false;
          for (const rl of refLinks) {
            const target = document.getElementById('diag-' + rl.dataset.refId);
            const ok = target && !target.hidden;
            rl.hidden = !ok;
            if (ok) hasVisibleRef = true;
          }
          const refWrap = page.querySelector('.doc-refs');
          if (refWrap) refWrap.hidden = !hasVisibleRef;

          const showPage = hasVisibleBlock || (!q && hasVisibleRef);
          page.hidden = !showPage;
          if (showPage) {
            visibleChapters.add(page.dataset.chapter);
            if (page.dataset.part === '1') part1Visible++;
            else part2Visible++;
          }
        }

        for (const item of tocItems) {
          const show = visibleChapters.has(item.dataset.tocChapter);
          item.hidden = !show;
          const sublist = item.querySelector('.toc-sublist');
          const chev = item.querySelector('.toc-chevron');
          if (sublist && chev) {
            const subItems = Array.from(sublist.querySelectorAll('[data-toc-diag]'));
            for (const si of subItems) {
              const target = document.getElementById('diag-' + si.dataset.tocDiag);
              si.hidden = !target || target.hidden;
            }
            if (q && show) {
              sublist.hidden = false;
              chev.setAttribute('aria-expanded', 'true');
            } else if (!q) {
              const keepOpen = item.dataset.userOpen === '1';
              sublist.hidden = !keepOpen;
              chev.setAttribute('aria-expanded', String(keepOpen));
            }
          }
        }

        part1Divider.hidden = part1Visible === 0;
        part2Divider.hidden = part2Visible === 0;
        emptyNotice.hidden = visibleBlocks > 0;
        searchMeta.textContent = q ? String(visibleBlocks) : '';
      }

      searchInput.addEventListener('input', applySearch);
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchInput.value) {
          searchInput.value = '';
          applySearch();
        }
      });
      btnSearchClear.addEventListener('click', () => {
        searchInput.value = '';
        applySearch();
        searchInput.focus();
      });

      // Scrollspy: highlight current chapter in the TOC sidebar
      let spyTicking = false;
      let lastActiveChapterId = '';
      function updateActiveToc() {
        spyTicking = false;
        const vpTop = viewport.getBoundingClientRect().top;
        let currentPage = null;

        for (const page of pages) {
          if (page.hidden) continue;
          const rect = page.getBoundingClientRect();
          if (rect.top - vpTop <= 100) {
            currentPage = page;
          } else {
            break;
          }
        }
        if (!currentPage) {
          currentPage = pages.find((p) => !p.hidden) || null;
        }

        const activeId = currentPage ? currentPage.id : '';
        if (activeId !== lastActiveChapterId) {
          lastActiveChapterId = activeId;
          for (const link of tocLinks) {
            const isActive = link.dataset.target === activeId;
            link.classList.toggle('is-active', isActive);
            if (isActive && !body.classList.contains('sidebar-collapsed')) {
              link.scrollIntoView({ block: 'nearest' });
            }
          }
        }

        let currentBlock = null;
        for (const block of blocks) {
          if (block.hidden) continue;
          const rect = block.getBoundingClientRect();
          if (rect.top - vpTop <= 140) {
            currentBlock = block;
          } else {
            break;
          }
        }
        const activeBlockId = currentBlock ? currentBlock.id : '';
        for (const sub of tocSublinks) {
          sub.classList.toggle('is-active', sub.dataset.target === activeBlockId);
        }
      }

      viewport.addEventListener('scroll', () => {
        if (!spyTicking) {
          spyTicking = true;
          requestAnimationFrame(updateActiveToc);
        }
      }, { passive: true });
      updateActiveToc();

      // Smooth-scroll & flash highlight when jumping via cross-reference links
      document.addEventListener('click', (e) => {
        const ref = e.target.closest('.doc-ref-link');
        if (!ref) return;
        const target = document.getElementById('diag-' + ref.dataset.refId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          try { history.replaceState(null, '', '#' + target.id); } catch {}
          target.classList.remove('is-flash');
          void target.offsetWidth;
          target.classList.add('is-flash');
          setTimeout(() => target.classList.remove('is-flash'), 1300);
        }
      });

      // Theme toggle
      function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const isDark = theme === 'dark';
        iconMoon.hidden = isDark;
        iconSun.hidden = !isDark;
        try { localStorage.setItem('dellas_theme', theme); } catch {}
      }

      try {
        const savedTheme = localStorage.getItem('dellas_theme');
        if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme);
      } catch {}

      btnTheme.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme');
        setTheme(cur === 'dark' ? 'light' : 'dark');
      });

      let savedPrintTheme = null;
      function enterPrintMode() {
        hideTip();
        if (savedPrintTheme === null) {
          savedPrintTheme = document.documentElement.getAttribute('data-theme') || 'light';
          document.documentElement.setAttribute('data-theme', 'light');
        }
      }
      function exitPrintMode() {
        if (savedPrintTheme !== null) {
          document.documentElement.setAttribute('data-theme', savedPrintTheme);
          savedPrintTheme = null;
        }
      }
      btnPrint.addEventListener('click', () => {
        enterPrintMode();
        window.print();
      });
      window.addEventListener('beforeprint', enterPrintMode);
      window.addEventListener('afterprint', exitPrintMode);

      // Floating tooltip for drugs & abbreviations
      const tipBox = document.getElementById('tipBox');
      let activeTipTarget = null;

      function showTip(el) {
        const text = el.getAttribute('data-full') || el.getAttribute('title');
        if (!text) return;
        if (el.hasAttribute('title')) {
          el.setAttribute('data-full', text);
          el.removeAttribute('title');
        }
        activeTipTarget = el;
        tipBox.textContent = text;
        tipBox.hidden = false;
        const rect = el.getBoundingClientRect();
        const tipRect = tipBox.getBoundingClientRect();
        let left = rect.left + rect.width / 2 - tipRect.width / 2;
        left = Math.max(8, Math.min(window.innerWidth - tipRect.width - 8, left));
        let top = rect.top - tipRect.height - 8;
        if (top < 8) top = rect.bottom + 8;
        tipBox.style.left = left + 'px';
        tipBox.style.top = top + 'px';
      }

      function hideTip() {
        activeTipTarget = null;
        tipBox.hidden = true;
      }

      document.addEventListener('mouseover', (e) => {
        const el = e.target.closest('[data-glossary-tip], abbr.ph-abbr');
        if (el) showTip(el);
      });

      document.addEventListener('mouseout', (e) => {
        if (activeTipTarget && !activeTipTarget.contains(e.relatedTarget)) {
          hideTip();
        }
      });

      viewport.addEventListener('scroll', hideTip, { passive: true });
    })();
  </script>
</body>
</html>
`;

fs.writeFileSync(OUT_FILE, html, 'utf8');
console.log(`Generated ${OUT_FILE} (${allEntries.length} diagrams/cards across ${activeChapters.length} Dellas chapters).`);
