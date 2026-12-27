import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SOURCE_HTML = path.join(ROOT, 'pharma_5semester_kreuztrainer.html');
const EXTRA_JSON = path.join(ROOT, 'data', 'extra_questions_raw.json');
const OUT_DIR = path.join(ROOT, 'public', 'data');

const html = fs.readFileSync(SOURCE_HTML, 'utf8');

const qMatch = html.match(/const ALL_QUESTIONS = (\[[\s\S]*?\]);/);
if (!qMatch) {
  throw new Error('Could not find ALL_QUESTIONS in source HTML');
}
const raw5SemQuestions = JSON.parse(qMatch[1]).map((q) => ({ ...q, _source: '5sem' }));

const extraQuestions = fs.existsSync(EXTRA_JSON)
  ? JSON.parse(fs.readFileSync(EXTRA_JSON, 'utf8')).map((q) => ({ ...q, _source: 'extra' }))
  : [];

const dMatch = html.match(/const KNOWN_DRUGS = (\[[\s\S]*?\]);/);
if (!dMatch) {
  throw new Error('Could not find KNOWN_DRUGS in source HTML');
}
const baseDrugs = JSON.parse(dMatch[1]);

// Additional high-yield drugs from the Modul & ZNS/Tox chapters
const EXTRA_DRUGS = [
  // Lipidsenker
  'Atorvastatin', 'Simvastatin', 'Pravastatin', 'Rosuvastatin', 'Fluvastatin', 'Lovastatin',
  'Ezetimib', 'Colestyramin', 'Fenofibrat', 'Bezafibrat', 'Gemfibrozil', 'Niacin', 'Alirocumab', 'Evolocumab',
  // Sexualhormone & Knochen
  'Alendronat', 'Zoledronat', 'Raloxifen', 'Tamoxifen', 'Anastrozol', 'Letrozol', 'Denosumab', 'Teriparatid',
  'Estradiol', 'Ethinylestradiol', 'Levonorgestrel', 'Mifepriston', 'Finasterid', 'Flutamid', 'Leuprorelin',
  // Analgetika (NSAR & Opioide)
  'Celecoxib', 'Etoricoxib', 'Naproxen', 'Piroxicam', 'Meloxicam', 'Phenylbutazon', 'Metamizol',
  'Tramadol', 'Tilidin', 'Tapentadol', 'Oxycodon', 'Hydromorphon', 'Buprenorphin', 'Pethidin', 'Piritramid',
  'Codein', 'Dihydrocodein', 'Methadon', 'Levomethadon', 'Loperamid', 'Naloxon', 'Naltrexon', 'Methylnaltrexon',
  'Sufentanil', 'Alfentanil', 'Remifentanil',
  // Immunsuppression, Rheuma, Allergie & Gicht
  'Allopurinol', 'Febuxostat', 'Probenecid', 'Benzbromaron', 'Colchicin', 'Rasburicase',
  'Ciclosporin', 'Tacrolimus', 'Sirolimus', 'Everolimus', 'Mycophenolat', 'Azathioprin', 'Leflunomid', 'Sulfasalazin',
  'Infliximab', 'Adalimumab', 'Etanercept', 'Rituximab', 'Tocilizumab', 'Basiliximab', 'Chloroquin', 'Hydroxychloroquin',
  'Diphenhydramin', 'Dimenhydrinat', 'Doxylamin', 'Promethazin', 'Cetirizin', 'Loratadin', 'Desloratadin', 'Fexofenadin',
  'Cimetidin', 'Ranitidin', 'Famotidin',
  // Anästhesie & Muskelrelaxanzien
  'Propofol', 'Thiopental', 'Etomidat', 'Ketamin', 'Esketamin', 'Midazolam',
  'Sevofluran', 'Desfluran', 'Isofluran', 'Halothan', 'Lachgas',
  'Bupivacain', 'Ropivacain', 'Mepivacain', 'Prilocain', 'Articain', 'Procain', 'Tetracain',
  'Succinylcholin', 'Suxamethonium', 'Rocuronium', 'Vecuronium', 'Pancuronium', 'Atracurium', 'Cisatracurium', 'Mivacurium',
  'Sugammadex', 'Dantrolen', 'Baclofen', 'Tizanidin', 'Botulinumtoxin',
  // ZNS & Psyche
  'Lithium', 'Fluoxetin', 'Citalopram', 'Escitalopram', 'Sertralin', 'Paroxetin', 'Fluvoxamin',
  'Venlafaxin', 'Duloxetin', 'Mirtazapin', 'Bupropion', 'Trazodon', 'Moclobemid', 'Tranylcypromin',
  'Amitriptylin', 'Imipramin', 'Clomipramin', 'Doxepin', 'Nortriptylin', 'Trimipramin', 'Johanniskraut',
  'Haloperidol', 'Chlorpromazin', 'Fluphenazin', 'Melperon', 'Pipamperon',
  'Clozapin', 'Olanzapin', 'Quetiapin', 'Risperidon', 'Aripiprazol', 'Amisulprid', 'Ziprasidon', 'Paliperidon',
  'Diazepam', 'Lorazepam', 'Oxazepam', 'Alprazolam', 'Clonazepam', 'Temazepam', 'Flunitrazepam', 'Zolpidem', 'Zopiclon',
  'Buspiron', 'Flumazenil', 'Phenobarbital', 'Pentobarbital',
  'Carbamazepin', 'Oxcarbazepin', 'Valproinsäure', 'Valproat', 'Lamotrigin', 'Levetiracetam', 'Topiramat',
  'Ethosuximid', 'Phenytoin', 'Gabapentin', 'Pregabalin', 'Vigabatrin', 'Tiagabin', 'Lacosamid',
  'Levodopa', 'Carbidopa', 'Benserazid', 'Pramipexol', 'Ropinirol', 'Bromocriptin', 'Apomorphin',
  'Selegilin', 'Rasagilin', 'Entacapon', 'Tolcapon', 'Amantadin', 'Biperiden',
  'Donepezil', 'Rivastigmin', 'Galantamin', 'Memantin',
  'Sumatriptan', 'Rizatriptan', 'Ergotamin', 'Ondansetron', 'Granisetron', 'Aprepitant', 'Domperidon', 'Metoclopramid',
  // Magen-Darm-Trakt
  'Omeprazol', 'Pantoprazol', 'Esomeprazol', 'Lansoprazol', 'Sucralfat', 'Misoprostol', 'Pirenzepin',
  'Mesalazin', 'Budesonid', 'Lactulose', 'Macrogol', 'Bisacodyl', 'Natriumpicosulfat', 'Sennesblätter', 'Rizinusöl',
  'Butylscopolamin', 'Octreotid', 'Ursodeoxycholsäure',
  // Onkologie & Zytostatika
  'Cisplatin', 'Carboplatin', 'Oxaliplatin', 'Cyclophosphamid', 'Ifosfamid', 'Mesna', 'Chlorambucil', 'Busulfan', 'Melphalan', 'Temozolomid',
  'Doxorubicin', 'Daunorubicin', 'Epirubicin', 'Bleomycin', 'Dactinomycin', 'Mitomycin',
  'Fluorouracil', '5-FU', 'Capecitabin', 'Cytarabin', 'Gemcitabin', 'Mercaptopurin', 'Thioguanin', 'Fludarabin', 'Pemetrexed',
  'Vincristin', 'Vinblastin', 'Vinorelbin', 'Paclitaxel', 'Docetaxel', 'Irinotecan', 'Topotecan', 'Etoposid',
  'Imatinib', 'Trastuzumab', 'Bevacizumab', 'Cetuximab', 'Erlotinib', 'Gefitinib', 'Sunitinib', 'Sorafenib', 'Bortezomib',
  'Asparaginase', 'Hydroxyurea', 'Filgrastim', 'All-trans-Retinsäure',
  // Toxikologie & Antidote
  'Acetylcystein', 'N-Acetylcystein', 'Fomepizol', 'Ethanol', 'Atropin', 'Obidoxim', 'Pralidoxim', 'Physostigmin',
  'Deferoxamin', 'Dimercaprol', 'DMPS', 'DMSA', 'Penicillamin', 'EDTA', 'Methylenblau', '4-DMAP', 'Hydroxocobalamin',
  'Natriumthiosulfat', 'Aktivkohle', 'Prussian Blue', 'Berliner Blau', 'Glukagon', 'Lipidemulsion',
];

