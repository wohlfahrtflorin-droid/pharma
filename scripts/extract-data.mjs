import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SOURCE_HTML = path.join(ROOT, 'pharma_5semester_kreuztrainer.html');
const OUT_DIR = path.join(ROOT, 'public', 'data');

const html = fs.readFileSync(SOURCE_HTML, 'utf8');

const qMatch = html.match(/const ALL_QUESTIONS = (\[[\s\S]*?\]);/);
if (!qMatch) {
  throw new Error('Could not find ALL_QUESTIONS in source HTML');
}
const rawQuestions = JSON.parse(qMatch[1]);

const dMatch = html.match(/const KNOWN_DRUGS = (\[[\s\S]*?\]);/);
if (!dMatch) {
  throw new Error('Could not find KNOWN_DRUGS in source HTML');
}
const rawDrugs = JSON.parse(dMatch[1]);

// Map Themenheft chapters/subtopics to exact Dellas 5th-semester chapters (00_-_Info_Pharma_Kapitel_Dellas.pdf)
function mapToDellasChapter(q) {
  const ch = q.chapter;
  const sub = q.subtopic;

  if (ch.startsWith('01 ')) {
    return { chapter: 'Kap. 01 – Grundlagen der Pharmakologie', dellas: 'Dellas Kap. 1', order: 1 };
  }
  if (ch.startsWith('02 ')) {
    return { chapter: 'Kap. 02 – Vegetatives Nervensystem', dellas: 'Dellas Kap. 2', order: 2 };
  }
  if (ch.startsWith('03 ')) {
    if (sub === 'Antiarrhythmika') {
      return { chapter: 'Kap. 05 – Antiarrhythmika', dellas: 'Dellas Kap. 5', order: 5 };
    }
    return {
      chapter: 'Kap. 03–04 – Herz-Kreislauf (RAAS & Gefäßwirksame)',
      dellas: 'Dellas Kap. 3–4',
      order: 3,
    };
  }
  if (ch.startsWith('05 ')) {
    return { chapter: 'Kap. 06 – Arzneimittel im Gerinnungssystem', dellas: 'Dellas Kap. 6', order: 6 };
  }
  if (ch.startsWith('04 ')) {
    return { chapter: 'Kap. 07 – Diuretika & Elektrolyte', dellas: 'Dellas Kap. 7', order: 7 };
  }
  if (ch.startsWith('06 ')) {
    if (sub === 'Glucocorticoide') {
      return { chapter: 'Kap. 09.2 – Glukokortikoide', dellas: 'Dellas Kap. 9.2', order: 9.2 };
    }
    if (sub === 'Diabetes mellitus') {
      return { chapter: 'Kap. 11 – Pankreashormone & orale Antidiabetika', dellas: 'Dellas Kap. 11', order: 11 };
    }
    if (sub === 'Schilddrüse') {
      return { chapter: 'Kap. 12.2 – Schilddrüse', dellas: 'Dellas Kap. 12.2', order: 12.2 };
    }
  }
  if (ch.startsWith('08 ')) {
    return { chapter: 'Kap. 14 – Lungenerkrankungen (Asthma & COPD)', dellas: 'Dellas Kap. 14', order: 14 };
  }
  if (ch.startsWith('12 ')) {
    return { chapter: 'Kap. 23 – Antimikrobielle Substanzen', dellas: 'Dellas Kap. 23', order: 23 };
  }

  throw new Error(`Unmapped chapter/subtopic for Q#${q.id}: ${ch} / ${sub}`);
}

const SUBTOPIC_ORDER = {
  'Kap. 01 – Grundlagen der Pharmakologie': [
    'Pharmakodynamik & Rezeptoren',
    'Pharmakokinetik, Berechnungen & Interaktionen',
  ],
  'Kap. 03–04 – Herz-Kreislauf (RAAS & Gefäßwirksame)': [
    'Hypertonie & RAAS',
    'KHK, Angina pectoris & Nitrate',
    'Herzinsuffizienz & Herzglykoside',
  ],
  'Kap. 23 – Antimikrobielle Substanzen': [
    'Antibiotika & Tuberkulostatika',
    'Virustatika, Antimykotika & Antiparasitäre',
  ],
};

const PK_CALC_IDS = new Set([
  3, 4, 5, 26, 31, 33, 252, 258, 331, 361, 362, 363, 364, 371, 435,
  505, 565, 566, 588, 600, 771, 772, 773, 884, 885, 942, 955, 990,
]);

