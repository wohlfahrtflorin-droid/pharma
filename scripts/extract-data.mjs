import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SOURCE_HTML = path.join(ROOT, 'pharma_5semester_kreuztrainer.html');
const EXTRA_JSON = path.join(ROOT, 'data', 'extra_questions_raw.json');
const DELLAS_MAP_JSON = path.join(ROOT, 'data', 'dellas_mapping.json');
const OUT_DIR = path.join(ROOT, 'public', 'data');

const DELLAS_MAPPING = JSON.parse(fs.readFileSync(DELLAS_MAP_JSON, 'utf8'));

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

// Exact Claudia Dellas "Kurzlehrbuch Pharmakologie" chapter catalog (Kap. 01–46)
const DELLAS_CHAPTERS = {
  // Teil I – Allgemeine Pharmakologie (Kap. 01–25)
  '01':   { chapter: 'Kap. 01 – Grundlagen der Pharmakologie', dellas: 'Dellas Kap. 1', order: 1, defaultSubtopic: 'Grundlagen der Pharmakologie' },
  '02':   { chapter: 'Kap. 02 – Vegetatives Nervensystem', dellas: 'Dellas Kap. 2', order: 2, defaultSubtopic: 'Vegetatives Nervensystem' },
  '03':   { chapter: 'Kap. 03 – Renin-Angiotensin-Aldosteron-System', dellas: 'Dellas Kap. 3', order: 3, defaultSubtopic: 'RAAS' },
  '04':   { chapter: 'Kap. 04 – Gefäßwirksame Pharmaka', dellas: 'Dellas Kap. 4', order: 4, defaultSubtopic: 'Gefäßwirksame Pharmaka' },
  '05':   { chapter: 'Kap. 05 – Antiarrhythmika', dellas: 'Dellas Kap. 5', order: 5, defaultSubtopic: 'Antiarrhythmika & Digitalis' },
  '06':   { chapter: 'Kap. 06 – Arzneimittel im Gerinnungssystem', dellas: 'Dellas Kap. 6', order: 6, defaultSubtopic: 'Gerinnungssystem' },
  '07':   { chapter: 'Kap. 07 – Diuretika', dellas: 'Dellas Kap. 7', order: 7, defaultSubtopic: 'Diuretika' },
  '08':   { chapter: 'Kap. 08 – Hypothalamische & hypophysäre Hormone', dellas: 'Dellas Kap. 8', order: 8, defaultSubtopic: 'Hypothalamus & Hypophyse' },
  '09.1': { chapter: 'Kap. 09.1 – Sexualhormone (Steroidhormone)', dellas: 'Dellas Kap. 9', order: 9.1, defaultSubtopic: 'Sexualhormone & Hormontherapie' },
  '09.2': { chapter: 'Kap. 09.2 – Glukokortikoide', dellas: 'Dellas Kap. 9.2', order: 9.2, defaultSubtopic: 'Glukokortikoide' },
  '10':   { chapter: 'Kap. 10 – Gewebshormone (Histamin & Serotonin)', dellas: 'Dellas Kap. 10', order: 10, defaultSubtopic: 'Gewebshormone, Histamin & Anaphylaxie' },
  '11':   { chapter: 'Kap. 11 – Pankreashormone & orale Antidiabetika', dellas: 'Dellas Kap. 11', order: 11, defaultSubtopic: 'Insulin & Antidiabetika' },
  '12.2': { chapter: 'Kap. 12.2 – Schilddrüsenpharmaka', dellas: 'Dellas Kap. 12.2', order: 12.2, defaultSubtopic: 'Schilddrüse' },
  '12.3': { chapter: 'Kap. 12.3 – Kalzium- & Knochenstoffwechsel', dellas: 'Dellas Kap. 12', order: 12.3, defaultSubtopic: 'Kalzium & Knochen' },
  '13':   { chapter: 'Kap. 13 – Lipid- & Harnsäuresenker', dellas: 'Dellas Kap. 13', order: 13, defaultSubtopic: 'Lipidsenker' },
  '14':   { chapter: 'Kap. 14 – Pharmaka bei Lungenerkrankungen', dellas: 'Dellas Kap. 14', order: 14, defaultSubtopic: 'Atemwegspharmaka' },
  '15':   { chapter: 'Kap. 15 – Magen- & Darmfunktion', dellas: 'Dellas Kap. 15', order: 15, defaultSubtopic: 'Magen-Darm-Trakt' },
  '16':   { chapter: 'Kap. 16 – Analgetika & NSAR', dellas: 'Dellas Kap. 16', order: 16, defaultSubtopic: 'Analgetika & NSAR' },
  '17':   { chapter: 'Kap. 17 – Anästhetika & Muskelrelaxanzien', dellas: 'Dellas Kap. 17', order: 17, defaultSubtopic: 'Narkose & Lokalanästhesie' },
  '18':   { chapter: 'Kap. 18 – Benzodiazepine & Hypnotika', dellas: 'Dellas Kap. 18', order: 18, defaultSubtopic: 'Benzodiazepine & Hypnotika' },
  '19':   { chapter: 'Kap. 19 – Neuroleptika (Antipsychotika)', dellas: 'Dellas Kap. 19', order: 19, defaultSubtopic: 'Antipsychotika' },
  '20':   { chapter: 'Kap. 20 – Antidepressiva & Antidementiva', dellas: 'Dellas Kap. 20', order: 20, defaultSubtopic: 'Antidepressiva, Lithium & Antidementiva' },
  '21':   { chapter: 'Kap. 21 – Antiepileptika', dellas: 'Dellas Kap. 21', order: 21, defaultSubtopic: 'Antiepileptika' },
  '22':   { chapter: 'Kap. 22 – Antiparkinsonmittel', dellas: 'Dellas Kap. 22', order: 22, defaultSubtopic: 'Antiparkinsonmittel' },
  '23':   { chapter: 'Kap. 23 – Antimikrobielle Substanzen', dellas: 'Dellas Kap. 23', order: 23, defaultSubtopic: 'Antibiotika & Tuberkulostatika' },
  '24':   { chapter: 'Kap. 24 – Zytostatika', dellas: 'Dellas Kap. 24', order: 24, defaultSubtopic: 'Zytostatika & Tumortherapie' },
  '25':   { chapter: 'Kap. 25 – Immunsystem & Immunsuppressiva', dellas: 'Dellas Kap. 25', order: 25, defaultSubtopic: 'Immunsuppression & Biologika' },

  // Teil II – Spezielle Pharmakologie (Kap. 26–46)
  '26':   { chapter: 'Kap. 26 – Blutdrucktherapie', dellas: 'Dellas Kap. 26', order: 26, defaultSubtopic: 'Blutdrucktherapie' },
  '27':   { chapter: 'Kap. 27 – Therapie der Herzinsuffizienz', dellas: 'Dellas Kap. 27', order: 27, defaultSubtopic: 'Herzinsuffizienz' },
  '28':   { chapter: 'Kap. 28 – Therapie der koronaren Herzkrankheit', dellas: 'Dellas Kap. 28', order: 28, defaultSubtopic: 'Koronare Herzkrankheit' },
  '29':   { chapter: 'Kap. 29 – Antithrombotische & thrombolytische Therapie', dellas: 'Dellas Kap. 29', order: 29, defaultSubtopic: 'Antithrombotische Therapie' },
  '30':   { chapter: 'Kap. 30 – Therapie von Herzrhythmusstörungen', dellas: 'Dellas Kap. 30', order: 30, defaultSubtopic: 'Herzrhythmusstörungen' },
  '31':   { chapter: 'Kap. 31 – Wasser-, Elektrolyt- & Säure-Basen-Haushalt', dellas: 'Dellas Kap. 31', order: 31, defaultSubtopic: 'Elektrolyte & Osmotherapie' },
  '32':   { chapter: 'Kap. 32 – Therapie von Anämien', dellas: 'Dellas Kap. 32', order: 32, defaultSubtopic: 'Anämien' },
  '33':   { chapter: 'Kap. 33 – Therapie von Atemwegserkrankungen', dellas: 'Dellas Kap. 33', order: 33, defaultSubtopic: 'Asthma- & COPD-Therapie' },
  '34':   { chapter: 'Kap. 34 – Therapie von Erkrankungen im GI-Trakt', dellas: 'Dellas Kap. 34', order: 34, defaultSubtopic: 'GI-Erkrankungen & Emesis' },
  '35':   { chapter: 'Kap. 35 – Therapie von Schilddrüsenerkrankungen', dellas: 'Dellas Kap. 35', order: 35, defaultSubtopic: 'Schilddrüsenerkrankungen' },
  '36':   { chapter: 'Kap. 36 – Therapie der Osteoporose', dellas: 'Dellas Kap. 36', order: 36, defaultSubtopic: 'Osteoporose' },
  '37':   { chapter: 'Kap. 37 – Therapie des Diabetes mellitus', dellas: 'Dellas Kap. 37', order: 37, defaultSubtopic: 'Diabetes-Therapie' },
  '38':   { chapter: 'Kap. 38 – Therapie von Hyperlipoproteinämien & Gicht', dellas: 'Dellas Kap. 38', order: 38, defaultSubtopic: 'Hyperlipidämie & Gicht' },
  '39':   { chapter: 'Kap. 39 – Praktische Schmerztherapie', dellas: 'Dellas Kap. 39', order: 39, defaultSubtopic: 'Praktische Schmerztherapie' },
  '40':   { chapter: 'Kap. 40 – Therapie rheumatischer Erkrankungen', dellas: 'Dellas Kap. 40', order: 40, defaultSubtopic: 'Rheumatische Erkrankungen' },
  '41':   { chapter: 'Kap. 41 – Antimikrobielle Therapie', dellas: 'Dellas Kap. 41', order: 41, defaultSubtopic: 'Klinische Infektionstherapie' },
  '42':   { chapter: 'Kap. 42 – Therapie neurologischer Erkrankungen', dellas: 'Dellas Kap. 42', order: 42, defaultSubtopic: 'Neurologische Erkrankungen' },
  '43':   { chapter: 'Kap. 43 – Therapie psychiatrischer Erkrankungen', dellas: 'Dellas Kap. 43', order: 43, defaultSubtopic: 'Psychiatrische Erkrankungen' },
  '44':   { chapter: 'Kap. 44 – Therapie von Haut- & Augenerkrankungen', dellas: 'Dellas Kap. 44', order: 44, defaultSubtopic: 'Haut- & Augenerkrankungen' },
  '45':   { chapter: 'Kap. 45 – Gynäkologie, Urologie & Anästhesie', dellas: 'Dellas Kap. 45', order: 45, defaultSubtopic: 'Urologie & Gynäkologie' },
  '46':   { chapter: 'Kap. 46 – Therapie von Vergiftungen', dellas: 'Dellas Kap. 46', order: 46, defaultSubtopic: 'Vergiftungen & Antidote' },
};