const rawDrugs = [...new Set([...baseDrugs, ...EXTRA_DRUGS])];

// Map questions to exact Dellas chapters (00_-_Info_Pharma_Kapitel_Dellas.pdf)
function mapToDellasChapter(q) {
  if (q._source === '5sem') {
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
    throw new Error(`Unmapped 5sem chapter/subtopic for Q#${q.id}: ${ch} / ${sub}`);
  }

  // Extra 352 questions mapped by Themenheft subtopic to Dellas chapters
  const sub = q.subtopic;
  if (sub === 'Sexualhormone & Knochen') {
    return { chapter: 'Kap. 09 – Sexualhormone & Knochen', dellas: 'Dellas Kap. 9/36', order: 9.0 };
  }
  if (sub === 'Lipidsenker') {
    return { chapter: 'Kap. 13 – Lipidsenker', dellas: 'Dellas Kap. 13/38', order: 13 };
  }
  if (sub === 'Magen-Darm-Trakt') {
    return { chapter: 'Kap. 15 – Magen-Darm-Trakt', dellas: 'Dellas Kap. 15/34', order: 15 };
  }
  if (sub === 'NSAR & Nicht-Opioid-Analgetika' || sub === 'Opioide & Schmerztherapie') {
    return { chapter: 'Kap. 16 – Analgetika (NSAR & Opioide)', dellas: 'Dellas Kap. 16/39', order: 16 };
  }
  if (sub === 'Narkose & Lokalanästhesie' || sub === 'Muskelrelaxanzien') {
    return { chapter: 'Kap. 17 – Anästhetika & Muskelrelaxanzien', dellas: 'Dellas Kap. 17', order: 17 };
  }
  if (
    sub === 'Antidepressiva & Lithium' ||
    sub === 'Antipsychotika' ||
    sub === 'Hypnotika, Anxiolytika & Benzodiazepine' ||
    sub === 'Antiepileptika' ||
    sub === 'Parkinson, Demenz, Migräne & Antiemetika'
  ) {
    return { chapter: 'Kap. 18–22 – ZNS & Psyche', dellas: 'Dellas Kap. 18–22', order: 18 };
  }
  if (sub === 'Zytostatika & Tumortherapie') {
    return { chapter: 'Kap. 24 – Zytostatika & Onkologie', dellas: 'Dellas Kap. 24', order: 24 };
  }
  if (sub === 'Immunsuppression, Rheuma, Allergie & Gicht') {
    return { chapter: 'Kap. 25 – Immunsuppression, Rheuma, Allergie & Gicht', dellas: 'Dellas Kap. 25/40', order: 25 };
  }
  if (sub === 'Vergiftungen & Antidote') {
    return { chapter: 'Kap. 46 – Toxikologie & Vergiftungen', dellas: 'Dellas Kap. 46', order: 46 };
  }
  if (sub === 'Klinische Pharmakologie & Arzneimittelsicherheit') {
    return { chapter: 'Klinische Pharmakologie', dellas: 'Klinische Pharma', order: 50 };
  }

  throw new Error(`Unmapped extra subtopic for Q#${q.id}: ${sub}`);
}