function getDiagramsForQuestion(q, mapped, haystack) {
  const ds = [];
  const add = (id) => { if (!ds.includes(id)) ds.push(id); };

  if (mapped.chapter.startsWith('Kap. 01')) {
    if (
      [476, 580, 601, 810, 943, 944].includes(q.id) ||
      /\b(ec50|efficacy|effizienz|potenz|partiell\w*\s+agonist|kompetitiv\w*\s+antagonist|dosis-wirkungs)/i.test(haystack)
    ) {
      add('dosis-wirkung');
    }
    if (
      [3, 5, 26, 565, 588, 600, 772, 884, 942].includes(q.id) ||
      /\b(steady[- ]?state|gleichgewichtskonzentration|gleichgewichtsplasmakonzentration|dauerinfusion)\b/i.test(haystack)
    ) {
      add('steady-state');
    }
    if (
      [31, 252, 362, 371, 566, 773, 885, 997].includes(q.id) ||
      /\b(kinetik\s+(nullter|0\.|erster|1\.)\s+ordnung|halbwerts?zeit)\b/i.test(haystack)
    ) {
      add('kinetik-ordnung');
    }
    if (
      [4, 505, 599, 941].includes(q.id) ||
      /\b(bioverfügbarkeit|auc|cmax|tmax)\b/i.test(haystack)
    ) {
      add('auc-bioverfuegbarkeit');
    }
    if (PK_CALC_IDS.has(q.id)) {
      add('pk-formeln');
    }
  } else if (mapped.chapter.startsWith('Kap. 03–04')) {
    if (
      /\b(raas|renin|angiotensin|ace-?hemmer|sartan|bradykinin|aldosteron|captopril|enalapril|ramipril|lisinopril|fosinopril|losartan|valsartan|candesartan|aliskiren|spironolacton|eplerenon)\b/i.test(haystack)
    ) {
      add('raas-schema');
    }
  } else if (mapped.chapter.startsWith('Kap. 06')) {
    if (
      /\b(heparin|enoxaparin|dalteparin|nadroparin|tinzaparin|certoparin|fondaparinux|danaparoid|rivaroxaban|apixaban|edoxaban|dabigatran|hirudin|lepirudin|bivalirudin|argatroban|phenprocoumon|warfarin|protamin|alteplase|reteplase|tenecteplase|streptokinase|urokinase|tranexamsäure|thrombin|faktor\s*xa|antithrombin|aptt|inr|quick|fibrinoly)/i.test(haystack)
    ) {
      add('gerinnung-schema');
    }
  } else if (mapped.chapter.startsWith('Kap. 07')) {
    add('nephron-diuretika');
  }

  return ds;
}