// Strict Prüfungs-Scope assignment directly per 00_-_Info_Pharma_Kapitel_Dellas.pdf
const EXAM_SCOPE_CHAPTERS = {
  allg: new Set(['01', '02', '03', '04', '05', '06', '07', '09.2', '11', '12.2', '14', '23']),
  modul_herz: new Set(['26', '27', '28', '29', '30']),
  modul_lunge: new Set(['33']),
  modul_niere: new Set(['35', '37']),
  modul_gastro: new Set(['13', '15', '34']),
  modul_msk: new Set(['06', '12.2', '12.3', '16', '17', '29', '36', '38']),
  modul_system: new Set(['09.1', '09.2', '16', '23', '24', '25', '39', '40']),
};

const GICHT_RE = /\b(gicht|harnsäure|allopurinol|probenecid|colchicin|febuxostat|benzbromaron|rasburicase|urat|alkalicitrat|xanthinoxidase)/i;
const ANTIEMETIK_RE = /\b(antiemet|ondansetron|aprepitant|metoclopramid|domperidon|dimenhydrinat|scopolamin|übelkeit|erbrechen|emesis|5-ht\s*3|nk1)/i;
const MIGRAENE_RE = /\b(migräne|triptan|sumatriptan|rizatriptan|ergotamin|kopfschmerz)/i;
const EPILEPSIE_RE = /\b(epilep|anfall|anfälle|status epilepticus|absence|krampf|valproat|carbamazepin|phenytoin|ethosuximid|levetiracetam|lamotrigin)/i;