// Assign Prüfungs-Scopes per 00_-_Info_Pharma_Kapitel_Dellas.pdf
const GICHT_RE = /\b(gicht|harnsäure|allopurinol|probenecid|colchicin|febuxostat|benzbromaron|rasburicase|urat|alkalicitrat)/i;

function getExamsForQuestion(q, mapped, haystack) {
  const exams = [];
  const add = (e) => {
    if (!exams.includes(e)) exams.push(e);
  };

  if (q._source === '5sem') {
    add('allg');
  }

  const ch = mapped.chapter;
  // Modul Herz (Dellas Kap. 26–30: Herzinsuffizienz, KHK, Arrhythmien, Gerinnung, Hypertonie)
  if (ch.startsWith('Kap. 03–04') || ch.startsWith('Kap. 05') || ch.startsWith('Kap. 06')) {
    add('modul_herz');
  }
  // Modul Lunge (Dellas Kap. 33: Asthma/COPD)
  if (ch.startsWith('Kap. 14')) {
    add('modul_lunge');
  }
  // Modul Niere (Dellas Kap. 35, 37 + explizit bestätigt: Diuretika + Diabetes + Schilddrüse)
  if (ch.startsWith('Kap. 07') || ch.startsWith('Kap. 11') || ch.startsWith('Kap. 12.2')) {
    add('modul_niere');
  }
  // Modul Gastro (Dellas Kap. 13, 15, 34)
  if (ch.startsWith('Kap. 13') || ch.startsWith('Kap. 15')) {
    add('modul_gastro');
  }
  // Modul MSK (Dellas Kap. 6, 12, 16, 17, 29, 36, 38: Gerinnung, Schilddrüse, Sexualhormone/Knochen, Analgetika, Anästhesie/Muskelrelax., Lipidsenker & Gicht)
  if (
    ch.startsWith('Kap. 06') ||
    ch.startsWith('Kap. 12.2') ||
    ch.startsWith('Kap. 09 –') ||
    ch.startsWith('Kap. 16') ||
    ch.startsWith('Kap. 17') ||
    ch.startsWith('Kap. 13') ||
    (ch.startsWith('Kap. 25') && GICHT_RE.test(haystack))
  ) {
    add('modul_msk');
  }
  // Modul System (Dellas Kap. 9, 16, 23, 24, 25, 39, 40)
  if (
    ch.startsWith('Kap. 09.2') ||
    ch.startsWith('Kap. 09 –') ||
    ch.startsWith('Kap. 16') ||
    ch.startsWith('Kap. 23') ||
    ch.startsWith('Kap. 24') ||
    ch.startsWith('Kap. 25')
  ) {
    add('modul_system');
  }
  // ZNS, Psyche & Tox (später / Klinische Pharma)
  if (ch.startsWith('Kap. 18–22') || ch.startsWith('Kap. 46') || ch.startsWith('Klinische Pharmakologie')) {
    add('zns_tox');
  }

  return exams;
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
  'Kap. 16 – Analgetika (NSAR & Opioide)': [
    'NSAR & Nicht-Opioid-Analgetika',
    'Opioide & Schmerztherapie',
  ],
  'Kap. 17 – Anästhetika & Muskelrelaxanzien': [
    'Narkose & Lokalanästhesie',
    'Muskelrelaxanzien',
  ],
  'Kap. 18–22 – ZNS & Psyche': [
    'Antidepressiva & Lithium',
    'Antipsychotika',
    'Hypnotika, Anxiolytika & Benzodiazepine',
    'Antiepileptika',
    'Parkinson, Demenz, Migräne & Antiemetika',
  ],
  'Kap. 23 – Antimikrobielle Substanzen': [
    'Antibiotika & Tuberkulostatika',
    'Virustatika, Antimykotika & Antiparasitäre',
  ],
};

