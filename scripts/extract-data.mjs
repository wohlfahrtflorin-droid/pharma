import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SOURCE_HTML = path.join(ROOT, 'pharma_5semester_kreuztrainer.html');
const EXTRA_JSON = path.join(ROOT, 'data', 'extra_questions_raw.json');
const DOSIERUNGEN_JSON = path.join(ROOT, 'data', 'dosierungen_raw.json');
const WECHSELWIRKUNGEN_JSON = path.join(ROOT, 'data', 'wechselwirkungen_raw.json');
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

const dosierungenQuestions = fs.existsSync(DOSIERUNGEN_JSON)
  ? JSON.parse(fs.readFileSync(DOSIERUNGEN_JSON, 'utf8')).map((q) => ({ ...q, _source: 'dosierungen' }))
  : [];

const wechselwirkungenQuestions = fs.existsSync(WECHSELWIRKUNGEN_JSON)
  ? JSON.parse(fs.readFileSync(WECHSELWIRKUNGEN_JSON, 'utf8')).map((q) => ({ ...q, _source: 'wechselwirkungen' }))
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
  'Natriumthiosulfat', 'Aktivkohle', 'Prussian Blue', 'Berliner Blau', 'Glucagon', 'Lipidemulsion',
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
  '09.2': { chapter: 'Kap. 09.2 – Glucocorticoide', dellas: 'Dellas Kap. 9.2', order: 9.2, defaultSubtopic: 'Glucocorticoide' },
  '10':   { chapter: 'Kap. 10 – Gewebshormone (Histamin & Serotonin)', dellas: 'Dellas Kap. 10', order: 10, defaultSubtopic: 'Gewebshormone, Histamin & Anaphylaxie' },
  '11':   { chapter: 'Kap. 11 – Pankreashormone & orale Antidiabetika', dellas: 'Dellas Kap. 11', order: 11, defaultSubtopic: 'Insulin & Antidiabetika' },
  '12.2': { chapter: 'Kap. 12.2 – Schilddrüsenpharmaka', dellas: 'Dellas Kap. 12.2', order: 12.2, defaultSubtopic: 'Schilddrüse' },
  '12.3': { chapter: 'Kap. 12.3 – Calcium- & Knochenstoffwechsel', dellas: 'Dellas Kap. 12', order: 12.3, defaultSubtopic: 'Calcium & Knochen' },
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
  const code = q.dellasCode || DELLAS_MAPPING[String(q.id)];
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
  505, 565, 566, 588, 600, 771, 772, 773, 884, 885, 942, 955, 990,
]);

const DOSIERUNG_CALC_IDS = new Set([
  200, 833, 2035, 2036, 2037, 2038, 2039, 2040, 2041, 2042,
]);

