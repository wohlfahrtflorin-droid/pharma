import fs from 'node:fs';
import path from 'node:path';
import {
  DIAGRAMS,
  DIAGRAM_META,
  DIAGRAM_CATEGORIES,
  formatPharmaHtml,
  escapeHtml,
  getDrugInfo,
} from '../public/diagrams.js';

const ROOT = process.cwd();
const OUT_FILE = path.join(ROOT, 'dellas_uebersicht.html');

// Complete Claudia Dellas "Kurzlehrbuch Pharmakologie" chapter catalog (Kap. 01–46)
const DELLAS_CHAPTERS = [
  // Teil I – Allgemeine Pharmakologie (Kap. 01–25)
  { code: '01',   part: 1, title: 'Kap. 01 – Grundlagen der Pharmakologie' },
  { code: '02',   part: 1, title: 'Kap. 02 – Vegetatives Nervensystem' },
  { code: '03',   part: 1, title: 'Kap. 03 – Renin-Angiotensin-Aldosteron-System' },
  { code: '04',   part: 1, title: 'Kap. 04 – Gefäßwirksame Pharmaka' },
  { code: '05',   part: 1, title: 'Kap. 05 – Antiarrhythmika' },
  { code: '06',   part: 1, title: 'Kap. 06 – Arzneimittel im Gerinnungssystem' },
  { code: '07',   part: 1, title: 'Kap. 07 – Diuretika' },
  { code: '08',   part: 1, title: 'Kap. 08 – Hypothalamische & hypophysäre Hormone' },
  { code: '09.2', part: 1, title: 'Kap. 09.2 – Glukokortikoide (inkl. 9.3 Mineralokortikoide)' },
  { code: '09.4', part: 1, title: 'Kap. 09.4 – Sexualhormone (Steroidhormone)' },
  { code: '10',   part: 1, title: 'Kap. 10 – Gewebehormone (Histamin, Serotonin & Eikosanoide)' },
  { code: '11',   part: 1, title: 'Kap. 11 – Pankreashormone & Antidiabetika' },
  { code: '12.2', part: 1, title: 'Kap. 12.2–12.3 – Schilddrüsenhormone & Thyreostatika' },
  { code: '12.4', part: 1, title: 'Kap. 12.4–12.5 – Kalzium- & Knochenstoffwechsel' },
  { code: '13',   part: 1, title: 'Kap. 13 – Lipid- & Harnsäuresenker' },
  { code: '14',   part: 1, title: 'Kap. 14 – Pharmaka bei Lungenerkrankungen' },
  { code: '15',   part: 1, title: 'Kap. 15 – Magen- & Darmfunktion' },
  { code: '16',   part: 1, title: 'Kap. 16 – Analgetika' },
  { code: '17',   part: 1, title: 'Kap. 17 – Anästhetika' },
  { code: '18',   part: 1, title: 'Kap. 18 – Sedativa & Hypnotika' },
  { code: '19',   part: 1, title: 'Kap. 19 – Neuroleptika (Antipsychotika) & Lithiumsalze' },
  { code: '20',   part: 1, title: 'Kap. 20 – Antidepressiva & Antidementiva' },
  { code: '21',   part: 1, title: 'Kap. 21 – Antikonvulsiva (Anfallssuppressiva)' },
  { code: '22',   part: 1, title: 'Kap. 22 – Antiparkinsonmittel' },
  { code: '23',   part: 1, title: 'Kap. 23 – Antimikrobielle Substanzen' },
  { code: '24',   part: 1, title: 'Kap. 24 – Zytostatika' },
  { code: '25',   part: 1, title: 'Kap. 25 – Immunsystem & Immunsuppressiva' },

  // Teil II – Spezielle Pharmakologie (Kap. 26–46)
  { code: '26',   part: 2, title: 'Kap. 26 – Blutdrucktherapie' },
  { code: '27',   part: 2, title: 'Kap. 27 – Therapie der Herzinsuffizienz' },
  { code: '28',   part: 2, title: 'Kap. 28 – Therapie der koronaren Herzkrankheit' },
  { code: '29',   part: 2, title: 'Kap. 29 – Antithrombotische & thrombolytische Therapie' },
  { code: '30',   part: 2, title: 'Kap. 30 – Therapie von Herzrhythmusstörungen' },
  { code: '31',   part: 2, title: 'Kap. 31 – Wasser-, Elektrolyt- & Säure-Basen-Haushalt' },
  { code: '32',   part: 2, title: 'Kap. 32 – Therapie von Anämien' },
  { code: '33',   part: 2, title: 'Kap. 33 – Therapie von Atemwegserkrankungen' },
  { code: '34',   part: 2, title: 'Kap. 34 – Therapie von Erkrankungen im GI-Trakt' },
  { code: '35',   part: 2, title: 'Kap. 35 – Therapie von Schilddrüsenerkrankungen' },
  { code: '36',   part: 2, title: 'Kap. 36 – Therapie der Osteoporose' },
  { code: '37',   part: 2, title: 'Kap. 37 – Therapie des Diabetes mellitus' },
  { code: '38',   part: 2, title: 'Kap. 38 – Therapie von Hyperlipoproteinämien & Gicht' },
  { code: '39',   part: 2, title: 'Kap. 39 – Praktische Schmerztherapie' },
  { code: '40',   part: 2, title: 'Kap. 40 – Therapie rheumatischer Erkrankungen' },
  { code: '41',   part: 2, title: 'Kap. 41 – Antimikrobielle Therapie' },
  { code: '42',   part: 2, title: 'Kap. 42 – Therapie neurologischer Erkrankungen' },
  { code: '43',   part: 2, title: 'Kap. 43 – Therapie psychiatrischer Erkrankungen' },
  { code: '44',   part: 2, title: 'Kap. 44 – Therapie von Haut- & Augenerkrankungen' },
  { code: '45',   part: 2, title: 'Kap. 45 – Gynäkologie, Urologie & Anästhesie' },
  { code: '46',   part: 2, title: 'Kap. 46 – Therapie von Vergiftungen' },
];