// Unicode-safe boundary matcher (JS \b fails around German umlauts like ä, ö, ü, ß)
const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const drugMatchers = rawDrugs.map((name) => ({
  name,
  re: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(name)}(?![\\p{L}\\p{N}])`, 'iu'),
}));

const seenCanonical = new Map();
let uncertainFixed = 0;
let kTypeParsed = 0;
let tablesParsed = 0;
let exactDuplicates = 0;
const drugFrequency = new Map();

const cleanedWithOrder = [];
for (const q of rawQuestions) {
  let text = String(q.text || '').trim();
  const options = (q.options || []).map((o) => String(o).trim());
  let explanation = String(q.explanation || '').trim();
  let uncertain = Boolean(q.uncertain);
  let uncertainNote = null;

  // 1. Fix missing uncertain flag where explanation contains [Lösung unsicher ...]
  const unsicherRe = /\s*\[(Lösung unsicher[^\]]*)\]\s*/i;
  const uMatch = explanation.match(unsicherRe);
  if (uMatch) {
    uncertain = true;
    uncertainNote = uMatch[1].trim();
    explanation = explanation.replace(unsicherRe, ' ').trim();
    uncertainFixed++;
  }

  // 2. Parse K-type / Aussagenkombinationen: "[1) ... | 2) ... | 3) ... | 4) ...]"
  let statements = null;
  const kMatch = text.match(/\[\s*(1\)[\s\S]+?)\s*\]\s*$/);
  if (kMatch) {
    const parts = kMatch[1]
      .split(/\s*\|\s*/)
      .map((p) => p.replace(/^\d+\)\s*/, '').trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      statements = parts;
      text = text.slice(0, kMatch.index).trim();
      kTypeParsed++;
    }
  }

  // 3. Parse inline table for Question #4 (AUC table)
  let table = null;
  if (q.id === 4 && text.includes('Substanz AUC (oral)')) {
    const marker = 'Substanz AUC (oral)';
    const idx = text.indexOf(marker);
    if (idx > 0) {
      text = text.slice(0, idx).trim();
      table = {
        headers: ['Substanz', 'AUC (oral) [mg·h/l]', 'AUC (i.v.) [mg·h/l]'],
        rows: [
          ['Substanz P', '50', '600'],
          ['Substanz Q', '200', '2000'],
          ['Substanz R', '30', '400'],
          ['Substanz S', '100', '120'],
          ['Substanz T', '45', '90'],
        ],
      };
      tablesParsed++;
    }
  }

  // 4. Drop exact duplicates (same text + same options ignoring trailing period/spacing)
  const normText = text.toLowerCase().replace(/\s+/g, ' ').trim();
  const normOpts = options
    .map((o) => o.toLowerCase().replace(/[.\s]+$/, '').replace(/\s+/g, ' ').trim())
    .join('||');
  const canonicalKey = `${normText}|||${normOpts}`;
  if (seenCanonical.has(canonicalKey)) {
    exactDuplicates++;
    continue;
  }
  seenCanonical.set(canonicalKey, q.id);

  // 5. Map to Dellas chapter structure
  const mapped = mapToDellasChapter(q);

  // 6. Extract mentioned drugs (Unicode-safe)
  const haystack = [text, ...(statements || []), ...options, explanation].join(' ');
  const drugs = [];
  for (const dm of drugMatchers) {
    if (dm.re.test(haystack)) {
      drugs.push(dm.name);
      drugFrequency.set(dm.name, (drugFrequency.get(dm.name) || 0) + 1);
    }
  }

  // 7. Attach relevant didactic SVG diagrams
  const diagrams = getDiagramsForQuestion(q, mapped, haystack);

  const out = {
    id: q.id,
    chapter: mapped.chapter,
    subtopic: q.subtopic,
    dellas: mapped.dellas,
    text,
    options,
    correct: q.correct,
    solutionLetter: q.solutionLetter,
    uncertain,
    explanation,
    drugs,
  };
  if (uncertainNote) out.uncertainNote = uncertainNote;
  if (statements) out.statements = statements;
  if (table) out.table = table;
  if (diagrams.length > 0) out.diagrams = diagrams;

  const subList = SUBTOPIC_ORDER[mapped.chapter] || [];
  const subRank = subList.includes(q.subtopic) ? subList.indexOf(q.subtopic) : 99;
  cleanedWithOrder.push({ out, chOrder: mapped.order, subRank, origIdx: cleanedWithOrder.length });
}

// Sort into exact Dellas book chapter & subtopic order
cleanedWithOrder.sort(
  (a, b) => a.chOrder - b.chOrder || a.subRank - b.subRank || a.origIdx - b.origIdx
);
const cleanedQuestions = cleanedWithOrder.map((x) => x.out);

const catalogDrugs = [...drugFrequency.entries()]
  .sort((a, b) => a[0].localeCompare(b[0], 'de'))
  .map(([name, count]) => ({ name, count }));

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'questions.json'), JSON.stringify(cleanedQuestions), 'utf8');
fs.writeFileSync(path.join(OUT_DIR, 'drugs.json'), JSON.stringify(catalogDrugs), 'utf8');

const chSummary = new Map();
for (const q of cleanedQuestions) {
  chSummary.set(q.chapter, (chSummary.get(q.chapter) || 0) + 1);
}

console.log('Extraction complete (Dellas chapter structure):');
console.log(`  Total questions:  ${cleanedQuestions.length} (dropped ${exactDuplicates} exact duplicates)`);
console.log(`  Uncertain fixed:  ${uncertainFixed}`);
console.log(`  K-type parsed:    ${kTypeParsed}`);
console.log(`  Tables parsed:    ${tablesParsed}`);
console.log(`  Catalog drugs:    ${catalogDrugs.length}`);
console.log('  Chapters:');
for (const [ch, cnt] of chSummary) {
  console.log(`    ${String(cnt).padStart(3)} | ${ch}`);
}