const SCHEMA_RULES = [
  {
    id: 'raas-schema',
    homeChapters: ['03', '26', '27'],
    alwaysInHome: ['03'],
    re: /\b(raas|renin|angiotensin|ace-?hemmer|sartan\w*|bradykinin|aldosteron|captopril|enalapril|ramipril|lisinopril|fosinopril|losartan|valsartan|candesartan|aliskiren|spironolacton|eplerenon|sacubitril)\b/gi,
  },
  {
    id: 'gerinnung-schema',
    homeChapters: ['06', '29'],
    alwaysInHome: ['06', '29'],
    re: /\b(heparin|enoxaparin|dalteparin|nadroparin|tinzaparin|certoparin|fondaparinux|danaparoid|rivaroxaban|apixaban|edoxaban|dabigatran|hirudin|lepirudin|bivalirudin|argatroban|phenprocoumon|warfarin|dicumarol|cumarin\w*|protamin|alteplase|reteplase|tenecteplase|streptokinase|urokinase|tranexamsäure|thrombin|faktor\s*xa|antithrombin|aptt|inr|quick|fibrinoly\w*|antikoagul\w*|thrombozytenaggregat\w*|clopidogrel|prasugrel|ticagrelor)\b/gi,
  },
  {
    id: 'nephron-diuretika',
    homeChapters: ['07', '31'],
    alwaysInHome: ['07'],
    re: /\b(furosemid|torasemid|hydrochlorothiazid|hct|chlorthalidon|indapamid|xipamid|acetazolamid|mannit|mannitol|amilorid|triamteren|spironolacton|eplerenon|diuretik\w*|schleifendiuretik\w*|thiazid\w*|carboanhydrase\w*|nkcc2|ncc|enac)\b/gi,
  },
  {
    id: 'betablocker-schema',
    homeChapters: ['02', '03', '05', '26', '27'],
    alwaysInHome: [],
    re: /\b(betablocker\w*|beta-?blocker\w*|β-?blocker\w*|β1-?blocker\w*|β2-?blocker\w*|β-?adrenozeptor-?antagonist\w*|metoprolol\w*|bisoprolol\w*|atenolol|nebivolol|esmolol|propranolol|carvedilol|sotalol|timolol|pindolol|oxprenolol|celiprolol|labetalol|nadolol|betaxolol)\b/gi,
  },
  {
    id: 'adrenozeptor-schema',
    homeChapters: ['02'],
    alwaysInHome: [],
    re: /\b(adrenozeptor\w*|adrenerg\w*|α[12]-?(?:rezeptor\w*|agonist\w*|antagonist\w*|blocker\w*)|β[12]-?(?:rezeptor\w*|agonist\w*|sympathomimetik\w*)|sympathomimetik\w*|sympathikolytik\w*|katecholamin\w*|phenylephrin|xylometazolin|oxymetazolin|etilefrin|prazosin|doxazosin|urapidil|tamsulosin|phentolamin|phenoxybenzamin|clonidin|moxonidin|methyldopa|brimonidin|yohimbin|dobutamin|isoprenalin|orciprenalin|noradrenalin|adrenalin|dopamin|ephedrin|amphetamin|tyramin|kokain)\b/gi,
  },
  {
    id: 'parasympathikus-schema',
    homeChapters: ['02'],
    alwaysInHome: [],
    re: /\b(parasympathomimetik\w*|parasympatholytik\w*|anticholinerg\w*|cholinerg\w*|muskarin\w*|acetylcholin\w*|carbachol|pilocarpin|bethanechol|neostigmin|pyridostigmin|edrophonium|physostigmin|donepezil|rivastigmin|galantamin|atropin|scopolamin|butylscopolamin|trospium|ipratropium|tiotropium|tropicamid|oxybutynin|ache-?hemmer\w*|cholinesterasehemmer\w*)\b/gi,
  },
  {
    id: 'antibiotika-schema',
    homeChapters: ['23', '41'],
    alwaysInHome: ['41'],
    re: /\b(antibiotik\w*|tuberkulostatik\w*|β-?lactam\w*|beta-?lactam\w*|penicillin\w*|flucloxacillin|amoxicillin|ampicillin|piperacillin|cephalosporin\w*|cefazolin|cefuroxim|ceftriaxon|ceftazidim|cefotaxim|cefepim|carbapenem\w*|imipenem|meropenem|glykopeptid\w*|vancomycin|teicoplanin|aminoglykosid\w*|gentamicin|amikacin|streptomycin|tobramycin|tetracyclin\w*|doxycyclin|makrolid\w*|erythromycin|clarithromycin|azithromycin|clindamycin|linezolid|chloramphenicol|bacitracin|fluorchinolon\w*|gyrasehemmer\w*|ciprofloxacin|levofloxacin|moxifloxacin|metronidazol|rifampicin|trimethoprim|sulfamethoxazol|cotrimoxazol|isoniazid|pyrazinamid|ethambutol|fosfomycin|nitrofurantoin|clavulansäure|sulbactam|tazobactam|bakteriurie)\b/gi,
  },
  {
    id: 'antiarrhythmika-schema',
    homeChapters: ['05', '27'],
    alwaysInHome: ['05'],
    re: /\b(antiarrhythmik\w*|vaughan-?williams|chinidin|ajmalin|procainamid|mexiletin|flecainid|propafenon|amiodaron|dronedaron|sotalol|adenosin|ivabradin|digoxin|digitoxin|digitalis|herzglykosid\w*|milrinon|levosimendan|pimobendan|torsades|vorhofflimmern|avnrt|kammerflimmern|arrhythmi\w*)\b/gi,
  },
  {
    id: 'asthma-copd-schema',
    homeChapters: ['14', '33'],
    alwaysInHome: ['14', '33'],
    re: /\b(asthma\w*|copd|bronchodilat\w*|bronchospasm\w*|saba|laba|sama|lama|ics|salbutamol|fenoterol|terbutalin|formoterol|salmeterol|indacaterol|ipratropium|tiotropium|aclidinium|glycopyrronium|budesonid|fluticason|beclometason|montelukast|omalizumab|mepolizumab|theophyllin|roflumilast)\b/gi,
  },
  {
    id: 'antidiabetika-schema',
    homeChapters: ['11', '37'],
    alwaysInHome: ['11', '37'],
    re: /\b(antidiabetik\w*|diabetes|metformin|pioglitazon|glitazon\w*|sglt-?2|empagliflozin|dapagliflozin|glp-?1|semaglutid|liraglutid|exenatid|dpp-?4|sitagliptin|vildagliptin|saxagliptin|sulfonylharnstoff\w*|glibenclamid|glimepirid|glinid\w*|repaglinid|acarbose|glucosidase\w*|insulin\w*|lispro|aspart|glulisin|glargin|detemir|degludec)\b/gi,
  },
  {
    id: 'analgetika-schema',
    homeChapters: ['16', '39'],
    alwaysInHome: ['16', '39'],
    re: /\b(analgetik\w*|nsar|nsaid\w*|coxib\w*|cox-?[12]|ibuprofen|diclofenac|naproxen|indometacin|acetylsalicylsäure|celecoxib|etoricoxib|paracetamol|metamizol|opioid\w*|tramadol|tilidin|codein|morphin|hydromorphon|oxycodon|fentanyl|buprenorphin|methadon|levomethadon|pethidin|naloxon)\b/gi,
  },
  {
    id: 'vasodilatatoren-schema',
    homeChapters: ['04', '26', '28'],
    alwaysInHome: ['04', '28'],
    re: /\b(calciumkanalblocker\w*|kalziumkanalblocker\w*|calciumantagonist\w*|dihydropyridin\w*|amlodipin|felodipin|lercanidipin|nifedipin|isradipin|nitrendipin|nimodipin|verapamil|diltiazem|nitrogly[cz]erin|isosorbid\w*|molsidomin|nitroprussid\w*|minoxidil|diazoxid|hydralazin|dihydralazin|sildenafil|tadalafil|vardenafil|bosentan|nitrattoleranz|vasodilatator\w*)\b/gi,
  },
  {
    id: 'zytostatika-schema',
    homeChapters: ['24'],
    alwaysInHome: ['24'],
    re: /\b(zytostatik\w*|alkylanzi\w*|cyclophosphamid|ifosfamid|mesna|busulfan|chlorambucil|melphalan|temozolomid|cisplatin|carboplatin|oxaliplatin|fluorouracil|5-fu|capecitabin|mercaptopurin|cytarabin|gemcitabin|vincristin|vinblastin|vinorelbin|paclitaxel|docetaxel|etoposid|irinotecan|topotecan|doxorubicin|daunorubicin|epirubicin|bleomycin|dactinomycin|mitomycin|asparaginase|imatinib|trastuzumab|bevacizumab|cetuximab|bortezomib|anthrazyklin\w*|spindelgift\w*|topoisomerase)\b/gi,
  },
  {
    id: 'gi-trakt-schema',
    homeChapters: ['15', '34'],
    alwaysInHome: ['15', '34'],
    re: /\b(protonenpumpen\w*|omeprazol|pantoprazol|esomeprazol|lansoprazol|rabeprazol|h2-?(?:blocker|antagonist|rezeptor)\w*|famotidin|ranitidin|cimetidin|sucralfat|misoprostol|pirenzepin|antiemetik\w*|ondansetron|granisetron|aprepitant|metoclopramid|domperidon|dimenhydrinat|laxan\w*|macrogol|lactulose|bisacodyl|natriumpicosulfat|sennesblätter|rizinusöl|antidiarrhoik\w*|loperamid|mesalazin|ursodeoxycholsäure|prokinetik\w*)\b/gi,
  },
  {
    id: 'antimykotika-virostatika-schema',
    homeChapters: ['23'],
    alwaysInHome: [],
    homeSubtopic: 'Virustatika, Antimykotika & Antiparasitäre',
    re: /\b(antimykotik\w*|amphotericin|nystatin|fluconazol|itraconazol|voriconazol|ketoconazol|clotrimazol|caspofungin|flucytosin|terbinafin|griseofulvin|ergosterol|virostatik\w*|virustatik\w*|aciclovir|valaciclovir|famciclovir|ganciclovir|valganciclovir|foscarnet|oseltamivir|zanamivir|ribavirin|zidovudin|lamivudin|emtricitabin|tenofovir|abacavir|didanosin|stavudin|efavirenz|nevirapin|ritonavir|atazanavir|saquinavir|indinavir|lopinavir|nelfinavir|raltegravir|dolutegravir|enfuvirtid|anthelminthik\w*|praziquantel|niclosamid|albendazol|mebendazol|pyrantel|ivermectin|primaquin|mefloquin|pyrimethamin|pentamidin|artemether|antimalaria\w*)\b/gi,
  },
  {
    id: 'antidote-schema',
    homeChapters: ['46'],
    alwaysInHome: ['46'],
    re: /\b(antidot\w*|intoxikation\w*|vergiftung\w*|überdosier\w*|fomepizol|obidoxim|pralidoxim|pralidoxin|deferoxamin|dimercaprol|dmps|dmsa|succimer|4-dmap|hydroxocobalamin|natriumthiosulfat|methylenblau|toluidinblau|aktivkohle|flumazenil|naloxon|acetylcystein|protamin|lipidemulsion|silymarin|dantrolen)\b/gi,
  },
  {
    id: 'antiepileptika-schema',
    homeChapters: ['21', '42'],
    alwaysInHome: ['21'],
    homeSubtopic: 'Epilepsie-Therapie',
    re: /\b(antiepileptik\w*|antikonvulsiv\w*|epilepsie|status\s+epilepticus|absencen?|phenytoin|carbamazepin|oxcarbazepin|lamotrigin|lacosamid|valproat|valproinsäure|levetiracetam|topiramat|ethosuximid|gabapentin|pregabalin|vigabatrin|tiagabin)\b/gi,
  },
  {
    id: 'immunsuppressiva-schema',
    homeChapters: ['25', '40'],
    alwaysInHome: ['25', '40'],
    re: /\b(immunsuppress\w*|dmard\w*|calcineurin\w*|ciclosporin|cyclosporin|tacrolimus|sirolimus|everolimus|mycophenolat|azathioprin|leflunomid|sulfasalazin|infliximab|adalimumab|etanercept|rituximab|tocilizumab|basiliximab|hydroxychloroquin|rheumatoid\w*\s+arthritis|tnf-?α-?blocker|tnf-?alpha)\b/gi,
  },
  {
    id: 'lipide-gicht-schema',
    homeChapters: ['13', '38'],
    alwaysInHome: ['13', '38'],
    re: /\b(lipidsenker\w*|statin\w*|atorvastatin|simvastatin|rosuvastatin|pravastatin|fluvastatin|lovastatin|ezetimib|alirocumab|evolocumab|pcsk9|colestyramin|fibrat\w*|fenofibrat|bezafibrat|gemfibrozil|niacin|nikotinsäure|nicotinsäure|hyperlipoproteinämie|hypercholesterinämie|gicht\w*|harnsäure\w*|hyperurikämie|urikostatik\w*|urikosurik\w*|allopurinol|febuxostat|probenecid|benzbromaron|colchicin|rasburicase|xanthinoxidase)\b/gi,
  },
  {
    id: 'schilddruese-schema',
    homeChapters: ['12.2', '35'],
    alwaysInHome: ['12.2', '35'],
    re: /\b(schilddrüse\w*|thyreostatik\w*|hyperthyreose|hypothyreose|thyreotoxi\w*|basedow|struma|levothyroxin|l-thyroxin|thyroxin|liothyronin|thiamazol|methimazol|carbimazol|propylthiouracil|perchlorat|kaliumiodid|radioiod|¹³¹i|wolff-chaikoff|plummerung|thyreoperoxidase)\b/gi,
  },
  {
    id: 'neuroleptika-schema',
    homeChapters: ['19'],
    alwaysInHome: ['19'],
    re: /\b(neuroleptik\w*|antipsychotik\w*|schizophren\w*|haloperidol|benperidol|fluphenazin|chlorpromazin|melperon|pipamperon|promethazin|clozapin|olanzapin|quetiapin|risperidon|aripiprazol|amisulprid|ziprasidon|paliperidon|thioridazin|malignes\s+neuroleptisches|frühdyskinesie|spätdyskinesie|akathisie|epms)\b/gi,
  },
  {
    id: 'antidepressiva-schema',
    homeChapters: ['20', '43'],
    alwaysInHome: ['20', '43'],
    re: /\b(antidepressiv\w*|ssri|snri|trizyklik\w*|mao-?hemmer|mao-?inhibitor\w*|fluoxetin|sertralin|citalopram|escitalopram|paroxetin|fluvoxamin|venlafaxin|duloxetin|amitriptylin|imipramin|clomipramin|doxepin|nortriptylin|trimipramin|mirtazapin|bupropion|trazodon|moclobemid|tranylcypromin|johanniskraut|lithium|phasenprophylax\w*|serotonin-?syndrom|cheese-?effekt)\b/gi,
  },
  {
    id: 'glucocorticoide-schema',
    homeChapters: ['09.2'],
    alwaysInHome: ['09.2'],
    re: /\b(glucocorticoid\w*|glukokortikoid\w*|kortikosteroid\w*|corticosteroid\w*|hydrocortison|cortisol|prednisolon|prednison|methylprednisolon|dexamethason|triamcinolon|fludrocortison|mometason|metyrapon|cushing|addison|hüftkopfnekrose|glucocorticoid\s+response\s+element)\b/gi,
  },
  {
    id: 'sexualhormone-schema',
    homeChapters: ['09.1'],
    alwaysInHome: ['09.1'],
    re: /\b(sexualhormon\w*|östrogen\w*|estradiol|ethinylestradiol|gestagen\w*|levonorgestrel|desogestrel|drospirenon|kontrazept\w*|tamoxifen|raloxifen|anastrozol|letrozol|exemestan|fulvestrant|aromatasehemmer\w*|finasterid|dutasterid|flutamid|bicalutamid|cyproteron\w*|leuprorelin|goserelin|antiandrogen\w*|anabol\w*\s+steroid\w*|mifepriston|clomifen|prostatakarzinom|prostatacarzinom|mammakarzinom)\b/gi,
  },
  {
    id: 'histamin-migraene-schema',
    homeChapters: ['10', '42'],
    alwaysInHome: ['10'],
    homeSubtopic: 'Migräne-Therapie',
    re: /\b(antihistaminik\w*|h1-?(?:blocker|antagonist|rezeptor)\w*|diphenhydramin|doxylamin|clemastin|dimetinden|cetirizin|levocetirizin|loratadin|desloratadin|fexofenadin|terfenadin|bilastin|anaphylax\w*|anaphylaktisch\w*|heuschnupfen|urtikaria|migräne\w*|triptan\w*|sumatriptan|rizatriptan|zolmitriptan|naratriptan|ergotamin|erenumab)\b/gi,
  },
  {
    id: 'anaesthetika-schema',
    homeChapters: ['17'],
    alwaysInHome: ['17'],
    re: /\b(lokalanästhetik\w*|narkotik\w*|inhalationsanästhetik\w*|lidocain|bupivacain|ropivacain|mepivacain|articain|prilocain|procain|tetracain|propofol|ketamin|esketamin|thiopental|etomidat|sevofluran|desfluran|isofluran|lachgas|maligne\s+hyperthermie|muskelrelaxan\w*|succinylcholin|suxamethonium|rocuronium|vecuronium|pancuronium|atracurium|cisatracurium|sugammadex)\b/gi,
  },
  {
    id: 'sedativa-hypnotika-schema',
    homeChapters: ['18'],
    alwaysInHome: ['18'],
    re: /\b(benzodiazepin\w*|hypnotik\w*|sedativ\w*|diazepam|lorazepam|oxazepam|temazepam|midazolam|alprazolam|clonazepam|flunitrazepam|zolpidem|zopiclon|barbiturat\w*|phenobarbital|flumazenil|buspiron|anterograde\s+amnesie|gaba-?a)\b/gi,
  },
  {
    id: 'parkinson-schema',
    homeChapters: ['22', '42'],
    alwaysInHome: ['22'],
    re: /\b(parkinson\w*|antiparkinson\w*|l-?dopa|levodopa|carbidopa|benserazid|ropinirol|pramipexol|rotigotin|apomorphin|bromocriptin|cabergolin|selegilin|rasagilin|safinamid|entacapon|tolcapon|opicapon|amantadin|biperiden|decarboxylasehemmer\w*|comt-?hemmer\w*|mao-?b-?hemmer\w*)\b/gi,
  },
];