const EXAM_SCOPES = [
  { id: 'allg',         label: 'Allg. Pharma (5. Sem.)', chapters: new Set(['01', '02', '03', '04', '05', '06', '07', '09.2', '11', '12.2', '14', '23']) },
  { id: 'modul_herz',   label: 'Modul Herz',             chapters: new Set(['26', '27', '28', '29', '30']) },
  { id: 'modul_lunge',  label: 'Modul Lunge',            chapters: new Set(['33']) },
  { id: 'modul_niere',  label: 'Modul Niere',            chapters: new Set(['35', '37']) },
  { id: 'modul_gastro', label: 'Modul Gastro',           chapters: new Set(['13', '15', '34']) },
  { id: 'modul_msk',    label: 'Modul MSK',              chapters: new Set(['06', '12.2', '12.4', '16', '17', '29', '36', '38']) },
  { id: 'modul_system', label: 'Modul System',           chapters: new Set(['09.2', '09.4', '16', '23', '24', '25', '39', '40']) },
];

const CATEGORY_LABELS = new Map(DIAGRAM_CATEGORIES.map((c) => [c.id, c.label]));

function parseChapterCodes(chaptersStr) {
  const matches = String(chaptersStr || '').match(/\d+(?:\.\d+)?/g) || [];
  return matches.map((m) => (m.includes('.') ? m.padStart(4, '0') : m.padStart(2, '0')));
}