function mapToDellasChapter(q, haystack) {
  const code = DELLAS_MAPPING[String(q.id)];
  if (!code || !DELLAS_CHAPTERS[code]) {
    throw new Error(`Missing or invalid Dellas mapping for Q#${q.id}: ${code}`);
  }
  const meta = DELLAS_CHAPTERS[code];

  // Derive clean, chapter-coherent subtopic label
  let subtopic = meta.defaultSubtopic;
  if (code === '01') {
    if (q.subtopic === 'Pharmakodynamik & Rezeptoren') {
      subtopic = 'Pharmakodynamik & Rezeptoren';
    } else if (q.subtopic === 'Klinische Pharmakologie & Arzneimittelsicherheit') {
      subtopic = 'Klinische Pharmakologie & Studien';
    } else {
      subtopic = 'Pharmakokinetik, Berechnungen & Interaktionen';
    }
  } else if (code === '05') {
    subtopic = /\b(digoxin|digitoxin|digitalis|herzglykosid)/i.test(haystack)
      ? 'Digitalisglykoside'
      : 'Antiarrhythmika';
  } else if (code === '13') {
    subtopic = GICHT_RE.test(haystack) ? 'Gicht & Harnsäuresenker' : 'Lipidsenker';
  } else if (code === '15') {
    subtopic = ANTIEMETIK_RE.test(haystack) ? 'Antiemetika & Prokinetika' : 'Magen-Darm-Trakt';
  } else if (code === '16') {
    subtopic = q.subtopic === 'Opioide & Schmerztherapie'
      ? 'Opioide & Schmerztherapie'
      : 'NSAR & Nicht-Opioid-Analgetika';
  } else if (code === '17') {
    subtopic = q.subtopic === 'Muskelrelaxanzien'
      ? 'Muskelrelaxanzien'
      : 'Narkose & Lokalanästhesie';
  } else if (code === '23') {
    subtopic = q.subtopic === 'Virustatika, Antimykotika & Antiparasitäre'
      ? 'Virustatika, Antimykotika & Antiparasitäre'
      : 'Antibiotika & Tuberkulostatika';
  } else if (code === '34') {
    subtopic = ANTIEMETIK_RE.test(haystack) ? 'Chemotherapie-induzierte Emesis' : 'GI-Erkrankungen';
  } else if (code === '38') {
    subtopic = GICHT_RE.test(haystack) ? 'Gicht-Therapie' : 'Hyperlipoproteinämie-Therapie';
  } else if (code === '42') {
    if (MIGRAENE_RE.test(haystack)) subtopic = 'Migräne-Therapie';
    else if (EPILEPSIE_RE.test(haystack)) subtopic = 'Epilepsie-Therapie';
    else subtopic = 'Parkinson-Therapie';
  }

  return {
    code,
    chapter: meta.chapter,
    dellas: meta.dellas,
    order: meta.order,
    subtopic,
  };
}