function countUniqueMatches(re, str) {
  if (!str) return 0;
  re.lastIndex = 0;
  const found = new Set();
  let m;
  while ((m = re.exec(str)) !== null) {
    found.add(m[0].toLowerCase());
    if (found.size >= 4) break;
  }
  return found.size;
}

function getDiagramsForQuestion(q, mapped, parts) {
  const stemText = parts.stemText || '';
  const correctText = parts.correctText || '';
  const explanationText = parts.explanationText || '';
  const focusText = `${stemText} ${correctText} ${explanationText}`;

  const core = [];
  const addCore = (id) => {
    if (!core.includes(id)) core.push(id);
  };

  const isPkCalc = PK_CALC_IDS.has(q.id);
  const isDosCalc = DOSIERUNG_CALC_IDS.has(q.id);

  // 1. Formula cards & PK/PD curves (strictly focused on stem + correct answer + explanation)
  if (isDosCalc) {
    addCore('dosierung-formeln');
  } else if (isPkCalc) {
    addCore('pk-formeln');
  }

  if (mapped.code === '01' || isPkCalc) {
    if (
      [476, 580, 601, 810, 943, 944].includes(q.id) ||
      /\b(ec50|efficacy|effizienz|potenz|partiell\w*\s+agonist|kompetitiv\w*\s+antagonist|dosis-wirkungs)/i.test(focusText)
    ) {
      addCore('dosis-wirkung');
    }
    if (
      [3, 5, 26, 565, 588, 600, 772, 884, 942].includes(q.id) ||
      (!isDosCalc && /\b(steady[- ]?state|gleichgewichtskonzentration|gleichgewichtsplasmakonzentration|dauerinfusion)\b/i.test(focusText))
    ) {
      addCore('steady-state');
    }
    if (
      [31, 252, 362, 371, 566, 773, 885, 997].includes(q.id) ||
      (!isDosCalc && /\b(kinetik\s+(nullter|0\.|erster|1\.)\s+ordnung|halbwerts?zeit)\b/i.test(focusText))
    ) {
      addCore('kinetik-ordnung');
    }
    if (
      [4, 505, 599, 941].includes(q.id) ||
      /\b(bioverfügbarkeit|auc|cmax|tmax)\b/i.test(focusText)
    ) {
      addCore('auc-bioverfuegbarkeit');
    }
  }

  // Pure Kap. 01 calculation questions: keep only the formula card + at most 1 matching PK curve (no distracting drug-group tiles)
  if ((isPkCalc || isDosCalc) && mapped.code === '01') {
    return core.slice(0, 2);
  }

  // 2. Score mechanism & drug-group overview tiles strictly against focusText (NO wrong distractors!) + home chapter
  const scored = [];
  for (const rule of SCHEMA_RULES) {
    // Special guard: Methotrexat belongs to zytostatika only outside rheumatology/immunosuppression chapters
    const hitsCorrect = countUniqueMatches(rule.re, correctText);
    const hitsStem = countUniqueMatches(rule.re, stemText);
    const hitsExpl = countUniqueMatches(rule.re, explanationText);
    let totalHits = hitsCorrect + hitsStem + hitsExpl;

    if (
      rule.id === 'zytostatika-schema' &&
      mapped.code !== '25' &&
      mapped.code !== '40' &&
      /\bmethotrexat\b/i.test(focusText)
    ) {
      totalHits += 1;
    }

    const isHome = rule.homeChapters.includes(mapped.code);
    const isSubtopicHome = Boolean(rule.homeSubtopic && mapped.subtopic === rule.homeSubtopic);
    const isAlwaysHome = rule.alwaysInHome.includes(mapped.code) || isSubtopicHome;

    if (totalHits === 0 && !isAlwaysHome) continue;

    let score = 0;
    if (hitsCorrect > 0) score += 10;
    if (hitsStem > 0) score += 7;
    if (hitsExpl > 0) score += 4;
    score += Math.min(3, totalHits);
    if (isAlwaysHome) {
      score += 12;
    } else if (isHome && totalHits > 0) {
      score += 8;
    }

    scored.push({
      id: rule.id,
      score,
      direct: hitsCorrect > 0 || hitsStem > 0 || isAlwaysHome,
      inCorrect: hitsCorrect > 0,
      isHome: isHome || isAlwaysHome,
    });
  }

  scored.sort((a, b) => b.score - a.score);

  // 3. Assemble final concise list: max 2 tiles total, only the most relevant ones
  const result = [...core.slice(0, 2)];
  const isInteraction = q.collection === 'wechselwirkungen';

  for (const cand of scored) {
    if (result.length >= 2) break;
    if (result.includes(cand.id)) continue;

    if (result.length === 0) {
      result.push(cand.id);
      continue;
    }

    // Second slot: only include if genuinely important (e.g. second drug in interaction, or strong direct hit alongside primary)
    if (core.length > 0) {
      // Already have a formula card or PK curve; add 1 matching clinical tile only if it's a strong home/correct hit
      if (cand.isHome || cand.inCorrect) {
        result.push(cand.id);
      }
      continue;
    }

    const topScore = scored[0].score;
    if (isInteraction && cand.score >= 5) {
      result.push(cand.id);
    } else if (cand.direct && cand.score >= Math.max(10, topScore * 0.6)) {
      result.push(cand.id);
    }
  }

  return result;
}

