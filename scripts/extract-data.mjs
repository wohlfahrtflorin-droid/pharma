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

// Unicode-safe boundary matcher (JS \b fails around German umlauts like ä, ö, ü, ß)
const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const drugMatchers = rawDrugs.map((name) => ({
  name,
  re: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(name)}(?![\\p{L}\\p{N}])`, 'iu'),
}));

// Track exact duplicates (normalized question text + normalized options)
const seenCanonical = new Map();

let uncertainFixed = 0;
let kTypeParsed = 0;
let tablesParsed = 0;
let exactDuplicates = 0;
const drugFrequency = new Map();

const cleanedQuestions = rawQuestions.map((q) => {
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

  // 4. Identify exact duplicates (same text + same options ignoring trailing period/spacing)
  const normText = text.toLowerCase().replace(/\s+/g, ' ').trim();
  const normOpts = options
    .map((o) => o.toLowerCase().replace(/[.\s]+$/, '').replace(/\s+/g, ' ').trim())
    .join('||');
  const canonicalKey = `${normText}|||${normOpts}`;
  let duplicateOf = null;
  if (seenCanonical.has(canonicalKey)) {
    duplicateOf = seenCanonical.get(canonicalKey);
    exactDuplicates++;
  } else {
    seenCanonical.set(canonicalKey, q.id);
  }

  // 5. Extract mentioned drugs (Unicode-safe)
  const haystack = [text, ...(statements || []), ...options, explanation].join(' ');
  const drugs = [];
  for (const dm of drugMatchers) {
    if (dm.re.test(haystack)) {
      drugs.push(dm.name);
      drugFrequency.set(dm.name, (drugFrequency.get(dm.name) || 0) + 1);
    }
  }

  const out = {
    id: q.id,
    chapter: q.chapter,
    subtopic: q.subtopic,
    dellas: q.dellas || q.chapter,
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
  if (duplicateOf !== null) out.duplicateOf = duplicateOf;
  return out;
});

// Build sorted catalog of drugs actually appearing in questions (with counts)
const catalogDrugs = [...drugFrequency.entries()]
  .sort((a, b) => a[0].localeCompare(b[0], 'de'))
  .map(([name, count]) => ({ name, count }));

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(
  path.join(OUT_DIR, 'questions.json'),
  JSON.stringify(cleanedQuestions),
  'utf8'
);
fs.writeFileSync(
  path.join(OUT_DIR, 'drugs.json'),
  JSON.stringify(catalogDrugs),
  'utf8'
);

console.log('Extraction complete:');
console.log(`  Total questions:  ${cleanedQuestions.length}`);
console.log(`  Uncertain fixed:  ${uncertainFixed}`);
console.log(`  K-type parsed:    ${kTypeParsed}`);
console.log(`  Tables parsed:    ${tablesParsed}`);
console.log(`  Exact duplicates: ${exactDuplicates}`);
console.log(`  Catalog drugs:    ${catalogDrugs.length} (from ${rawDrugs.length} known)`);