const PK_CALC_IDS = new Set([
  3, 4, 5, 26, 31, 33, 252, 258, 331, 333, 361, 362, 363, 364, 371, 435,
  505, 565, 566, 588, 600, 771, 772, 773, 833, 884, 885, 942, 955, 979, 990,
]);

function getDiagramsForQuestion(q, mapped, haystack) {
  const ds = [];
  const add = (id) => {
    if (!ds.includes(id)) ds.push(id);
  };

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
  } else if (PK_CALC_IDS.has(q.id)) {
    add('pk-formeln');
  }

  return ds;
}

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

const allRaw = [...raw5SemQuestions, ...extraQuestions];
const cleanedWithOrder = [];

for (const q of allRaw) {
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

  // 4. Map chapter & exams
  const mapped = mapToDellasChapter(q);
  const haystack = [text, ...(statements || []), ...options, explanation].join(' ');
  const exams = getExamsForQuestion(q, mapped, haystack);

  // 5. Drop exact duplicates (same text + same options ignoring trailing period/spacing)
  const normText = text.toLowerCase().replace(/\s+/g, ' ').trim();
  const normOpts = options
    .map((o) => o.toLowerCase().replace(/[.\s]+$/, '').replace(/\s+/g, ' ').trim())
    .join('||');
  const canonicalKey = `${normText}|||${normOpts}`;
  if (seenCanonical.has(canonicalKey)) {
    const existingObj = seenCanonical.get(canonicalKey);
    // Merge any exam tags from the duplicate onto the kept canonical question
    for (const ex of exams) {
      if (!existingObj.exams.includes(ex)) existingObj.exams.push(ex);
    }
    exactDuplicates++;
    continue;
  }

  // 6. Extract mentioned drugs (Unicode-safe)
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
    exams,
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

  seenCanonical.set(canonicalKey, out);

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
const examSummary = new Map();
for (const q of cleanedQuestions) {
  chSummary.set(q.chapter, (chSummary.get(q.chapter) || 0) + 1);
  for (const ex of q.exams) {
    examSummary.set(ex, (examSummary.get(ex) || 0) + 1);
  }
}

console.log('Extraction complete (Full Dellas catalog + Exam Scopes):');
console.log(`  Total unique questions: ${cleanedQuestions.length} (from ${allRaw.length}, dropped ${exactDuplicates} exact duplicates)`);
console.log(`  Uncertain fixed:        ${uncertainFixed}`);
console.log(`  K-type parsed:          ${kTypeParsed}`);
console.log(`  Tables parsed:          ${tablesParsed}`);
console.log(`  Catalog drugs:          ${catalogDrugs.length}`);
console.log('  Exam scopes:');
for (const ex of ['allg', 'modul_herz', 'modul_lunge', 'modul_niere', 'modul_gastro', 'modul_msk', 'modul_system', 'zns_tox']) {
  console.log(`    ${String(examSummary.get(ex) || 0).padStart(4)} | ${ex}`);
}
console.log('  Chapters:');
for (const [ch, cnt] of chSummary) {
  console.log(`    ${String(cnt).padStart(4)} | ${ch}`);
}