const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const drugMatchers = rawDrugs.map((name) => ({
  name,
  re: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(name)}(?![\\p{L}\\p{N}])`, 'iu'),
}));

// Manually verified near-duplicate IDs to exclude (keeping the cleaner/richer version)
const DROPPED_DUPLICATE_IDS = new Set([
  116,  // dup of 44
  170,  // dup of 24
  208,  // dup of 142
  243,  // dup of 1058 (1058 spells Clonazepam correctly)
  303,  // broken/uncertain alt-version of 740
  335,  // dup of 7
  344,  // dup of 204
  354,  // dup of 217
  358,  // dup of 184
  411,  // dup of 150
  414,  // dup of 217
  521,  // dup of 231
  523,  // dup of 232
  525,  // dup of 233
  528,  // dup of 235
  529,  // dup of 236
  531,  // dup of 237
  532,  // dup of 238
  535,  // dup of 239
  536,  // dup of 240
  570,  // dup of 250
  665,  // dup of 242
  669,  // dup of 1058
  675,  // dup of 245
  681,  // dup of 247
  685,  // dup of 248
  687,  // dup of 249
  690,  // dup of 250
  831,  // dup of 688
  842,  // dup of 650
  876,  // dup of 828
  877,  // dup of 657
  903,  // dup of 651
  906,  // dup of 656
  916,  // dup of 649
  927,  // dup of 689
  931,  // dup of 658
  966,  // dup of 848
  977,  // dup of 850
  983,  // dup of 856
  1003, // dup of 751
  1013, // dup of 510
  1037, // dup of 677
  1059, // dup of 671
]);

// Previously flagged questions that are pharmacologically clear on closer review (remove '*' flag)
const CLEARED_UNCERTAIN_IDS = new Set([
  128, 218, 235, 286, 482, 487, 500, 519, 559, 578,
  624, 707, 773, 920, 922, 972, 1048, 1055,
]);

// Specific, medically grounded warning notes for the 46 genuinely uncertain/problematic questions
const UNCERTAIN_NOTES = {
  // 1. Fehlerhafte Originalfragen (Druck-, Rechen-, Übersetzungs- oder Logikfehler)
  13: 'Druckfehler im Originaltext: Penicillin-Anaphylaxie ist eine Typ-I-Allergie (IgE); abgedruckt ist fälschlich „Typ2“.',
  101: 'Verdrehter Fragetext: Gemeint ist der Wirkmechanismus (Hemmung der DNA-Gyrase); Resistenz entsteht durch Gyrase-Mutation.',
  204: 'Keine Option erfüllt alle Kriterien (Original: Fenoldopam): Clonidin wirkt über GPCR, ist aber nicht kurzwirksam; Nitroprussid wirkt nicht über GPCR.',
  364: 'Rechenfehler im Originaltext: 1000 mg/Tag ÷ 1,5 mg/L ≈ 27,8 L/h (bei F ≈ 55 % noch weniger); 29,8 L/h liegt nur am nächsten.',
  390: 'Übersetzungsfehler im Originaltext: Acetazolamid macht eine hyperchlorämische, hypokaliämische Azidose – im Text steht fälschlich „hyperkalämisch“.',
  527: 'Druckfehler in Lösung C: Triptane sind selektive 5-HT1B/1D-Agonisten, keine „Antagonisten“.',
  651: 'Keine Option korrekt: Famciclovir/Penciclovir wird durch die virale Thymidinkinase aktiviert und hemmt die DNA-Polymerase (nicht die Thymidinkinase).',
  913: 'Falsches Medikament in Lösung D: Standard bei Kryptokokken-Meningitis ist Amphotericin B + Flucytosin, nicht Ketoconazol (kaum ZNS-gängig).',
  921: 'Frage versehentlich verneint („trifft nicht zu“): A, B, C und E sind alle falsch; nur D (Cisplatin → stark emetogen) trifft zu.',
  973: 'Widerspruch im Originaltext: Gefragt ist bei β-Lactam-Allergie, aber alle 5 Optionen sind β-Lactame (Ceftriaxon hat nur das geringste Kreuzallergierisiko).',

  // 2. Mehrdeutig (2+ richtige bzw. falsche Antworten)
  122: 'Mehrdeutig: Bei homozygot fehlendem LDL-Rezeptor wirken sowohl Atorvastatin (A) als auch der PCSK9-Hemmer Alirocumab (E) nicht bzw. kaum.',
  215: 'Mehrdeutig: Neben Erythromycin (D) ist auch Azithromycin (B) ein in der Schwangerschaft gut einsetzbares Makrolid.',
  276: 'Mehrdeutig: Neben der Adrenozeptor-Downregulation durch TCA (B) stimmt auch A (Bupropion hemmt die Noradrenalin- und Dopamin-Wiederaufnahme).',
  329: 'Mehrdeutig („trifft nicht zu“): Sowohl A (MHK muss überschritten werden) als auch E (Ampicillin + Gentamicin wirken synergistisch, nicht antagonistisch) sind falsch.',
  517: 'Mehrdeutig („keine N-Lost-Verbindung“): Weder Busulfan (B, Alkylsulfonat) noch Procarbazin (E, Methylhydrazin) ist ein N-Lost.',
  590: 'Mehrdeutig: Neben Rifampicin (B) stimmen auch A (Amiodaron kann über Wolff-Chaikoff-Effekt die Synthese hemmen) und D (Steroide hemmen TSH).',
  627: 'Mehrdeutig: Sowohl Ipratropium als Bronchodilatator (B) als auch Theophyllin als Adenosin-Rezeptor-Antagonist (C) sind eindeutig richtig.',
  692: 'Mehrdeutig („trifft nicht zu“): Sowohl B (Wirkung erst nach Wochen) als auch A (PTU hemmt nicht die Hormonfreisetzung, sondern Iodid) treffen nicht zu.',
  797: 'Mehrdeutig: Neben der hohen oralen Bioverfügbarkeit (E) stimmt auch D (GI-Blutungen waren in ROCKET-AF unter Rivaroxaban häufiger als unter VKA).',
  880: 'Mehrdeutig („keine Indikation“): Sowohl Schwangerschaft (D, kontraindiziert) als auch hämorrhagische Hautnekrosen (E, UAW!) sind keine Indikationen.',
  914: 'Mehrdeutig („trifft nicht zu“): Gleich drei Aussagen sind falsch – D (Fentanylpflaster machen Atemdepression), C (Morphin-HWZ ca. 2–3 h) und E (Buprenorphin schwer antagonisierbar).',
  956: 'Mehrdeutig: Bei Organophosphat-Vergiftung (cholinerges Syndrom) treten sowohl vermehrtes Schwitzen (A) als auch Inkontinenz (D) auf.',

  // 3. Veraltete Leitlinie / Überholter Wissensstand
  194: 'Leitlinien-Wandel: Bei Penicillin-Anaphylaxie war Azithromycin (A) klassische Antwort, hat aber heute hohe Gonokokken-Resistenzen (Ceftriaxon wird bei geringer Kreuzallergie teils dennoch diskutiert).',
  199: 'Veraltet / Substanztausch: Das klassische CYP3A4-/QT-Risiko mit Erythromycin bestand bei Terfenadin/Astemizol; Loratadin (E) gilt heute als weitgehend unproblematisch.',
  463: 'Veraltete Leitlinie: Bei reiner Mitralstenose ohne Klappenprothese wird nach aktuellen ESC-Leitlinien keine Endokarditisprophylaxe mehr durchgeführt.',
  758: 'Leitlinien-Wandel: Heute ist Metformin bis eGFR 30 mL/min (dosisreduziert) erlaubt; ältere Klausuren werteten CrCl < 60 mL/min als Kontraindikation (vgl. #1040).',
  933: 'Veraltet: Zum Erstellungszeitpunkt der Frage gab es kein Antidot für Rivaroxaban; heute ist Andexanet alfa zugelassen.',
  958: 'Veraltet: Niacin (E) war klassische Lehrbuchantwort für kombinierte Hyperlipidämie, ist aber in Europa vom Markt; klinisch ist Atorvastatin (A) 1. Wahl.',
  960: 'Veraltete Leitlinie: Ciprofloxacin als Einmalgabe bei Gonorrhö war früher Lehrbuchstandard, ist heute wegen hoher Resistenzraten obsolet.',
  1040: 'Leitlinien-Wandel: Originalfrage wertet Metformin bei CrCl 30 mL/min als kontraindiziert (→ Nateglinid C); nach aktueller Zulassung ist Metformin bis eGFR 30 mL/min noch möglich (vgl. #758).',

  // 4. Klinischer Ermessensspielraum / Zweite vertretbare Antwort
  85: 'Unscharf formuliert: Additive negative Inotropie mit β-Blockern (D) gilt nur für Verapamil/Diltiazem (nicht Dihydropyridine) und ist klinisch unerwünscht.',
  109: 'Klinisch strittig: Cotrimoxazol (C) ist klassischer Exanthem-Auslöser, aber auch Piperacillin (B) löst häufig makulopapulöse Arzneimittelexantheme aus.',
  127: 'Klinisch strittig: Sowohl Clozapin (B) als auch Amitriptylin (A) hemmen stark anticholinerg das Schwitzen; nur „chronische psychiatrische Erkrankung“ deutet auf Clozapin.',
  160: 'Klinisch heikel: Bei Hepatitis B ist MTX (A) hepatotoxisch, aber auch Etanercept (C) birgt ein HBV-Reaktivierungsrisiko (nur unter laufender Lamivudin-Therapie vertretbar).',
  175: 'Unscharf / strittig: Atenolol senkt Renin (C), Prazosin aber nicht klassisch (lässt es nur kaum ansteigen); umgekehrt können beide Orthostase (E) auslösen.',
  245: 'Klinisch strittig: Aplastische Anämie (E) ist unter Haloperidol am seltensten, aber auch Photodermatose (B) und Leukopenie (C) sind eher Phenothiazin-/Clozapin-typisch.',
  381: 'Klinisch strittig: Okuläre Zystizerkose (D) ist absolut kontraindiziert für Praziquantel; bei Echinococcus (A) ist aber primär Albendazol (nicht Praziquantel) Standard.',
  457: 'Klinisch strittig: Sowohl Clozapin (B) als auch Amitriptylin (A) hemmen stark anticholinerg das Schwitzen; nur „lang anhaltende psychiatrische Erkrankung“ deutet auf Clozapin.',
  460: 'Klinisch strittig: Valproinsäure (E) ist bei Migräne Off-Label; Amitriptylin (C) ist primär wegen des AV-Blocks II° (nicht wegen Offenwinkelglaukoms) kontraindiziert.',
  481: 'Klinisch strittig: Bei Tumorpatienten ist Progression/Schmerzzunahme (B) meist Hauptursache, pharmakologisch ist Toleranzentwicklung (C/D) aber ebenfalls real.',
  597: 'Klinisch strittig: Proteinurie (C) steht für Gentamicin-Nephrotoxizität, aber tubuläre Hypokaliämie (B) kann unter Aminoglykosiden ebenfalls auftreten.',
  911: 'Klinisch strittig: Bei WPW + Breitkomplextachykardie ist heute eher Ajmalin/Procainamid 1. Wahl (fehlt in den Optionen), daher bleibt Amiodaron (E).',
  918: 'Klinisch strittig: Flutamid (A) verhindert den GnRH-Flare, aber bei drohender Rückenmarkskompression wirkt eine sofortige Orchiektomie (D) schneller als Flutamid allein.',
  1027: 'Unvollständig: In Aussage 3 fehlt bei kolorektaler Prophylaxe die Anaerobier-Abdeckung (z. B. + Metronidazol); ein Cephalosporin 2. Gen. allein reicht streng genommen nicht.',
  1030: 'Leitlinien-Abweichung: Empirischer Standard ist Ceftriaxon + Ampicillin (1 + 2), diese Option fehlt aber → Lösungsbogen zählt Gentamicin (3, Listerien-Synergist) mit.',
};

const seenCanonical = new Map();
let uncertainFixed = 0;
let kTypeParsed = 0;
let tablesParsed = 0;
let exactDuplicates = 0;
let manualDuplicates = 0;
const drugFrequency = new Map();

const allRaw = [
  ...raw5SemQuestions,
  ...extraQuestions,
  ...dosierungenQuestions,
  ...wechselwirkungenQuestions,
];
const cleanedWithOrder = [];

function normalizePharmaText(str) {
  if (typeof str !== 'string') return str;
  let s = str;

  // 1. Typo & symbol fixes in exam questions
  s = s.replace(/\bCYP34A\b/g, 'CYP3A4');
  s = s.replace(/\bCYP2D19\b/g, 'CYP2C19');
  s = s.replace(/\bCYPC9\b/g, 'CYP2C9');
  s = s.replace(/\bHbA\s*1\s*[cC]\b/g, 'HbA1c');
  s = s.replace(/\bBeta(\d)\b/g, 'β$1');
  s = s.replace(/\bAlpha(\d)\b/g, 'α$1');
  s = s.replace(/\bPKS(?=-?Wert|\b)/g, 'pKa');
  s = s.replace(/\bpKa-\s+Wert\b/g, 'pKa-Wert');
  s = s.replace(/\b5`-AMP\b/g, '5′-AMP');
  s = s.replace(/\bL-Dopa\b/g, 'L-DOPA');
  s = s.replace(/\bEF≤\s*/g, 'EF ≤ ');
  s = s.replace(/\bBisoprolol:(\d)/g, 'Bisoprolol: $1');
  s = s.replace(/\bsei:(\d)/g, 'sei: $1');

  // 2. Scientific notation & multiplication sign (before range hyphens!)
  s = s.replace(/(\d+[,.]?\d*)\s*x\s*(10)-(\d+)/g, '$1 × $2^-$3');
  s = s.replace(/(\d)\s+x\s+(\d)/g, '$1 × $2');

  // 3. IUPAC molarity (M, mM, µM, nM -> mol/L, mmol/L, µmol/L, nmol/L)
  s = s.replace(/(\d+[,.]?\d*|10\^-\d+|10⁻[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\s*nM\b/g, '$1 nmol/L');
  s = s.replace(/(\d+[,.]?\d*|10\^-\d+|10⁻[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\s*[µμ]M\b/g, '$1 µmol/L');
  s = s.replace(/(\d+[,.]?\d*|10\^-\d+|10⁻[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\s*mM\b/g, '$1 mmol/L');
  s = s.replace(/(\d+[,.]?\d*|10\^-\d+|10⁻[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\s*M\b/g, '$1 mol/L');

  // 4. SI volume units (ml, dl, µl, l -> mL, dL, µL, L)
  s = s.replace(/(?<![A-Za-zÄÖÜäöüß])ml(?![A-Za-zÄÖÜäöüß])/g, 'mL');
  s = s.replace(/(?<![A-Za-zÄÖÜäöüß])dl(?![A-Za-zÄÖÜäöüß])/g, 'dL');
  s = s.replace(/(?<![A-Za-zÄÖÜäöüß])[µμ]l(?![A-Za-zÄÖÜäöüß])/g, 'µL');
  s = s.replace(/(\d)\s*l(?=(?:\/|\s|$|[,.;:)\]]))(?![A-Za-zÄÖÜäöüß])/g, '$1 L');
  s = s.replace(/(?<=\/)l(?![A-Za-zÄÖÜäöüß])/g, 'L');
  s = s.replace(/(?<![A-Za-zÄÖÜäöüß])l(?=\/(?:h|min|kg|Tag|d|Stunde|Minute)\b)/g, 'L');
  s = s.replace(/(?<![A-Za-zÄÖÜäöüß])l(?=·)/g, 'L');

  // 5. SI compound units, mmHg, IE, spacing before units & %
  s = s.replace(/\bmm\s*[Hh][Gg]\b/g, 'mmHg');
  s = s.replace(/(\d)(mg|µg|ng|pg|kg|mL|dL|µL|mmol|µmol|nmol|mol|mmHg|mU|IE)\b/g, '$1 $2');
  s = s.replace(/\b(mL|mg|µg|L)\/Minute\b/g, '$1/min');
  s = s.replace(/\b(mL|mg|µg|L)\/Stunde\b/g, '$1/h');
  s = s.replace(/\bLiter\/(?:Stunde|h)\b/g, 'L/h');
  s = s.replace(/\b(mg|µg|g)\s*(?:\/Liter|pro\s+Liter)\b/g, '$1/L');
  s = s.replace(/\bIU(?=\/|\s|$|[.,;:)])/g, 'IE');
  s = s.replace(/(\d)%/g, '$1 %');

  // 6. En-dash (–) for numeric ranges
  s = s.replace(/(?<![A-Za-zÄÖÜäöüß0-9,\^−-])(\d+[,.]?\d*)\s*-\s*(\d+[,.]?\d*)(?![A-Za-zÄÖÜäöüß0-9,-])/g, '$1–$2');

  // 7. IUPAC element names & pharmaceutical spelling
  s = s.replace(/\b131Jod\b/g, '¹³¹I');
  s = s.replace(/\bTrijodthyronin\b/g, 'Triiodthyronin');
  s = s.replace(/\bKaliumjodid\b/g, 'Kaliumiodid');
  s = s.replace(/\bKalium-Jodidhaltige\b/g, 'Kaliumiodid-haltige');
  s = s.replace(/\bNatrium-Jodid-/g, 'Natrium-Iodid-');
  s = s.replace(/\bRadiojod\b/g, 'Radioiod');
  s = s.replace(/\bJod(id|isotop|aufnahme)\b/g, 'Iod$1');
  s = s.replace(/\bjod(haltig\w*|frei\w*)\b/g, 'iod$1');
  s = s.replace(/\bJod\b/g, 'Iod');

  s = s.replace(/\bKalzium\b/g, 'Calcium');
  s = s.replace(/\bBicarbonat(verlust|sekretion|infusion)?\b/g, 'Hydrogencarbonat$1');

  s = s.replace(/Glukokortikoid/g, 'Glucocorticoid');
  s = s.replace(/glukokortikoid/g, 'glucocorticoid');
  s = s.replace(/Glukocortikoid/g, 'Glucocorticoid');
  s = s.replace(/Glukokorikoid/g, 'Glucocorticoid');
  s = s.replace(/Glukocorticosteroid/g, 'Glucocorticosteroid');
  s = s.replace(/Glukose/g, 'Glucose');
  s = s.replace(/glukose/g, 'glucose');
  s = s.replace(/Glukosidase/g, 'Glucosidase');
  s = s.replace(/\bGlukagon\b/g, 'Glucagon');

  return s;
}

const TRAILING_ABBREV_RE = /(?:\b(?:i\.v|i\.m|s\.c|p\.o|z\.B|d\.h|u\.a|o\.ä|u\.ä|z\.T|i\.d\.R|etc|usw|bzw|ca|sog|v\.a|ggf|evtl|inkl|Nr|Abb|Kap|St|Dr|Prof|Mio|Mrd|Std|Tabl|Tr|v\.Chr|n\.Chr)|[a-z]\.[a-z])\.$/i;

// Case-sensitive finite German verbs (avoids matching capitalized nominalized infinitives like "Das Entstehen...")
const LOWER_FINITE_VERB_RE = /\b(ist|sind|war|waren|wäre|wären|hat|haben|hatte|hatten|hätte|hätten|wird|werden|wurde|wurden|würde|würden|kann|können|konnte|konnten|könnte|könnten|muss|muß|müssen|musste|mußte|müsste|müßte|soll|sollen|sollte|sollten|solle|darf|dürfen|durfte|dürfte|mag|mögen|lässt|läßt|lassen|ließ|bleibt|bleiben|liegt|liegen|steht|stehen|geht|gehen|kommt|kommen|gibt|geben|macht|machen|nimmt|nehmen|zeigt|zeigen|führt|führen|hemmt|hemmen|wirkt|wirken|senkt|senken|erhöht|erhöhen|steigt|steigen|fällt|fallen|blockiert|blockieren|aktiviert|aktivieren|stimuliert|stimulieren|bindet|binden|verursacht|verursachen|bedingt|bedingen|gehört|gehören|tritt|treten|trägt|tragen|vermindert|vermindern|verstärkt|verstärken|beschleunigt|beschleunigen|reduziert|reduzieren|verbessert|verbessern|verlängert|verlängern|verkürzt|verkürzen|verhindert|verhindern|bewirkt|bwirkt|bewirken|erzeugt|erzeugen|enthält|enthalten|besteht|bestehen|besitzt|besitzen|setzt|setzen|baut|bauen|greift|greifen|inaktiviert|inaktivieren|erleichtert|erleichtern|verdrängt|verdrängen|interagiert|interagieren|blockt|blocken|beruht|beruhen|spricht|sprechen|trifft|treffen|braucht|brauchen|bedarf|bedürfen|erfordert|erfordern|schützt|schützen|ermöglicht|ermöglichen|vermeidet|vermeiden|entwickelt|entwickeln|erleidet|erleiden|verwendet|verwenden|verschreibt|verschreiben|kombiniert|kombinieren|wechselt|wechseln|ruft|rufen|stellt|stellen|bildet|bilden|wandelt|wandeln|fördert|fördern|verzögert|verzögern|schwächt|schwächen|induziert|induzieren|inhibiert|inhibieren|beträgt|betragen|handelt|handeln|stört|stören|reicht|reichen|gilt|gelten|entsteht|entstehen|schädigt|schädigen|öffnet|öffnen|schließt|schließen|schläft|schlafen|steuert|steuern|unterliegt|unterliegen|erzielt|erzielen|erreicht|erreichen|hebt|heben|heilt|heilen|löst|lösen|spaltet|spalten|überwiegt|überwiegen|verringert|verringern|reagiert|reagieren|verträgt|vertragen|bietet|bieten|empfiehlt|empfehlen|unterdrückt|unterdrücken|dilatiert|dilatieren|kontrahiert|kontrahieren|relaxiert|relaxieren|verengt|verengen|erweitert|erweitern|steigert|steigern|beschreibt|beschreiben|erklärt|erklären|beinhaltet|beinhalten|unterscheidet|unterscheiden|verläuft|verlaufen|zerstört|zerstören|weist|weisen|aufweist|aufweisen|verliert|verlieren|gewinnt|gewinnen|spielt|spielen|hängt|hängen|entspricht|entsprechen|übersteigt|übersteigen|unterschreitet|unterschreiten|überschreitet|überschreiten|passiert|passieren|gelangt|gelangen|diffundiert|diffundieren|akkumuliert|akkumulieren|kumuliert|kumulieren|konkurriert|konkurrieren|antagonisiert|antagonisieren|potenziert|potenzieren|sensibilisiert|sensibilisieren|desensibilisiert|normalisiert|normalisieren|stabilisiert|stabilisieren|neutralisiert|neutralisieren|eliminiert|eliminieren|metabolisiert|metabolisieren|resorbiert|resorbieren|sezerniert|sezernieren|exkretiert|filtriert|verstoffwechselt|ausscheidet|ausscheiden|aufnimmt|aufnehmen|abgibt|abgeben|freisetzt|freisetzen|eintritt|eintreten|auftritt|auftreten|eingeht|eingehen|auslöst|auslösen|hervorruft|hervorrufen|absetzt|absetzen|einnimmt|einnehmen|verschlechtert|verschlechtern|bessert|bessern|lindert|lindern|beendet|beenden|stoppt|stoppen|beginnt|beginnen|startet|starten|dauert|dauern|strebt|streben|bevorzugt|bevorzugen|zählt|zählen|rechnet|rechnen|dient|dienen|vermag|pflegt|droht|drohen|genügt|genügen|taugt|passt|paßt|stimmt|stimmen|fehlt|fehlen|steckt|stecken|sorgt|sorgen|schadet|schaden|nutzt|nützt|hilft|helfen|rettet|retten|tötet|töten|vergiftet|vergiften|überlebt|überleben|stirbt|sterben|blutet|bluten|eignet|eignen|beobachtet|beobachten|fließen|fließt|verbreitert|verbreitern|verfügt|verfügen|interferiert|interferieren|erfolgt|erfolgen|wiederherstellt|verändert|verändern|trennt|trennen|bremst|bremsen|verlangsamt|verlangsamen|unterbricht|unterbrechen|verursachte|erhöhte|senkte|hemmte|blockierte|aktivierte|führte|bewirkte|wirkte|verstärkte|reduzierte|beschleunigte|verlängerte|verhinderte|schützte|entwickelte|raten|sagen)\b/;

// Elliptical standalone sentences that open directly with a capitalized finite verb (e.g. "Ist gut liquorgängig.")
const LEADING_ELLIPTICAL_VERB_RE = /^(Ist|Sind|Hat|Haben|Wird|Werden|Kann|Können|Muss|Muß|Müssen|Sollte|Sollten|Darf|Dürfen|Hemmt|Wirkt|Schädigt|Schützt|Verhindert|Erhöht|Senkt|Blockiert|Führt|Bewirkt|Bedingt|Bindet|Steigert|Vermindert)\b/;

function isIncompleteStem(stem) {
  const s = stem.trim();
  if (/[?!.:»"“)]$/.test(s)) return false;
  if (/Welche Aussage trifft\b.*\bzu$/i.test(s)) return false;
  return true;
}

function isSentenceOption(opt, stemIncomplete) {
  const t = opt.trim();
  if (!t || stemIncomplete) return false;
  const body = t.endsWith('.') && !TRAILING_ABBREV_RE.test(t) ? t.slice(0, -1).trim() : t;
  if (/^[a-zäöü]/.test(body)) return false;
  if (body.split(/\s+/).length < 2) return false;
  if (/^(Schließen|Legen|Erhöhen|Verschreiben|Absetzen|Umsetzen|Geben|Vermeiden|Reduzieren|Steigern|Senken|Hemmen|Blockieren)\s+(von|der|des|die|das|eines|einer|einem|einen)\b/.test(body)) {
    return false;
  }
  if (/^Indem\b/.test(body)) return false;
  if (/^(Um\s+.+\szu\s+\S+|Damit\s+|Weil\s+)/.test(body)) return true;
  if (/^[A-Za-zÄÖÜäöüß0-9α-ωΑ-Ω\- ]+:\s/.test(body) && !LOWER_FINITE_VERB_RE.test(body)) {
    return false;
  }
  if (LEADING_ELLIPTICAL_VERB_RE.test(body)) return true;
  return LOWER_FINITE_VERB_RE.test(body);
}

function stripOptionPeriod(opt) {
  const t = opt.trim();
  if (t.endsWith('.') && !TRAILING_ABBREV_RE.test(t)) {
    return t.slice(0, -1).trim();
  }
  return t;
}

function ensureOptionPeriod(opt) {
  const t = opt.trim();
  return /[.?!]$/.test(t) ? t : `${t}.`;
}

function normalizeOptionPunctuation(options, stem) {
  const hasNonAbbrevDot = options.some((o) => {
    const t = o.trim();
    return t.endsWith('.') && !TRAILING_ABBREV_RE.test(t);
  });
  if (!hasNonAbbrevDot) return options;

  const stemIncomplete = isIncompleteStem(stem);
  if (stemIncomplete) {
    return options.map(stripOptionPeriod);
  }

  const sentFlags = options.map((o) => isSentenceOption(o, false));
  const sentCount = sentFlags.filter(Boolean).length;
  const dotCount = options.filter((o) => {
    const t = o.trim();
    return t.endsWith('.') && !TRAILING_ABBREV_RE.test(t);
  }).length;

  if (sentCount === options.length || (sentCount >= options.length - 1 && dotCount >= options.length - 1)) {
    return options.map(ensureOptionPeriod);
  }
  if (sentCount === 0) {
    return options.map(stripOptionPeriod);
  }
  return options.map((o, i) => (sentFlags[i] ? ensureOptionPeriod(o) : stripOptionPeriod(o)));
}

for (const q of allRaw) {
  let text = normalizePharmaText(String(q.text || '').trim());
  if (q.id === 204) {
    text = text.replace('Ein 5-jähriger Mann', 'Ein 50-jähriger Mann');
  }
  let options = (q.options || []).map((o) => normalizePharmaText(String(o).trim()));
  let explanation = normalizePharmaText(String(q.explanation || '').trim());
  if (q.id === 773) {
    text = text.replace('1386 L/h', '138,6 L/h');
    explanation = 'HWZ = 0,693 × Vd / CL = 0,693 × 160 L / 138,6 L/h = 0,80 h ≈ 0,81 h (Lösung A).';
  }
  let uncertain = Boolean(q.uncertain);
  let uncertainNote = q.uncertainNote ? String(q.uncertainNote).trim() : null;

  // 1. Fix missing uncertain flag where explanation contains [Lösung unsicher ...]
  const unsicherRe = /\s*\[(Lösung unsicher[^\]]*)\]\s*/i;
  const uMatch = explanation.match(unsicherRe);
  if (uMatch) {
    uncertain = true;
    uncertainNote = uMatch[1].trim();
    explanation = explanation.replace(unsicherRe, ' ').trim();
    uncertainFixed++;
  }

  // Apply reviewed uncertain flag cleanup & specific warning explanations
  if (CLEARED_UNCERTAIN_IDS.has(q.id)) {
    uncertain = false;
    uncertainNote = null;
  } else if (Object.prototype.hasOwnProperty.call(UNCERTAIN_NOTES, q.id)) {
    uncertain = true;
    uncertainNote = UNCERTAIN_NOTES[q.id];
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

  // 2b. Clean trailing periods on non-sentence options (keywords, drug names, numbers, fragments)
  // while preserving periods on standalone full sentences and real abbreviations (e.g. i.v., i.m., s.c.)
  options = normalizeOptionPunctuation(options, text);

  // 3. Parse inline table for Question #4 (AUC table)
  let table = null;
  if (q.id === 4 && text.includes('Substanz AUC (oral)')) {
    const marker = 'Substanz AUC (oral)';
    const idx = text.indexOf(marker);
    if (idx > 0) {
      text = text.slice(0, idx).trim();
      table = {
        headers: ['Substanz', 'AUC (oral) [mg·h/L]', 'AUC (i.v.) [mg·h/L]'],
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
  if (DROPPED_DUPLICATE_IDS.has(q.id)) {
    // Also mark canonicalKey as seen so any exact twin (e.g. #899 of #690) is dropped too
    seenCanonical.set(canonicalKey, null);
    manualDuplicates++;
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

  // 7. Attach only the most relevant didactic SVG diagrams & overview tiles (based on stem, correct answer & explanation)
  const stemText = [text, ...(statements || [])].join(' ');
  const correctText = typeof q.correct === 'number' && options[q.correct] ? options[q.correct] : '';
  const diagrams = getDiagramsForQuestion(q, mapped, {
    stemText,
    correctText,
    explanationText: explanation,
  });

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
  if (q.origLabel) out.origLabel = q.origLabel;
  if (q.collection) out.collection = q.collection;
  if (q.type) out.type = q.type;
  if (q.numericAnswer !== undefined) out.numericAnswer = q.numericAnswer;
  if (q.numericUnit) out.numericUnit = q.numericUnit;
  if (q.numericTolerance !== undefined) out.numericTolerance = q.numericTolerance;
  if (uncertainNote) out.uncertainNote = normalizePharmaText(uncertainNote);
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
console.log(`  Total unique questions: ${cleanedQuestions.length} (from ${allRaw.length}, dropped ${exactDuplicates} exact + ${manualDuplicates} manual duplicates)`);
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