function getScopesForCodes(codes) {
  const hits = [];
  for (const sc of EXAM_SCOPES) {
    if (codes.some((c) => sc.chapters.has(c))) {
      hits.push(sc);
    }
  }
  if (hits.length === 0) {
    return [{ id: 'zns_tox', label: 'ZNS, Psyche & Weitere' }];
  }
  return hits;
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
    const scopes = getScopesForCodes(codes);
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
      scopes,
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

// Build chapters with content (primary diagrams OR cross-references from Teil I)
const activeChapters = DELLAS_CHAPTERS.filter(
  (ch) => (primaryByChapter.get(ch.code)?.length || 0) > 0 || (refsByChapter.get(ch.code)?.length || 0) > 0
);

const part1Chapters = activeChapters.filter((c) => c.part === 1);
const part2Chapters = activeChapters.filter((c) => c.part === 2);

function renderTocGroup(partTitle, chapters) {
  const items = chapters
    .map((ch) => {
      const primCount = primaryByChapter.get(ch.code)?.length || 0;
      const refCount = refsByChapter.get(ch.code)?.length || 0;
      const countBadge = primCount > 0
        ? `<span class="toc-count">${primCount}</span>`
        : `<span class="toc-count toc-count-ref" title="${refCount} verknüpfte Übersicht(en) aus Teil I">↗ ${refCount}</span>`;
      const shortTitle = ch.title.replace(/^Kap\.\s*/, '');
      return `<a class="toc-link" href="#kap-${ch.code.replace('.', '-')}" data-toc-chapter="${ch.code}">
        <span class="toc-label">${escapeHtml(shortTitle)}</span>
        ${countBadge}
      </a>`;
    })
    .join('\n');

  return `<div class="toc-group">
    <div class="toc-group-title">${escapeHtml(partTitle)}</div>
    ${items}
  </div>`;
}

function renderDiagramCard(entry) {
  const scopeIds = entry.scopes.map((s) => s.id).join(' ');
  const scopeBadges = entry.scopes
    .map((s) => `<span class="meta-badge meta-scope">${escapeHtml(s.label)}</span>`)
    .join('');
  const catLabel = CATEGORY_LABELS.get(entry.meta.category) || entry.meta.category;
  const enrichedBody = enrichDrugTooltips(entry.def.svg || '');
  const captionHtml = entry.def.caption && entry.def.caption.trim()
    ? `<div class="diag-caption">${formatPharmaHtml(entry.def.caption)}</div>`
    : '';

  return `<details class="diag-card" id="diag-${escapeHtml(entry.id)}" open data-id="${escapeHtml(entry.id)}" data-category="${escapeHtml(entry.meta.category)}" data-scopes="${escapeHtml(scopeIds)}" data-chapters="${escapeHtml(entry.codes.join(' '))}">
    <summary class="diag-head">
      <div class="diag-head-left">
        <div class="diag-head-main">
          <span class="diag-kind-badge">${escapeHtml(entry.kindLabel)}</span>
          <span class="diag-head-title">${formatPharmaHtml(entry.def.title)}</span>
        </div>
        <div class="diag-meta-row">
          <span class="meta-badge meta-chap">${escapeHtml(entry.meta.chapters)}</span>
          ${scopeBadges}
        </div>
      </div>
    </summary>
    <div class="diag-body">
      ${enrichedBody}
      ${captionHtml}
    </div>
  </details>`;
}

function renderChapterSection(ch) {
  const prims = primaryByChapter.get(ch.code) || [];
  const refs = refsByChapter.get(ch.code) || [];
  const chScopes = getScopesForCodes([ch.code]);
  const scopeIds = [...new Set([...chScopes.map((s) => s.id), ...prims.flatMap((e) => e.scopes.map((s) => s.id)), ...refs.flatMap((e) => e.scopes.map((s) => s.id))])].join(' ');
  const chScopeBadges = chScopes
    .map((s) => `<span class="chap-scope-pill">${escapeHtml(s.label)}</span>`)
    .join('');

  const cardsHtml = prims.map(renderDiagramCard).join('\n');

  const refsHtml = refs.length > 0
    ? `<div class="ref-strip">
        <span class="ref-strip-label">Verknüpfte Übersichten (Teil I):</span>
        <div class="ref-chip-list">
          ${refs
            .map(
              (r) =>
                `<a class="ref-chip" href="#diag-${escapeHtml(r.id)}" data-ref-id="${escapeHtml(r.id)}">↗ ${formatPharmaHtml(r.meta.shortTitle, { glossary: false })} <span class="ref-chip-chap">(${escapeHtml(r.meta.chapters)})</span></a>`
            )
            .join('')}
        </div>
      </div>`
    : '';

  return `<section class="chapter-section" id="kap-${ch.code.replace('.', '-')}" data-chapter="${ch.code}" data-part="${ch.part}" data-scopes="${escapeHtml(scopeIds)}" data-has-primary="${prims.length > 0 ? '1' : '0'}">
    <div class="chapter-header">
      <div class="chapter-header-main">
        <span class="chapter-code-pill">Kap. ${escapeHtml(ch.code)}</span>
        <h2 class="chapter-title">${escapeHtml(ch.title.replace(/^Kap\.\s*[\d.]+\s*–\s*/, ''))}</h2>
      </div>
      <div class="chapter-header-meta">
        ${chScopeBadges}
      </div>
    </div>
    ${cardsHtml ? `<div class="chapter-cards">${cardsHtml}</div>` : ''}
    ${refsHtml}
  </section>`;
}

const catCounts = {
  all: allEntries.length,
  formula: allEntries.filter((e) => e.meta.category === 'formula').length,
  mechanism: allEntries.filter((e) => e.meta.category === 'mechanism').length,
  drugs: allEntries.filter((e) => e.meta.category === 'drugs').length,
};

const html = `<!DOCTYPE html>
<html lang="de" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Pharma Kacheln &amp; Diagramme – sortiert nach Dellas-Lehrkapiteln</title>
  <style>
:root {
  --bg: #f3f5f9;
  --surface: #ffffff;
  --surface-alt: #f0f4fa;
  --surface-hover: #e7eef8;
  --text: #162032;
  --text-muted: #58667e;
  --border: #dce3ee;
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
  --radius: 12px;
  --radius-sm: 8px;
  --shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
  --shadow-lg: 0 12px 32px rgba(15, 23, 42, 0.16);
  --font-math: "STIX Two Math", "Cambria Math", "Latin Modern Math", "Libertinus Math", "Times New Roman", Georgia, serif;
}

[data-theme="dark"] {
  --bg: #0c121d;
  --surface: #151e2e;
  --surface-alt: #1d293e;
  --surface-hover: #24334d;
  --text: #e8eef7;
  --text-muted: #93a4bd;
  --border: #273651;
  --primary: #5294ff;
  --primary-hover: #71a8ff;
  --primary-light: #1a2c4d;
  --success: #34d399;
  --success-bg: #0e2c22;
  --success-border: #1e6b4f;
  --danger: #f87171;
  --danger-bg: #35181a;
  --warning: #fbbf24;
  --warning-bg: #32250b;
  --study: #2dd4bf;
  --study-bg: #0f2c2a;
  --shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
  --shadow-lg: 0 16px 40px rgba(0, 0, 0, 0.55);
}

* { box-sizing: border-box; margin: 0; padding: 0; }
[hidden] { display: none !important; }

html {
  scroll-behavior: smooth;
  scroll-padding-top: 86px;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Helvetica, Arial, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.55;
  min-height: 100vh;
}

sub, sup { font-size: 0.72em; line-height: 0; position: relative; vertical-align: baseline; }
sup { top: -0.44em; }
sub { bottom: -0.22em; }
.chem-sc { font-size: 0.78em; letter-spacing: 0.02em; }
.chem-it { font-style: italic; }
.math-inline { font-family: var(--font-math); font-size: 1.04em; font-style: normal; }
.pk-var { font-style: italic; padding-right: 0.04em; }
.pk-op { display: inline-block; margin: 0 0.5em; }

/* Topbar */
.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow);
}

.topbar-inner {
  max-width: 1460px;
  margin: 0 auto;
  padding: 0.65rem 1.2rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem 1rem;
}

.brand-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.08rem;
}

.brand-title {
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--text);
}

.brand-sub {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.controls-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.search-input {
  width: 240px;
  max-width: 100%;
  padding: 0.42rem 0.72rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text);
  font-size: 0.84rem;
}

.search-input:focus {
  outline: 2px solid var(--primary);
  outline-offset: 1px;
  background: var(--surface);
}

.scope-select {
  padding: 0.42rem 0.65rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
  font-size: 0.82rem;
  cursor: pointer;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.42rem 0.72rem;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.btn:hover {
  background: var(--surface-hover);
  border-color: color-mix(in srgb, var(--primary) 40%, var(--border));
}

.btn.is-active {
  background: var(--primary);
  border-color: var(--primary);
  color: #ffffff;
}

.cat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

/* Main two-column layout */
.page-shell {
  max-width: 1460px;
  margin: 0 auto;
  padding: 1.15rem 1.2rem 3rem;
  display: grid;
  grid-template-columns: 290px minmax(0, 1fr);
  gap: 1.35rem;
  align-items: start;
}

.toc-sidebar {
  position: sticky;
  top: 76px;
  max-height: calc(100vh - 96px);
  overflow-y: auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0.85rem;
  box-shadow: var(--shadow);
}

.toc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.6rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border);
}

.toc-head-title {
  font-size: 0.82rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.toc-group {
  margin-bottom: 0.8rem;
}

.toc-group:last-child {
  margin-bottom: 0;
}

.toc-group-title {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--primary);
  text-transform: uppercase;
  letter-spacing: 0.03em;
  padding: 0.25rem 0.4rem 0.32rem;
}

.toc-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
  padding: 0.3rem 0.45rem;
  border-radius: 6px;
  text-decoration: none;
  color: var(--text);
  font-size: 0.78rem;
  line-height: 1.32;
  transition: background 0.12s ease, color 0.12s ease;
}

.toc-link:hover {
  background: var(--surface-alt);
  color: var(--primary);
}

.toc-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toc-count {
  flex-shrink: 0;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.05rem 0.4rem;
  border-radius: 999px;
  background: var(--primary-light);
  color: var(--primary);
}

.toc-count-ref {
  background: var(--surface-alt);
  color: var(--text-muted);
  border: 1px solid var(--border);
}

/* Content column */
.content-col {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.part-banner {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border-radius: var(--radius);
  background: var(--primary-light);
  border: 1px solid color-mix(in srgb, var(--primary) 26%, var(--border));
}

.part-banner h1 {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--primary);
}

.part-banner span {
  font-size: 0.78rem;
  color: var(--text-muted);
  font-weight: 600;
}

.chapter-section {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.chapter-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 0.85rem;
  padding-bottom: 0.42rem;
  border-bottom: 2px solid var(--border);
}

.chapter-header-main {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}

.chapter-code-pill {
  flex-shrink: 0;
  font-size: 0.74rem;
  font-weight: 800;
  padding: 0.16rem 0.55rem;
  border-radius: 999px;
  background: var(--primary);
  color: #ffffff;
  letter-spacing: 0.02em;
}

.chapter-title {
  font-size: 1.04rem;
  font-weight: 800;
  color: var(--text);
  line-height: 1.3;
}

.chapter-header-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.chap-scope-pill {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-muted);
}

.chapter-cards {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.ref-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.65rem;
  padding: 0.58rem 0.82rem;
  border-radius: 10px;
  background: var(--surface);
  border: 1px dashed var(--border);
  font-size: 0.78rem;
}

.ref-strip-label {
  color: var(--text-muted);
  font-weight: 700;
}

.ref-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.38rem;
}

.ref-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.18rem 0.55rem;
  border-radius: 999px;
  background: var(--surface-alt);
  border: 1px solid var(--border);
  color: var(--primary);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.76rem;
  transition: background 0.12s ease, border-color 0.12s ease;
}

.ref-chip:hover {
  background: var(--primary-light);
  border-color: var(--primary);
}

.ref-chip-chap {
  color: var(--text-muted);
  font-weight: 500;
}

.empty-notice {
  text-align: center;
  padding: 2.5rem 1.2rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-muted);
}

/* Exact Diagram / Card / Formula / Matrix CSS from public/styles.css */
.diag-card {
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  overflow: hidden;
  box-shadow: var(--shadow);
}

.diag-card.is-flash {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 45%, transparent);
}

.diag-head {
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.65rem 0.95rem;
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text);
  background: var(--surface-alt);
  cursor: pointer;
  user-select: none;
}

.diag-head-left {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.diag-head-main {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
  min-width: 0;
}

.diag-kind-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.08rem 0.46rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text-muted);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.35;
  white-space: nowrap;
  flex-shrink: 0;
}

.diag-head-title {
  min-width: 0;
  line-height: 1.3;
}

.diag-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.meta-badge {
  display: inline-block;
  padding: 0.06rem 0.45rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1.35;
}

.meta-chap {
  background: var(--primary-light);
  color: var(--primary);
}

.meta-cat-formula {
  background: var(--warning-bg);
  color: var(--warning);
}

.meta-cat-mechanism {
  background: var(--study-bg);
  color: var(--study);
}

.meta-cat-drugs {
  background: var(--success-bg);
  color: var(--success);
}

.meta-scope {
  background: var(--surface);
  color: var(--text-muted);
  border: 1px solid var(--border);
  font-weight: 600;
}

.diag-head::-webkit-details-marker { display: none; }
.diag-head::marker { display: none; content: ''; }

.diag-head::after {
  content: '▾';
  flex-shrink: 0;
  color: var(--text-muted);
  font-size: 0.95rem;
  transition: transform 0.16s ease;
  transform: rotate(-90deg);
}

.diag-card[open] > .diag-head::after {
  transform: rotate(0deg);
}

.diag-body {
  padding: 0.9rem 1rem 1rem;
  container-type: inline-size;
  container-name: diagbody;
}

.diag-caption {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-top: 0.6rem;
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
.svg-badge-num { fill: var(--surface); font-size: 9.5px; font-weight: 700; }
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
.svg-formula { fill: var(--text); font-size: 1.15em; font-weight: 500; font-family: var(--font-math); }
.svg-math { font-family: var(--font-math); font-size: 1.05em; }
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
  border-radius: 10px;
  padding: 0.75rem 0.85rem;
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
  border-radius: 10px;
  padding: 0.7rem 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.38rem;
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
  border-radius: 10px;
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
  border-radius: 8px;
  background: var(--text);
  color: var(--surface);
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.42;
  box-shadow: var(--shadow-lg);
  pointer-events: none;
  word-wrap: break-word;
}

@media (max-width: 1024px) {
  .page-shell {
    grid-template-columns: 1fr;
  }
  .toc-sidebar {
    position: static;
    max-height: none;
  }
}

@media (max-width: 780px) {
  .pk-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 640px) {
  .pk-grid, .ov-grid { grid-template-columns: 1fr; }
  .search-input { width: 100%; }
}

@media print {
  .topbar, .toc-sidebar, .ref-strip { display: none !important; }
  .page-shell { display: block; padding: 0; }
  .diag-card { break-inside: avoid; box-shadow: none; margin-bottom: 1rem; }
  body { background: #ffffff; color: #111111; }
}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand-wrap">
        <span class="brand-title">Pharma Kacheln &amp; Diagramme – Dellas-Kapitelübersicht</span>
        <span class="brand-sub" id="summaryCount">${allEntries.length} Übersichten, Formelkarten &amp; SVG-Diagramme · sortiert nach Claudia Dellas (Kap. 01–46)</span>
      </div>
      <div class="controls-bar">
        <input type="search" id="searchInput" class="search-input" placeholder="Wirkstoff, Kapitel oder Begriff suchen…">
        <select id="scopeSelect" class="scope-select" aria-label="Prüfungsbereich filtern">
          <option value="all">Alle Klausuren / Kapitel</option>
          ${EXAM_SCOPES.map((s) => `<option value="${s.id}">${escapeHtml(s.label)}</option>`).join('\n          ')}
          <option value="zns_tox">ZNS, Psyche &amp; Weitere</option>
        </select>
        <div class="cat-pills" role="group" aria-label="Kategorie filtern">
          <button type="button" class="btn is-active" data-cat="all">Alle (${catCounts.all})</button>
          <button type="button" class="btn" data-cat="formula">Formeln &amp; Kurven (${catCounts.formula})</button>
          <button type="button" class="btn" data-cat="mechanism">Mechanismen (${catCounts.mechanism})</button>
          <button type="button" class="btn" data-cat="drugs">Wirkstoffe (${catCounts.drugs})</button>
        </div>
        <button type="button" class="btn" id="btnToggleAll" title="Alle Kacheln ein- oder ausklappen">Alle einklappen</button>
        <button type="button" class="btn" id="btnTheme" title="Hell-/Dunkelmodus umschalten">🌙 Dark</button>
        <button type="button" class="btn" id="btnPrint" title="Drucken oder als PDF speichern">🖨 Drucken</button>
      </div>
    </div>
  </header>

  <div class="page-shell">
    <aside class="toc-sidebar" aria-label="Dellas-Kapitelverzeichnis">
      <div class="toc-head">
        <span class="toc-head-title">Dellas-Lehrkapitel</span>
        <span class="toc-count" id="tocVisibleCount">${allEntries.length}</span>
      </div>
      ${renderTocGroup('Teil I · Allgemeine Pharma (Kap. 01–25)', part1Chapters)}
      ${renderTocGroup('Teil II · Spezielle Pharma (Kap. 26–46)', part2Chapters)}
    </aside>

    <main class="content-col" id="mainContent">
      <div class="part-banner" id="part1Banner">
        <h1>Teil I – Allgemeine Pharmakologie (Dellas Kap. 01–25)</h1>
        <span>Grundlagen, Rezeptoren, Wirkstoffklassen &amp; Kaskaden</span>
      </div>
      ${part1Chapters.map(renderChapterSection).join('\n\n')}

      <div class="part-banner" id="part2Banner">
        <h1>Teil II – Spezielle Pharmakologie (Dellas Kap. 26–46)</h1>
        <span>Klinische Therapie &amp; Verknüpfungen zu Teil I + Vergiftungen (Kap. 46)</span>
      </div>
      ${part2Chapters.map(renderChapterSection).join('\n\n')}

      <div class="empty-notice" id="emptyNotice" hidden>
        Keine Kacheln oder Diagramme für diesen Filter gefunden.
      </div>
    </main>
  </div>

  <div class="abbr-tooltip" id="tipBox" hidden></div>

  <script>
    (() => {
      const searchInput = document.getElementById('searchInput');
      const scopeSelect = document.getElementById('scopeSelect');
      const catButtons = Array.from(document.querySelectorAll('.cat-pills [data-cat]'));
      const btnToggleAll = document.getElementById('btnToggleAll');
      const btnTheme = document.getElementById('btnTheme');
      const btnPrint = document.getElementById('btnPrint');
      const summaryCount = document.getElementById('summaryCount');
      const tocVisibleCount = document.getElementById('tocVisibleCount');
      const emptyNotice = document.getElementById('emptyNotice');
      const part1Banner = document.getElementById('part1Banner');
      const part2Banner = document.getElementById('part2Banner');

      const cards = Array.from(document.querySelectorAll('.diag-card'));
      const sections = Array.from(document.querySelectorAll('.chapter-section'));
      const tocLinks = Array.from(document.querySelectorAll('.toc-link'));

      let activeCat = 'all';
      let allExpanded = true;

      // Cache lowercase searchable text per card
      const cardSearchText = new Map(cards.map((c) => [c, (c.textContent || '').toLowerCase()]));

      function applyFilters() {
        const q = (searchInput.value || '').trim().toLowerCase();
        const scope = scopeSelect.value;
        let visibleCards = 0;

        for (const card of cards) {
          const catOk = activeCat === 'all' || card.dataset.category === activeCat;
          const scopeList = (card.dataset.scopes || '').split(/\\s+/).filter(Boolean);
          const scopeOk = scope === 'all' || scopeList.includes(scope);
          const textOk = !q || (cardSearchText.get(card) || '').includes(q);
          const show = catOk && scopeOk && textOk;
          card.hidden = !show;
          if (show) visibleCards++;

          // Highlight matching drugs when searching
          const drugs = card.querySelectorAll('.ov-drug[data-drug]');
          for (const d of drugs) {
            const aliases = (d.getAttribute('data-drug') || '').toLowerCase().split('|');
            const hit = q.length >= 2 && aliases.some((a) => a.includes(q));
            d.classList.toggle('is-match', hit);
            const svgRow = d.closest('.svg-row');
            if (svgRow) svgRow.classList.toggle('is-match', hit);
          }
        }

        const visibleChapterSet = new Set();
        let part1Visible = 0;
        let part2Visible = 0;

        for (const sec of sections) {
          const hasVisibleCard = Array.from(sec.querySelectorAll('.diag-card')).some((c) => !c.hidden);
          const secScopes = (sec.dataset.scopes || '').split(/\\s+/).filter(Boolean);
          const secScopeOk = scope === 'all' || secScopes.includes(scope);
          const refLinks = Array.from(sec.querySelectorAll('.ref-chip'));
          let hasVisibleRef = false;
          for (const rl of refLinks) {
            const target = document.getElementById('diag-' + rl.dataset.refId);
            const refOk = target && !target.hidden;
            rl.hidden = !refOk;
            if (refOk) hasVisibleRef = true;
          }
          const refStrip = sec.querySelector('.ref-strip');
          if (refStrip) refStrip.hidden = !hasVisibleRef;

          const showSec = hasVisibleCard || (hasVisibleRef && secScopeOk && !q && activeCat === 'all');
          sec.hidden = !showSec;
          if (showSec) {
            visibleChapterSet.add(sec.dataset.chapter);
            if (sec.dataset.part === '1') part1Visible++;
            else part2Visible++;
          }
        }

        for (const link of tocLinks) {
          link.hidden = !visibleChapterSet.has(link.dataset.tocChapter);
        }

        part1Banner.hidden = part1Visible === 0;
        part2Banner.hidden = part2Visible === 0;
        emptyNotice.hidden = visibleCards > 0;
        tocVisibleCount.textContent = String(visibleCards);
        summaryCount.textContent =
          visibleCards === cards.length
            ? cards.length + ' Übersichten, Formelkarten & SVG-Diagramme · sortiert nach Claudia Dellas (Kap. 01–46)'
            : visibleCards + ' von ' + cards.length + ' Übersichten angezeigt';
      }

      searchInput.addEventListener('input', applyFilters);
      scopeSelect.addEventListener('change', applyFilters);

      for (const btn of catButtons) {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.cat;
          for (const b of catButtons) b.classList.toggle('is-active', b === btn);
          applyFilters();
        });
      }

      btnToggleAll.addEventListener('click', () => {
        allExpanded = !allExpanded;
        for (const c of cards) c.open = allExpanded;
        btnToggleAll.textContent = allExpanded ? 'Alle einklappen' : 'Alle ausklappen';
      });

      btnTheme.addEventListener('click', () => {
        const root = document.documentElement;
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        btnTheme.textContent = next === 'dark' ? '☀️ Hell' : '🌙 Dark';
      });

      btnPrint.addEventListener('click', () => {
        for (const c of cards) c.open = true;
        window.print();
      });

      // Jump-link flash effect & auto-open target card
      document.addEventListener('click', (e) => {
        const ref = e.target.closest('.ref-chip');
        if (!ref) return;
        const target = document.getElementById('diag-' + ref.dataset.refId);
        if (target) {
          target.open = true;
          target.classList.remove('is-flash');
          void target.offsetWidth;
          target.classList.add('is-flash');
          setTimeout(() => target.classList.remove('is-flash'), 1400);
        }
      });

      // Lightweight floating tooltip for drugs & abbreviations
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

      window.addEventListener('scroll', hideTip, { passive: true });
    })();
  </script>
</body>
</html>
`;

fs.writeFileSync(OUT_FILE, html, 'utf8');
console.log(`Generated ${OUT_FILE} (${allEntries.length} diagrams/cards across ${activeChapters.length} Dellas chapters).`);