function getExamsForChapterCode(code) {
  const exams = [];
  for (const [scopeId, chSet] of Object.entries(EXAM_SCOPE_CHAPTERS)) {
    if (chSet.has(code)) exams.push(scopeId);
  }
  if (exams.length === 0) {
    exams.push('zns_tox');
  }
  return exams;
}

const SUBTOPIC_ORDER = {
  'Kap. 01 – Grundlagen der Pharmakologie': [
    'Pharmakodynamik & Rezeptoren',
    'Pharmakokinetik, Berechnungen & Interaktionen',
    'Klinische Pharmakologie & Studien',
  ],
  'Kap. 05 – Antiarrhythmika': [
    'Antiarrhythmika',
    'Digitalisglykoside',
  ],
  'Kap. 13 – Lipid- & Harnsäuresenker': [
    'Lipidsenker',
    'Gicht & Harnsäuresenker',
  ],
  'Kap. 15 – Magen- & Darmfunktion': [
    'Magen-Darm-Trakt',
    'Antiemetika & Prokinetika',
  ],
  'Kap. 16 – Analgetika & NSAR': [
    'NSAR & Nicht-Opioid-Analgetika',
    'Opioide & Schmerztherapie',
  ],
  'Kap. 17 – Anästhetika & Muskelrelaxanzien': [
    'Narkose & Lokalanästhesie',
    'Muskelrelaxanzien',
  ],
  'Kap. 23 – Antimikrobielle Substanzen': [
    'Antibiotika & Tuberkulostatika',
    'Virustatika, Antimykotika & Antiparasitäre',
  ],
  'Kap. 34 – Therapie von Erkrankungen im GI-Trakt': [
    'GI-Erkrankungen',
    'Chemotherapie-induzierte Emesis',
  ],
  'Kap. 38 – Therapie von Hyperlipoproteinämien & Gicht': [
    'Hyperlipoproteinämie-Therapie',
    'Gicht-Therapie',
  ],
  'Kap. 42 – Therapie neurologischer Erkrankungen': [
    'Migräne-Therapie',
    'Epilepsie-Therapie',
    'Parkinson-Therapie',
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

  if (mapped.code === '01') {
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
  } else if (mapped.code === '03' || mapped.code === '26' || mapped.code === '27') {
    if (
      /\b(raas|renin|angiotensin|ace-?hemmer|sartan|bradykinin|aldosteron|captopril|enalapril|ramipril|lisinopril|fosinopril|losartan|valsartan|candesartan|aliskiren|spironolacton|eplerenon)\b/i.test(haystack)
    ) {
      add('raas-schema');
    }
  } else if (mapped.code === '06' || mapped.code === '29') {
    if (
      /\b(heparin|enoxaparin|dalteparin|nadroparin|tinzaparin|certoparin|fondaparinux|danaparoid|rivaroxaban|apixaban|edoxaban|dabigatran|hirudin|lepirudin|bivalirudin|argatroban|phenprocoumon|warfarin|protamin|alteplase|reteplase|tenecteplase|streptokinase|urokinase|tranexamsäure|thrombin|faktor\s*xa|antithrombin|aptt|inr|quick|fibrinoly)/i.test(haystack)
    ) {
      add('gerinnung-schema');
    }
  } else if (mapped.code === '07') {
    add('nephron-diuretika');
  } else if (mapped.code === '31') {
    if (/\b(furosemid|torasemid|hydrochlorothiazid|chlorthalidon|acetazolamid|mannit|mannitol|amilorid|triamteren|spironolacton|diuretik)/i.test(haystack)) {
      add('nephron-diuretika');
    }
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

  // 4. Drop exact duplicates first (same text + same options ignoring trailing period/spacing)
  const normText = text.toLowerCase().replace(/\s+/g, ' ').trim();
  const normOpts = options
    .map((o) => o.toLowerCase().replace(/[.\s]+$/, '').replace(/\s+/g, ' ').trim())
    .join('||');
  const canonicalKey = `${normText}|||${normOpts}`;
  if (seenCanonical.has(canonicalKey)) {
    exactDuplicates++;
    continue;
  }

  // 5. Map exact Dellas chapter & strict Info-PDF exam scopes
  const haystack = [text, ...(statements || []), ...options, explanation].join(' ');
  const mapped = mapToDellasChapter(q, haystack);
  const exams = getExamsForChapterCode(mapped.code);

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
    subtopic: mapped.subtopic,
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
  const subRank = subList.includes(mapped.subtopic) ? subList.indexOf(mapped.subtopic) : 99;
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
