// Self-contained, Dark-Mode-aware SVG diagrams, HTML PK formula card, and scientific text formatter
// (ES module shared by both the web app and the Anki .apkg generator)

import { PHARMA_DRUGS, DRUG_MAP, getDrugInfo } from './drug-glossary.js';
import { PHARMA_TERMS } from './term-glossary.js';

export { PHARMA_DRUGS, DRUG_MAP, getDrugInfo, PHARMA_TERMS };

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Comprehensive pharmacology & medical abbreviation glossary (hover tooltips)
export const PHARMA_ABBREVIATIONS = [
  // Applikationswege & allgemeine Kürzel
  ['i.v.', 'intravenös (in die Vene)'],
  ['i. v.', 'intravenös (in die Vene)'],
  ['p.o.', 'per os (oral / über den Mund)'],
  ['p. o.', 'per os (oral / über den Mund)'],
  ['s.c.', 'subkutan (in das Unterhautfettgewebe)'],
  ['s. c.', 'subkutan (in das Unterhautfettgewebe)'],
  ['i.m.', 'intramuskulär (in den Muskel)'],
  ['i. m.', 'intramuskulär (in den Muskel)'],
  ['z.B.', 'zum Beispiel'],
  ['z. B.', 'zum Beispiel'],
  ['bzw.', 'beziehungsweise'],
  ['ca.', 'circa (ungefähr)'],
  ['u.a.', 'unter anderem'],
  ['u. a.', 'unter anderem'],
  ['v.a.', 'vor allem'],
  ['v. a.', 'vor allem'],
  ['o.g.', 'oben genannt'],
  ['o. g.', 'oben genannt'],
  ['d.h.', 'das heißt'],
  ['d. h.', 'das heißt'],
  ['ggf.', 'gegebenenfalls'],
  ['sog.', 'sogenannt'],
  ['vgl.', 'vergleiche'],
  ['inkl.', 'inklusive'],
  ['max.', 'maximal'],
  ['usw.', 'und so weiter'],
  ['etc.', 'et cetera (und so weiter)'],
  ['u.U.', 'unter Umständen'],
  ['u. U.', 'unter Umständen'],
  ['i.d.R.', 'in der Regel'],
  ['i. d. R.', 'in der Regel'],
  ['Kap.', 'Kapitel'],
  ['Vit.', 'Vitamin'],
  ['OP', 'Operation'],
  ['ITS', 'Intensivstation'],
  ['CT', 'Computertomographie'],
  ['EEG', 'Elektroenzephalogramm'],
  ['EKG', 'Elektrokardiogramm'],
  ['WHO', 'World Health Organization (Weltgesundheitsorganisation)'],
  ['HNO', 'Hals-Nasen-Ohren-Heilkunde'],
  ['TEP', 'Totalendoprothese'],

  // Pharmakokinetik, Pharmakodynamik & Einheiten
  ['HWZ', 'Halbwertszeit (Eliminationshalbwertszeit)'],
  ['t1/2', 'Halbwertszeit (Zeit bis zur Halbierung der Plasmakonzentration)'],
  ['T1/2', 'Halbwertszeit (Zeit bis zur Halbierung der Plasmakonzentration)'],
  ['t½', 'Halbwertszeit (Zeit bis zur Halbierung der Plasmakonzentration)'],
  ['AUCoral', 'Area under the Curve nach oraler Gabe (Fläche unter der Konzentrations-Zeit-Kurve)'],
  ['AUCi.v.', 'Area under the Curve nach intravenöser Gabe (Fläche unter der Konzentrations-Zeit-Kurve)'],
  ['AUC', 'Area under the Curve (Fläche unter der Konzentrations-Zeit-Kurve)'],
  ['Vd', 'Verteilungsvolumen (scheinbares Verteilungsvolumen)'],
  ['CL', 'Clearance (Plasmavolumen, das pro Zeiteinheit vom Wirkstoff befreit wird)'],
  ['Css', 'Steady-State-Konzentration (Fließgleichgewichts-Konzentration im Plasma)'],
  ['Cmax', 'Maximale Plasmakonzentration (Spitzenspiegel)'],
  ['Cmin', 'Minimale Plasmakonzentration (Talspiegel)'],
  ['tmax', 'Zeitpunkt bis zum Erreichen der maximalen Plasmakonzentration'],
  ['C0', 'Anfangskonzentration zum Zeitpunkt t = 0'],
  ['EC50', 'Halbmaximale effektive Konzentration (Konzentration für 50 % der Maximalwirkung)'],
  ['IC50', 'Halbmaximale inhibitorische Konzentration (Konzentration für 50 % Hemmung)'],
  ['ED50', 'Mittlere effektive Dosis (Dosis für 50 % Wirkung bzw. bei 50 % der Individuen)'],
  ['LD50', 'Mittlere letale Dosis (Dosis, die bei 50 % tödlich wirkt)'],
  ['TD50', 'Mittlere toxische Dosis (Dosis, die bei 50 % toxisch wirkt)'],
  ['Emax', 'Maximal erreichbarer Effekt (Efficacy / maximale Wirksamkeit)'],
  ['Bmax', 'Maximale Bindungskapazität (Rezeptordichte)'],
  ['pKa', 'Säureexponent (negativer dekadischer Logarithmus der Säurekonstante Ka)'],
  ['pKs', 'Säureexponent (negativer dekadischer Logarithmus der Säurekonstante Ks)'],
  ['pH', 'potentia Hydrogenii (negativer dekadischer Logarithmus der H⁺-Konzentration)'],
  ['TDM', 'Therapeutisches Drug Monitoring (Plasmaspiegelkontrolle)'],
  ['ISA', 'Intrinsische sympathomimetische Aktivität (partielle β-Agonismus-Wirkung)'],
  ['UAW', 'Unerwünschte Arzneimittelwirkung'],
  ['NW', 'Nebenwirkung'],
  ['KI', 'Kontraindikation'],
  ['KG', 'Körpergewicht'],
  ['KOF', 'Körperoberfläche'],
  ['MHK', 'Minimale Hemmkonzentration (niedrigste Antibiotikakonzentration mit Wachstumshemmung)'],
  ['BHS', 'Blut-Hirn-Schranke'],
  ['mmHg', 'Millimeter Quecksilbersäule (Blutdruckeinheit)'],
  ['mM', 'Millimolar (mmol/L)'],
  ['nM', 'Nanomolar (nmol/L)'],
  ['µM', 'Mikromolar (µmol/L)'],
  ['IE', 'Internationale Einheiten'],
  ['IU', 'International Units (Internationale Einheiten)'],
  ['dL', 'Deziliter (100 mL)'],
  ['mU', 'Milli-Units (Milli-Einheiten)'],

  // CYP-Enzyme, Phase-II-Enzyme & Transporter
  ['CYP450-14α', 'Cytochrom-P450-14α-Demethylase (Pilz-Enzym der Ergosterolsynthese)'],
  ['CYP3A4', 'Cytochrom P450 3A4 (wichtigstes arzneistoffmetabolisierendes Leberenzym)'],
  ['CYP2D6', 'Cytochrom P450 2D6 (polymorphes Leberenzym, z. B. für Codein, Metoprolol, TCA)'],
  ['CYP2C19', 'Cytochrom P450 2C19 (Leberenzym, z. B. Aktivierung von Clopidogrel, Abbau von PPI)'],
  ['CYP2C9', 'Cytochrom P450 2C9 (Leberenzym, z. B. Abbau von Phenprocoumon, Phenytoin, NSAR)'],
  ['CYP1A2', 'Cytochrom P450 1A2 (Leberenzym, induzierbar durch Tabakrauch, z. B. Theophyllin, Clozapin)'],
  ['CYP2E1', 'Cytochrom P450 2E1 (Leberenzym, induzierbar durch Alkohol; bildet NAPQI aus Paracetamol)'],
  ['CYP17', 'Cytochrom P450 17α-Hydroxylase (Enzym der Steroidhormon-/Androgensynthese)'],
  ['CYP11', 'Cytochrom P450 11β-Hydroxylase (Enzym der Cortisol-/Aldosteronsynthese)'],
  ['CYP51', 'Cytochrom P450 51 / Lanosterol-14α-Demethylase (Zielenzym der Azol-Antimykotika)'],
  ['P450', 'Cytochrom P450 (Hämprotein-Enzymsuperfamilie für Phase-I-Biotransformation)'],
  ['CYP', 'Cytochrom P450 (Enzyme des hepatischen Phase-I-Arzneistoffmetabolismus)'],
  ['P-gp', 'P-Glykoprotein (ATP-abhängiger Effluxtransporter, z. B. an Darm & Blut-Hirn-Schranke)'],
  ['OAT', 'Organischer Anionentransporter (renaler Sekretionstransporter im proximalen Tubulus)'],
  ['MRP', 'Multidrug-Resistance-Associated Protein (Effluxtransporter)'],
  ['CTR1', 'Copper Transporter 1 (Kupfertransporter für die Zellaufnahme von Cisplatin)'],
  ['LNAA', 'Large Neutral Amino Acid Transporter (Transporter für große neutrale Aminosäuren / L-DOPA)'],
  ['UGT1A1', 'UDP-Glucuronosyltransferase 1A1 (Phase-II-Enzym für Bilirubin und SN-38/Irinotecan)'],
  ['PXR', 'Pregnan-X-Rezeptor (nukleärer Rezeptor für CYP3A4- und P-gp-Induktion)'],
  ['TPMT', 'Thiopurin-S-Methyltransferase (Enzym für den Abbau von Azathioprin / 6-Mercaptopurin)'],
  ['ALDH2', 'Aldehyddehydrogenase 2 (baut Acetaldehyd ab und bioaktiviert Glyceroltrinitrat)'],
  ['COMT', 'Catechol-O-Methyltransferase (Enzym zum Abbau von Katecholaminen & L-DOPA)'],
  ['MAO-A', 'Monoaminooxidase Typ A (baut v. a. Serotonin, Noradrenalin und Dopamin ab)'],
  ['MAO-B', 'Monoaminooxidase Typ B (baut im ZNS bevorzugt Dopamin ab)'],
  ['MAO', 'Monoaminooxidase (Enzym zum Abbau biogener Amine)'],
  ['DDC', 'DOPA-Decarboxylase (aromatische L-Aminosäure-Decarboxylase, wandelt L-DOPA in Dopamin um)'],
  ['CHE', 'Cholinesterase (Acetyl- bzw. Pseudocholinesterase)'],

  // Rezeptoren, Kanäle, Second Messenger & Mediatoren
  ['GPCR', 'G-Protein-gekoppelter Rezeptor (G-Protein-Coupled Receptor)'],
  ['cAMP', 'Zyklisches Adenosinmonophosphat (intrazellulärer Second Messenger)'],
  ['cGMP', 'Zyklisches Guanosinmonophosphat (Second Messenger, z. B. für Vasodilatation durch NO)'],
  ['IP3', 'Inositol-1,4,5-trisphosphat (Second Messenger für intrazelluläre Ca²⁺-Freisetzung)'],
  ['PKA', 'Proteinkinase A (cAMP-abhängige Proteinkinase)'],
  ['PKG', 'Proteinkinase G (cGMP-abhängige Proteinkinase)'],
  ['AC', 'Adenylylcyclase (Enzym, das ATP in cAMP umwandelt)'],
  ['ATPase', 'Adenosintriphosphatase (ATP-spaltendes Transportenzym / Ionenpumpe)'],
  ['ATP', 'Adenosintriphosphat (universeller zellulärer Energieträger)'],
  ['ADP', 'Adenosindiphosphat (u. a. Aktivator der Thrombozytenaggregation über P2Y₁₂)'],
  ['AMP', 'Adenosinmonophosphat'],
  ['GRE', 'Glucocorticoid Response Element (DNA-Bindungssequenz für Glucocorticoid-Rezeptoren)'],
  ['KATP', 'ATP-abhängiger Kaliumkanal (z. B. in pankreatischen β-Zellen und Gefäßmuskulatur)'],
  ['GIRK', 'G-Protein-gekoppelter einwärtsgleichrichtender Kaliumkanal'],
  ['NCX', 'Natrium-Calcium-Austauscher (Na⁺/Ca²⁺-Exchanger)'],
  ['NKCC2', 'Na⁺-K⁺-2Cl⁻-Cotransporter Typ 2 (Ziel der Schleifendiuretika in der Henle-Schleife)'],
  ['NCC', 'Na⁺-Cl⁻-Cotransporter (Ziel der Thiaziddiuretika im distalen Tubulus)'],
  ['ENaC', 'Epithelialer Natriumkanal (Ziel von Amilorid & Triamteren im Sammelrohr)'],
  ['AQP2', 'Aquaporin 2 (ADH-gesteuerter Wasserkanal im Sammelrohr)'],
  ['hERG', 'Human Ether-à-go-go-Related Gene (K⁺-Kanal IKr; Blockade verursacht QT-Verlängerung)'],
  ['IK,ACh', 'Acetylcholin-aktivierter Kaliumstrom (über M₂-Rezeptoren am Herzen)'],
  ['IK,Ado', 'Adenosin-aktivierter Kaliumstrom (über A₁-Rezeptoren am AV-Knoten)'],
  ['IK', 'Repolarisierender Kaliumstrom (IK) im kardialen Aktionspotential'],
  ['SR', 'Sarkoplasmatisches Retikulum (intrazellulärer Ca²⁺-Speicher der Muskelzelle)'],
  ['AP', 'Aktionspotential'],
  ['DADs', 'Delayed Afterdepolarizations (späte Nachdepolarisationen, z. B. bei Digitalis-Intoxikation)'],
  ['5-HT1B', 'Serotonin-Rezeptor Subtyp 1B (5-Hydroxytryptamin-1B, Ziel der Triptane)'],
  ['5-HT2A', 'Serotonin-Rezeptor Subtyp 2A (5-Hydroxytryptamin-2A, u. a. Ziel atypischer Antipsychotika)'],
  ['5-HT3', 'Serotonin-Rezeptor Subtyp 3 (ionenkanalgekoppelter 5-HT-Rezeptor; Ziel der Setrone)'],
  ['5-HT4', 'Serotonin-Rezeptor Subtyp 4 (prokinetischer Serotoninrezeptor im GI-Trakt)'],
  ['5-HT', '5-Hydroxytryptamin (Serotonin)'],
  ['GABA-A', 'Gamma-Aminobuttersäure-Rezeptor Typ A (Cl⁻-Kanal; Ziel von Benzodiazepinen & Barbituraten)'],
  ['GABAA', 'Gamma-Aminobuttersäure-Rezeptor Typ A (Cl⁻-Kanal; Ziel von Benzodiazepinen & Barbituraten)'],
  ['GABA-B', 'Gamma-Aminobuttersäure-Rezeptor Typ B (Gi-gekoppelter Rezeptor; Ziel von Baclofen)'],
  ['GABA', 'Gamma-Aminobuttersäure (wichtigster inhibitorischer Neurotransmitter im ZNS)'],
  ['NMDA', 'N-Methyl-D-Aspartat (ionotroper Glutamatrezeptor)'],
  ['ACh', 'Acetylcholin (Neurotransmitter des Parasympathikus & der motorischen Endplatte)'],
  ['L-DOPA', 'Levodopa (L-3,4-Dihydroxyphenylalanin; Vorstufe von Dopamin)'],
  ['DOPA', 'Dihydroxyphenylalanin (Vorstufe von Dopamin)'],
  ['DA', 'Dopamin'],
  ['NA', 'Noradrenalin'],
  ['AT1', 'Angiotensin-II-Rezeptor Subtyp 1 (vermittelt Vasokonstriktion & Aldosteronfreisetzung)'],
  ['AT2', 'Angiotensin-II-Rezeptor Subtyp 2'],
  ['NK1', 'Neurokinin-1-Rezeptor (Substanz-P-Rezeptor; Ziel von Aprepitant bei Emesis)'],
  ['NK2', 'Neurokinin-2-Rezeptor'],
  ['P2Y12', 'Purinerger ADP-Rezeptor P2Y₁₂ auf Thrombozyten (Ziel von Clopidogrel, Prasugrel, Ticagrelor)'],
  ['ETA', 'Endothelin-A-Rezeptor (vermittelt Vasokonstriktion)'],
  ['ETB', 'Endothelin-B-Rezeptor'],
  ['H1', 'Histamin-H₁-Rezeptor (Allergie, Pruritus, Wachheit)'],
  ['H2', 'Histamin-H₂-Rezeptor (Magensäuresekretion der Belegzellen)'],
  ['H3', 'Histamin-H₃-Rezeptor (präsynaptischer Autorezeptor im ZNS)'],
  ['M1', 'Muskarinischer Acetylcholinrezeptor M₁ (ZNS, Magensäuresekretion)'],
  ['M2', 'Muskarinischer Acetylcholinrezeptor M₂ (Herz: Frequenz & AV-Überleitung ↓)'],
  ['M3', 'Muskarinischer Acetylcholinrezeptor M₃ (glatte Muskulatur, Drüsen, Auge)'],
  ['M4', 'Muskarinischer Acetylcholinrezeptor M₄ (ZNS)'],
  ['M5', 'Muskarinischer Acetylcholinrezeptor M₅ (ZNS)'],
  ['D1', 'Dopamin-D₁-Rezeptor (Gs-gekoppelt)'],
  ['D2', 'Dopamin-D₂-Rezeptor (Gi-gekoppelt; Ziel von Antipsychotika, Antiemetika & Parkinsonmitteln)'],
  ['D3', 'Dopamin-D₃-Rezeptor (Gi-gekoppelt, mesolimbisches System)'],
  ['V1', 'Vasopressin-V₁-Rezeptor (Vasokonstriktion über Gq)'],
  ['V2', 'Vasopressin-V₂-Rezeptor (Wasserrückresorption in der Niere über Aquaporin 2)'],
  ['I1', 'Imidazolin-I₁-Rezeptor (zentrale Sympathikolyse, z. B. Moxonidin, Clonidin)'],
  ['A1', 'Adenosin-A₁-Rezeptor (Gi-gekoppelt; hemmt AV-Knoten)'],
  ['α1', 'Alpha-1-Adrenozeptor (Gq; Vasokonstriktion, Mydriasis, Sphinkterkontraktion)'],
  ['α2', 'Alpha-2-Adrenozeptor (Gi; präsynaptische Hemmung der Noradrenalinfreisetzung)'],
  ['β1', 'Beta-1-Adrenozeptor (Gs; Herz: Frequenz, Kontraktilität & Reninfreisetzung ↑)'],
  ['β2', 'Beta-2-Adrenozeptor (Gs; Bronchodilatation, Tokolyse, Vasodilatation, Glykogenolyse)'],
  ['β3', 'Beta-3-Adrenozeptor (Gs; Lipolyse, Detrusorrelaxation der Harnblase)'],
  ['GLUT2', 'Glucosetransporter Typ 2 (Leber, pankreatische β-Zellen, Darm)'],
  ['GLUT4', 'Insulinabhängiger Glucosetransporter Typ 4 (Skelettmuskel, Fettgewebe)'],
  ['URAT1', 'Urat-Transporter 1 (renale Harnsäurerückresorption im proximalen Tubulus)'],
  ['NPC1L1', 'Niemann-Pick-C1-Like-1-Protein (Cholesterintransporter im Darm; Ziel von Ezetimib)'],
  ['SGLT2', 'Natrium-Glucose-Cotransporter 2 (Sodium-Glucose Linked Transporter 2 in der Niere)'],
  ['PPAR-α', 'Peroxisom-Proliferator-aktivierter Rezeptor Alpha (Ziel der Fibrate)'],
  ['PPAR-γ', 'Peroxisom-Proliferator-aktivierter Rezeptor Gamma (Ziel der Glitazone)'],
  ['PPAR', 'Peroxisom-Proliferator-aktivierter Rezeptor (nukleärer Transkriptionsfaktor)'],
  ['GLP-1', 'Glucagon-like Peptide 1 (Inkretinhormon: Insulinfreisetzung ↑, Sättigung ↑)'],
  ['GLP1', 'Glucagon-like Peptide 1 (Inkretinhormon: Insulinfreisetzung ↑, Sättigung ↑)'],
  ['GIP', 'Glucose-dependent Insulinotropic Polypeptide (Inkretinhormon)'],
  ['PCSK9', 'Proproteinkonvertase Subtilisin/Kexin Typ 9 (reguliert Abbau von LDL-Rezeptoren)'],
  ['HMG-CoA', '3-Hydroxy-3-Methylglutaryl-Coenzym A (Substrat der Statin-gehemmten Reduktase)'],
  ['HMG', '3-Hydroxy-3-Methylglutaryl (HMG-CoA-Reduktase)'],
  ['PLA2', 'Phospholipase A₂ (setzt Arachidonsäure aus Membranphospholipiden frei)'],
  ['PDE-3', 'Phosphodiesterase Typ 3 (baut cAMP in Herz & Gefäßen ab; Ziel von Milrinon)'],
  ['PDE-5', 'Phosphodiesterase Typ 5 (baut cGMP ab; Ziel von Sildenafil & Tadalafil)'],
  ['PDE', 'Phosphodiesterase (Enzym zum Abbau von cAMP bzw. cGMP)'],
  ['COX-1', 'Cyclooxygenase 1 (konstitutiv; Magenschleimhautschutz, Thrombozytenaggregation)'],
  ['COX-2', 'Cyclooxygenase 2 (induzierbar bei Entzündung, Schmerz und Fieber)'],
  ['COX', 'Cyclooxygenase (Prostaglandinsynthese-Enzym; Ziel der NSAR)'],
  ['PGI2', 'Prostacyclin (Prostaglandin I₂: Vasodilatation & Aggregationshemmung)'],
  ['PGE1', 'Prostaglandin E₁ (z. B. Misoprostol, Alprostadil: Schleimhautschutz, Vasodilatation)'],
  ['PGE2', 'Prostaglandin E₂ (Entzündung, Fieber, Magenschleimhautschutz)'],
  ['TXA2', 'Thromboxan A₂ (Vasokonstriktion & Thrombozytenaggregation)'],
  ['LTB4', 'Leukotrien B₄ (chemotaktischer Entzündungsmediator)'],
  ['PG', 'Prostaglandin(e)'],
  ['SH', 'Sulfhydryl- / Thiolgruppe (–SH)'],

  // Herz-Kreislauf & Gerinnung
  ['RAAS', 'Renin-Angiotensin-Aldosteron-System'],
  ['ACE', 'Angiotensin-Converting Enzyme (wandelt Angiotensin I in II um und baut Bradykinin ab)'],
  ['ARNI', 'Angiotensin-Rezeptor-Neprilysin-Inhibitor (Sacubitril/Valsartan)'],
  ['MRA', 'Mineralokortikoidrezeptor-Antagonist (Aldosteron-Antagonist, z. B. Spironolacton, Eplerenon)'],
  ['NYHA', 'New York Heart Association (Klassifikation der Herzinsuffizienz I–IV)'],
  ['KHK', 'Koronare Herzkrankheit'],
  ['ACS', 'Akutes Koronarsyndrom'],
  ['STEMI', 'ST-Strecken-Hebungs-Myokardinfarkt (ST-Elevation Myocardial Infarction)'],
  ['NSTEMI', 'Nicht-ST-Strecken-Hebungs-Myokardinfarkt'],
  ['HOCM', 'Hypertrophe obstruktive Kardiomyopathie'],
  ['SVT', 'Supraventrikuläre Tachykardie'],
  ['WPW', 'Wolff-Parkinson-White-Syndrom (akzessorische Leitungsbahn am Herzen)'],
  ['HFrEF', 'Herzinsuffizienz mit reduzierter Ejektionsfraktion (Heart Failure with reduced EF)'],
  ['HFpEF', 'Herzinsuffizienz mit erhaltener Ejektionsfraktion (Heart Failure with preserved EF)'],
  ['EF', 'Ejektionsfraktion (Auswurffraktion des linken Ventrikels)'],
  ['HZV', 'Herzzeitvolumen (Schlagvolumen × Herzfrequenz)'],
  ['RR', 'Blutdruck nach Riva-Rocci'],
  ['HF', 'Herzfrequenz'],
  ['PAH', 'Pulmonal-arterielle Hypertonie'],
  ['AV', 'Atrioventrikulär (Vorhof-Kammer-Überleitung / AV-Knoten)'],
  ['PR', 'PR-Intervall im EKG (Zeit von Vorhof- bis Kammererregung / AV-Überleitung)'],
  ['QRS', 'QRS-Komplex im EKG (ventrikuläre Depolarisation / Kammererregung)'],
  ['QT', 'QT-Intervall im EKG (ventrikuläre De- und Repolarisation)'],
  ['ST', 'ST-Strecke im EKG (vollständige Kammererregung / Ischämiezeichen)'],
  ['ISDN', 'Isosorbiddinitrat (organisches Nitrat)'],
  ['HCT', 'Hydrochlorothiazid (Thiaziddiuretikum)'],
  ['INR', 'International Normalized Ratio (standardisierter Gerinnungswert für Vitamin-K-Antagonisten)'],
  ['aPTT', 'Aktivierte partielle Thromboplastinzeit (intrinsische Gerinnung, Kontrolle von UFH)'],
  ['PTT', 'Partielle Thromboplastinzeit (intrinsische Gerinnung)'],
  ['PT', 'Prothrombinzeit (Quick-Wert / extrinsische Gerinnung)'],
  ['TF', 'Tissue Factor (Gewebefaktor / Faktor III, Start der extrinsischen Gerinnung)'],
  ['UFH', 'Unfraktioniertes Heparin'],
  ['NMH', 'Niedermolekulares Heparin (z. B. Enoxaparin, Dalteparin)'],
  ['DOAKs', 'Direkte orale Antikoagulanzien (Apixaban, Rivaroxaban, Edoxaban, Dabigatran)'],
  ['DOAK', 'Direktes orales Antikoagulans'],
  ['NOAK', 'Nicht-Vitamin-K-abhängiges orales Antikoagulans (heute meist DOAK)'],
  ['VKA', 'Vitamin-K-Antagonist (Cumarine wie Phenprocoumon, Warfarin)'],
  ['PPSB', 'Prothrombinkomplex-Konzentrat (Gerinnungsfaktoren II, VII, IX, X + Protein C/S)'],
  ['HIT', 'Heparin-induzierte Thrombozytopenie'],
  ['ATIII', 'Antithrombin III (physiologischer Gerinnungshemmer; Kofaktor für Heparin)'],
  ['AT III', 'Antithrombin III (physiologischer Gerinnungshemmer; Kofaktor für Heparin)'],
  ['AT', 'Antithrombin (Kofaktor für Heparine und Fondaparinux)'],
  ['GP IIb/IIIa', 'Glykoprotein-IIb/IIIa-Rezeptor (Fibrinogenrezeptor auf Thrombozyten)'],
  ['GPIIb/IIIa', 'Glykoprotein-IIb/IIIa-Rezeptor (Fibrinogenrezeptor auf Thrombozyten)'],
  ['rt-PA', 'Rekombinanter Gewebe-Plasminogenaktivator (Alteplase; Fibrinolytikum)'],
  ['t-PA', 'Gewebe-Plasminogenaktivator (Tissue Plasminogen Activator; Fibrinolytikum)'],
  ['5-ASA', '5-Aminosalicylsäure (Mesalazin; Entzündungshemmer bei CED)'],
  ['ASS', 'Acetylsalicylsäure (Aspirin)'],
  ['ASA', 'Acetylsalicylsäure (Acetylsalicylic Acid)'],

  // Lunge, GI, Endokrinologie, Niere & Stoffwechsel
  ['COPD', 'Chronisch-obstruktive Lungenerkrankung (Chronic Obstructive Pulmonary Disease)'],
  ['ICS', 'Inhalatives Corticosteroid (inhalatives Glucocorticoid)'],
  ['LABA', 'Long-Acting Beta-2-Agonist (langwirksames β₂-Sympathomimetikum, z. B. Salmeterol, Formoterol)'],
  ['SABA', 'Short-Acting Beta-2-Agonist (kurzwirksames β₂-Sympathomimetikum, z. B. Salbutamol)'],
  ['LAMA', 'Long-Acting Muscarinic Antagonist (langwirksames Anticholinergikum, z. B. Tiotropium)'],
  ['SAMA', 'Short-Acting Muscarinic Antagonist (kurzwirksames Anticholinergikum, z. B. Ipratropium)'],
  ['LTRA', 'Leukotrienrezeptor-Antagonist (z. B. Montelukast)'],
  ['GI', 'Gastrointestinal (Magen-Darm-Trakt betreffend)'],
  ['PPI', 'Protonenpumpeninhibitor (Protonenpumpenhemmer, z. B. Omeprazol, Pantoprazol)'],
  ['MCP', 'Metoclopramid (Prokinetikum / D₂-Antagonist)'],
  ['CED', 'Chronisch-entzündliche Darmerkrankung (Morbus Crohn, Colitis ulcerosa)'],
  ['BZ', 'Blutzucker (Blutglucose)'],
  ['NPH', 'Neutrales Protamin Hagedorn (Verzögerungsinsulin mit Intermediärwirkung)'],
  ['HbA1c', 'Glykiertes Hämoglobin A₁c (Langzeit-Blutzuckerwert der letzten 8–12 Wochen)'],
  ['TSHs', 'Thyreoidea-stimulierendes Hormon (Thyreotropin; Genitiv)'],
  ['TSH', 'Thyreoidea-stimulierendes Hormon (Thyreotropin aus der Hypophyse)'],
  ['fT4', 'Freies Thyroxin (ungebundenes Schilddrüsenhormon T₄)'],
  ['L-T4', 'Levothyroxin (L-Tetraiodthyronin / Schilddrüsenhormon T₄)'],
  ['T4', 'Thyroxin (Tetraiodthyronin, Prohormon der Schilddrüse)'],
  ['T3', 'Triiodthyronin (biologisch aktives Schilddrüsenhormon)'],
  ['TRAK', 'TSH-Rezeptor-Autoantikörper (typisch für Morbus Basedow)'],
  ['TPO', 'Thyreoperoxidase (Schilddrüsenperoxidase; Ziel der Thyreostatika)'],
  ['PTU', 'Propylthiouracil (Thyreostatikum, hemmt TPO und periphere T₄→T₃-Konversion)'],
  ['SIADH', 'Syndrom der inadäquaten ADH-Sekretion (Schwartz-Bartter-Syndrom)'],
  ['ADH', 'Antidiuretisches Hormon (Vasopressin / Arginin-Vasopressin)'],
  ['FSH', 'Follikelstimulierendes Hormon (Gonadotropin der Hypophyse)'],
  ['LH', 'Luteinisierendes Hormon (Gonadotropin der Hypophyse)'],
  ['DHT', 'Dihydrotestosteron (biologisch wirksamstes Androgen)'],
  ['NNR', 'Nebennierenrinde'],
  ['HHN', 'Hypothalamus-Hypophysen-Nebennierenrinden-Achse'],
  ['SERM', 'Selektiver Estrogenrezeptor-Modulator (z. B. Tamoxifen, Raloxifen)'],
  ['BPH', 'Benigne Prostatahyperplasie (gutartige Prostatavergrößerung)'],
  ['VLDL', 'Very Low Density Lipoprotein (triglyceridreiches Lipoprotein)'],
  ['LDL', 'Low Density Lipoprotein (atherogenes Cholesterin-Lipoprotein)'],
  ['HDL', 'High Density Lipoprotein (gefäßschützendes Lipoprotein)'],
  ['eGFR', 'Geschätzte glomeruläre Filtrationsrate (Nierenfunktionsmaß)'],
  ['GFR', 'Glomeruläre Filtrationsrate (Nierenfunktionsmaß)'],
  ['ALT', 'Alanin-Aminotransferase (GPT; leberspezifische Transaminase)'],
  ['AST', 'Aspartat-Aminotransferase (GOT; Transaminase in Leber, Herz & Muskel)'],
  ['GOT', 'Glutamat-Oxalacetat-Transaminase (AST; Enzym aus Leber, Herz & Muskel)'],
  ['GPT', 'Glutamat-Pyruvat-Transaminase (ALT; leberspezifisches Enzym)'],
  ['CK', 'Creatinkinase (Muskelenzym; steigt z. B. bei Statin-Myopathie / Rhabdomyolyse)'],

  // Schmerz, ZNS, Anästhesie & Toxikologie
  ['ZNS', 'Zentrales Nervensystem (Gehirn und Rückenmark)'],
  ['NSAR', 'Nichtsteroidale Antirheumatika (COX-Hemmer, z. B. Ibuprofen, Diclofenac, Naproxen)'],
  ['NSAID', 'Non-Steroidal Anti-Inflammatory Drug (Nichtsteroidales Antirheumatikum / NSAR)'],
  ['BZD', 'Benzodiazepine (allosterische GABA-A-Modulatoren)'],
  ['TCA', 'Trizyklische Antidepressiva (z. B. Amitriptylin, Imipramin)'],
  ['SSRI', 'Selektiver Serotonin-Wiederaufnahmehemmer (z. B. Citalopram, Sertralin, Fluoxetin)'],
  ['SNRI', 'Serotonin-Noradrenalin-Wiederaufnahmehemmer (z. B. Venlafaxin, Duloxetin)'],
  ['NDRI', 'Noradrenalin-Dopamin-Wiederaufnahmehemmer (Bupropion)'],
  ['EPMS', 'Extrapyramidal-motorische Symptome (z. B. Frühdyskinesie, Parkinsonoid, Akathisie)'],
  ['EPS', 'Extrapyramidale Symptome (Bewegungsstörungen durch D₂-Blockade)'],
  ['MNS', 'Malignes neuroleptisches Syndrom (Fieber, Rigor, CK ↑ unter Antipsychotika)'],
  ['LA', 'Lokalanästhetikum / Lokalanästhetika'],
  ['TIVA', 'Totale intravenöse Anästhesie (z. B. Propofol + Remifentanil ohne Narkosegase)'],
  ['MH', 'Maligne Hyperthermie (lebensbedrohliche Narkosekomplikation; Antidot: Dantrolen)'],
  ['THC', 'Delta-9-Tetrahydrocannabinol (psychoaktiver Hauptwirkstoff von Cannabis)'],
  ['NAPQI', 'N-Acetyl-p-benzochinonimin (hepatotoxischer Paracetamol-Metabolit über CYP2E1)'],
  ['ACC', 'N-Acetylcystein (Mukolytikum und Antidot bei Paracetamol-Intoxikation)'],
  ['EDTA', 'Ethylendiamintetraessigsäure (Chelatbildner, z. B. bei Bleivergiftung)'],
  ['4-DMAP', '4-Dimethylaminophenol (Methämoglobinbildner als Antidot bei Cyanidvergiftung)'],
  ['DMAP', '4-Dimethylaminophenol (Methämoglobinbildner als Antidot bei Cyanidvergiftung)'],
  ['ALA', 'Delta-Aminolävulinsäure (Zwischenprodukt der Hämsynthese; steigt bei Bleivergiftung)'],
  ['HCN', 'Cyanwasserstoff / Blausäure (hemmt die Cytochrom-c-Oxidase der Atmungskette)'],
  ['MPPT', 'MPTP / 1-Methyl-4-phenyl-1,2,3,6-tetrahydropyridin (neurotoxische Verunreinigung, löst Parkinsonismus aus)'],
  ['NADPH', 'Nicotinamidadenindinukleotidphosphat (reduzierte Form; wichtig für Glutathion-Regeneration)'],
  ['N2O', 'Distickstoffmonoxid (Lachgas; Inhalationsanästhetikum)'],
  ['NO', 'Stickstoffmonoxid (endogener Vasodilatator über cGMP)'],
  ['CO2', 'Kohlenstoffdioxid'],
  ['CO₂', 'Kohlenstoffdioxid'],
  ['CO', 'Kohlenstoffmonoxid (hochaffines Atemgift am Hämoglobin)'],
  ['NH3', 'Ammoniak'],
  ['HCl', 'Salzsäure (Chlorwasserstoff)'],
  ['HCO3-', 'Hydrogencarbonat (Bicarbonat)'],
  ['HCO₃⁻', 'Hydrogencarbonat (Bicarbonat)'],
  ['H2O2', 'Wasserstoffperoxid'],
  ['O2', 'Sauerstoff'],

  // Antiinfektiva, Immunologie & Onkologie
  ['mRNA', 'Messenger-Ribonukleinsäure (Boten-RNA)'],
  ['tRNAs', 'Transfer-Ribonukleinsäuren (Transport-RNAs für die Translation)'],
  ['tRNA', 'Transfer-Ribonukleinsäure (Transport-RNA für die Translation)'],
  ['rRNA', 'Ribosomale Ribonukleinsäure (Bestandteil der Ribosomen)'],
  ['DNA', 'Desoxyribonukleinsäure (Erbinformation)'],
  ['RNA', 'Ribonukleinsäure'],
  ['PBP', 'Penicillin-bindendes Protein (bakterielle Transpeptidase der Zellwandsynthese)'],
  ['MRSA', 'Methicillin-resistenter Staphylococcus aureus'],
  ['MLSB', 'Makrolid-Lincosamid-Streptogramin-B-Resistenz (Modifikation der 23S-rRNA)'],
  ['INH', 'Isoniazid (Isonicotinsäurehydrazid; Standard-Antituberkulotikum)'],
  ['RIPE', 'Standard-Vierfachtherapie der Tuberkulose: Rifampicin, Isoniazid, Pyrazinamid, Ethambutol'],
  ['HIV', 'Humanes Immundefizienz-Virus'],
  ['AIDS', 'Acquired Immunodeficiency Syndrome (erworbenes Immunschwächesyndrom)'],
  ['HBV', 'Hepatitis-B-Virus'],
  ['PCP', 'Pneumocystis-jirovecii-Pneumonie (opportunistische Lungeninfektion)'],
  ['IGRA', 'Interferon-Gamma-Release-Assay (Bluttest auf latente Tuberkulose vor TNF-α-Blockern)'],
  ['TK', 'Thymidinkinase (virales Enzym zur Aktivierung von Aciclovir / Ganciclovir)'],
  ['UL97', 'Virale Proteinkinase UL97 des Zytomegalievirus (aktiviert Ganciclovir)'],
  ['DHFR', 'Dihydrofolatreduktase (Zielenzym von Methotrexat, Trimethoprim & Pyrimethamin)'],
  ['DHF', 'Dihydrofolsäure'],
  ['THF', 'Tetrahydrofolsäure (aktives Folsäure-Coenzym für die Nukleotidsynthese)'],
  ['MTX', 'Methotrexat (Folsäureantagonist; Zytostatikum und DMARD)'],
  ['5-FU', '5-Fluorouracil (Pyrimidin-Antimetabolit; hemmt Thymidylatsynthase)'],
  ['6-MP', '6-Mercaptopurin (Purin-Antimetabolit; aktiver Metabolit von Azathioprin)'],
  ['SN-38', 'Aktiver Metabolit von Irinotecan (Topoisomerase-I-Hemmer)'],
  ['TS', 'Thymidylatsynthase (Zielenzym von 5-Fluorouracil)'],
  ['IMP', 'Inosinmonophosphat (IMP-Dehydrogenase ist Ziel von Mycophenolat-Mofetil)'],
  ['MOPP', 'Chemotherapie-Schema bei Hodgkin-Lymphom (Mechlorethamin, Vincristin, Procarbazin, Prednison)'],
  ['ABVD', 'Standard-Chemotherapie bei Hodgkin-Lymphom (Doxorubicin, Bleomycin, Vinblastin, Dacarbazin)'],
  ['BEACOPP', 'Intensiviertes Hodgkin-Schema (Bleomycin, Etoposid, Doxorubicin, Cyclophosphamid, Vincristin, Procarbazin, Prednison)'],
  ['PEB', 'Chemotherapie-Schema bei Hodentumoren (Cisplatin, Etoposid, Bleomycin)'],
  ['AML', 'Akute myeloische Leukämie'],
  ['CML', 'Chronische myeloische Leukämie'],
  ['BCR-ABL', 'Fusions-Tyrosinkinase beim Philadelphia-Chromosom (CML; Ziel von Imatinib)'],
  ['EGFR', 'Epidermal Growth Factor Receptor (Wachstumsfaktor-Rezeptor-Tyrosinkinase)'],
  ['HER2', 'Human Epidermal Growth Factor Receptor 2 (Ziel von Trastuzumab bei Mammakarzinom)'],
  ['CD4', 'Cluster of Differentiation 4 (Oberflächenrezeptor auf T-Helferzellen; Eintrittspforte für HIV)'],
  ['HLA-B', 'Humanes Leukozytenantigen Klasse I Typ B (z. B. HLA-B*5701 bei Abacavir-Hypersensitivität)'],
  ['MHC', 'Major Histocompatibility Complex (Haupthistokompatibilitätskomplex)'],
  ['NK', 'Natürliche Killerzellen (Lymphozyten der angeborenen Immunabwehr)'],
  ['NFAT', 'Nuclear Factor of Activated T-Cells (Transkriptionsfaktor für IL-2; gehemmt durch Calcineurininhibitoren)'],
  ['mTOR', 'Mechanistic Target of Rapamycin (Proteinkinase der T-Zell-Proliferation; Ziel von Sirolimus/Everolimus)'],
  ['G-CSF', 'Granulozyten-Kolonie-stimulierender Faktor (z. B. Filgrastim gegen Neutropenie)'],
  ['GM-CSF', 'Granulozyten-Makrophagen-Kolonie-stimulierender Faktor'],
  ['TNF-α', 'Tumornekrosefaktor Alpha (proinflammatorisches Zytokin; Ziel von Infliximab, Adalimumab, Etanercept)'],
  ['TNF', 'Tumornekrosefaktor (proinflammatorisches Zytokin)'],
  ['IL-1', 'Interleukin 1 (proinflammatorisches Zytokin; Ziel von Anakinra, Canakinumab)'],
  ['IL1', 'Interleukin 1 (proinflammatorisches Zytokin)'],
  ['IL-2', 'Interleukin 2 (Wachstumsfaktor für T-Lymphozyten)'],
  ['IL-6', 'Interleukin 6 (proinflammatorisches Zytokin; Ziel von Tocilizumab)'],
  ['IgE', 'Immunglobulin E (Antikörper bei Typ-I-Allergie; Ziel von Omalizumab)'],
  ['IgG', 'Immunglobulin G (häufigste Antikörperklasse im Serum)'],
  ['DMARDs', 'Disease-Modifying Antirheumatic Drugs (Basistherapeutika bei rheumatoider Arthritis)'],
  ['DMARD', 'Disease-Modifying Antirheumatic Drug (Basistherapeutikum bei rheumatoider Arthritis)'],
  ['CNI', 'Calcineurininhibitor (Ciclosporin A, Tacrolimus)'],
  ['MMF', 'Mycophenolat-Mofetil (Immunsuppressivum; hemmt IMP-Dehydrogenase)'],
  ['RA', 'Rheumatoide Arthritis'],
  ['SLE', 'Systemischer Lupus erythematodes'],
  ['GPA', 'Granulomatose mit Polyangiitis (früher Morbus Wegener)'],
  ['TTP', 'Thrombotisch-thrombozytopenische Purpura'],
  ['SJS', 'Stevens-Johnson-Syndrom (schwere arzneimittelinduzierte Hautreaktion)'],
  ['TEN', 'Toxische epidermale Nekrolyse (Lyell-Syndrom; schwerste Hautreaktion)'],
  ['EXP-3174', 'Aktiver Carbonsäure-Metabolit von Losartan (stärkerer AT₁-Blocker als Losartan selbst)'],

  // Wichtige klinische Studien in den Übungsfragen
  ['UKPDS', 'United Kingdom Prospective Diabetes Study (Meilensteinstudie zu Typ-2-Diabetes / Metformin)'],
  ['DCCT', 'Diabetes Control and Complications Trial (Studie zur intensivierten Insulintherapie bei Typ-1-Diabetes)'],
  ['RALES', 'Randomized Aldactone Evaluation Study (Spironolacton senkt Mortalität bei schwerer HFrEF)'],
  ['EMPHASIS', 'EMPHASIS-HF-Studie (Eplerenon senkt Mortalität bei milder/moderater HFrEF)'],
  ['CAST', 'Cardiac Arrhythmia Suppression Trial (Klasse-Ic-Antiarrhythmika erhöhen Mortalität nach Infarkt)'],
  ['ROCKET-AF', 'Rivaroxaban-Studie bei nicht-valvulärem Vorhofflimmern (Vergleich mit Warfarin)'],
  ['PROMISE', 'Studie zu oralem Milrinon bei chronischer Herzinsuffizienz (erhöhte Mortalität)'],
  ['I-PRESERVE', 'Irbesartan-Studie bei HFpEF (kein Prognosevorteil durch Sartane bei erhaltener EF)'],
  ['PRESERVE', 'I-PRESERVE-Studie (Irbesartan bei Herzinsuffizienz mit erhaltener EF / HFpEF)'],
  ['ASTRONAUT', 'Aliskiren-Studie bei Herzinsuffizienz (kein Nutzen, mehr Hyperkaliämie/Hypotonie)'],
  ['ATMOSPHERE', 'Aliskiren-Studie bei chronischer HFrEF (Kombination mit Enalapril erhöhte Nebenwirkungen)'],
];

const ABBR_MAP = new Map(PHARMA_ABBREVIATIONS);

const GLOSSARY_MAP = new Map();
for (const [key, full] of PHARMA_ABBREVIATIONS) {
  GLOSSARY_MAP.set(key, { full, kind: 'abbr' });
}
for (const [key, full] of PHARMA_DRUGS) {
  if (!GLOSSARY_MAP.has(key)) {
    GLOSSARY_MAP.set(key, { full, kind: 'drug' });
  }
}
for (const [key, full] of PHARMA_TERMS) {
  if (!GLOSSARY_MAP.has(key)) {
    GLOSSARY_MAP.set(key, { full, kind: 'term' });
  }
}

function buildGlossaryRegex(keys) {
  const escaped = [...keys]
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(
    `(?<![A-Za-zÄÖÜäöüß0-9α-ωΑ-Ω])(${escaped.join('|')})(?![A-Za-zÄÖÜäöüß0-9₂])`,
    'g'
  );
}

const ABBR_REGEX = buildGlossaryRegex(ABBR_MAP.keys());
const GLOSSARY_REGEX = buildGlossaryRegex(GLOSSARY_MAP.keys());

function formatSciSupSub(s, isAbbrToken = false) {
  // 1. Explicit powers: 10^(pKa−pH), 10^-8, 10^1, and scientific notation like "0,3 × 10-8 mol/L"
  s = s.replace(/\b10\^\(([^)]+)\)/g, '10<sup>($1)</sup>');
  s = s.replace(/\b10\^([−-]?)(\d+)/g, (_, sign, exp) => `10<sup>${sign ? '−' : ''}${exp}</sup>`);
  s = s.replace(/([x×]\s*)10-(\d+)(\s*(?:M|mol|mmol|µmol|nmol)\b)/g, '$110<sup>−$2</sup>$3');
  s = s.replace(/\b10-(\d+)(\s*(?:M|mol)\b)/g, '10<sup>−$1</sup>$2');

  // 2. Pharmacokinetic & pharmacodynamic variables (DIN 1338 / LaTeX italic symbols, upright subscripts)
  s = s.replace(/\b([tT])\s*1\/2\b/g, '<span class="math-inline"><i class="pk-var">$1</i><sub>1/2</sub></span>');
  s = s.replace(/\bt½\b/g, '<span class="math-inline"><i class="pk-var">t</i><sub>1/2</sub></span>');
  s = s.replace(/\b(EC|IC|ED|LD|TD)50\b/g, '$1<sub>50</sub>');
  s = s.replace(/\b(E|B|C|t)max\b/g, '<span class="math-inline"><i class="pk-var">$1</i><sub>max</sub></span>');
  s = s.replace(/\bCmin\b/g, '<span class="math-inline"><i class="pk-var">C</i><sub>min</sub></span>');
  s = s.replace(/\bCss\b/g, '<span class="math-inline"><i class="pk-var">C</i><sub>ss</sub></span>');
  s = s.replace(/\bVd\b/g, '<span class="math-inline"><i class="pk-var">V</i><sub>d</sub></span>');
  s = s.replace(/\bC0\b/g, '<span class="math-inline"><i class="pk-var">C</i><sub>0</sub></span>');
  s = s.replace(/\bpK([as])\b/g, '<span class="math-inline">p<i class="pk-var">K</i><sub>$1</sub></span>');
  s = s.replace(/\bHbA1c\b/g, 'HbA<sub>1c</sub>');
  s = s.replace(/\bAUCoral\b/g, 'AUC<sub>oral</sub>');
  s = s.replace(/\bAUCi\.v\./g, 'AUC<sub>i.v.</sub>');

  // 3. Ions, radionuclides & multi-atom charges (before chemical subscripts so Ca2+ / HCO3- stay exact)
  s = s.replace(/¹³¹I\b/g, '<sup>131</sup>I');
  s = s.replace(/\bHCO3-/g, 'HCO<sub>3</sub><sup>−</sup>');
  s = s.replace(/\bNH4\+/g, 'NH<sub>4</sub><sup>+</sup>');
  s = s.replace(/\b(Ca|Mg|Fe|Zn|Cu|Mn)(2|3)\+/g, '$1<sup>$2+</sup>');
  s = s.replace(/\b(Na|K|H|Li)\+/g, '$1<sup>+</sup>');
  s = s.replace(/\b(Cl|OH)-(?=-|\s|[,.;:)]|$)/g, '$1<sup>−</sup>');

  // 4. Common chemical formulas
  s = s.replace(/\bH2O2\b/g, 'H<sub>2</sub>O<sub>2</sub>');
  s = s.replace(/\bH2O\b/g, 'H<sub>2</sub>O');
  s = s.replace(/\bCO2\b/g, 'CO<sub>2</sub>');
  s = s.replace(/\bN2O\b/g, 'N<sub>2</sub>O');
  s = s.replace(/\bNO2\b/g, 'NO<sub>2</sub>');
  s = s.replace(/\bSO2\b/g, 'SO<sub>2</sub>');
  s = s.replace(/\bNH3\b/g, 'NH<sub>3</sub>');
  s = s.replace(/\bH2S\b/g, 'H<sub>2</sub>S');
  s = s.replace(/\bO2\b/g, 'O<sub>2</sub>');
  s = s.replace(/\bCaCO3\b/g, 'CaCO<sub>3</sub>');
  s = s.replace(/\bNaHCO3\b/g, 'NaHCO<sub>3</sub>');

  // 5. Receptors, mediators & vitamins
  s = s.replace(/([αβγδ])([1-5])(?![0-9])/g, '$1<sub>$2</sub>');
  s = s.replace(/\b(Alpha|Beta|alpha|beta)([1-3])\b/g, '$1<sub>$2</sub>');
  s = s.replace(/\b5-HT([1-4][A-D]?)\b/g, '5-HT<sub>$1</sub>');
  s = s.replace(/\bGABA-?([AB])\b/g, 'GABA<sub>$1</sub>');
  s = s.replace(/\b(AT|NK)([12])\b/g, '$1<sub>$2</sub>');
  s = s.replace(/\bP2Y12\b/g, 'P2Y<sub>12</sub>');
  s = s.replace(/\b(PG[DEFGI])([12])\b/g, '$1<sub>$2</sub>');
  s = s.replace(/\bTXA2\b/g, 'TXA<sub>2</sub>');
  s = s.replace(/\b(LT[BCDE])4\b/g, '$1<sub>4</sub>');
  s = s.replace(/\b(H|M|D)([1-5])(?=\s*[-–]|\s+(?:Rezeptor|Blocker|Antagonist|Agonist|Cholinozeptor|Histamin|Dopamin)|\b(?![0-9]))/g, '$1<sub>$2</sub>');
  if (isAbbrToken) {
    s = s.replace(/^(V)([12])$/, '$1<sub>$2</sub>');
  } else {
    s = s.replace(/\b(V)([12])(?=\s*[-–]|\s+Rezeptor)/g, '$1<sub>$2</sub>');
  }
  s = s.replace(/\b(Vitamin\s+B)(1|2|6|12)\b/gi, '$1<sub>$2</sub>');
  s = s.replace(/\b(Vit\.\s*B)(1|2|6|12)\b/gi, '$1<sub>$2</sub>');

  // 6. Units with exponents (e.g. m^2, mm^2)
  s = s.replace(/\b(m|cm|mm)\^([23])\b/g, '$1<sup>$2</sup>');

  // 7. IUPAC stereochemical & chemical locant typography (small-caps D/L, italic R/S, cis/trans, N/O/S/p)
  s = s.replace(
    /\b([DL])-(?=(?:DOPA|Arginin|Aminosäure|T4|T3|Thyroxin|Isomer|Ala\b|Alanin|Penicillamin))/g,
    '<span class="chem-sc">$1</span>-'
  );
  s = s.replace(/\b([RS])-(?=Enantiomer)/g, '<i class="chem-it">$1</i>-');
  s = s.replace(/\(([RS])\)-/g, '(<i class="chem-it">$1</i>)-');
  s = s.replace(/\b(all-trans|All-trans|cis|trans)-(?=[A-Za-zÄÖÜäöüß])/g, '<i class="chem-it">$1</i>-');
  s = s.replace(/\b(N)-(?=(?:Acetyl|Methyl))/g, '<i class="chem-it">$1</i>-');
  s = s.replace(/\b(O)-(?=Methyl)/g, '<i class="chem-it">$1</i>-');
  s = s.replace(/\b(S)-(?=(?:Methyl|[Tt]ransferase))/g, '<i class="chem-it">$1</i>-');
  s = s.replace(/\b(p)-(?=(?:Aminobenzoe|Benzochinon))/g, '<i class="chem-it">$1</i>-');

  return s;
}

// Safely renders pharmacological/chemical subscripts, superscripts & hoverable abbreviations + drugs (XSS-safe)
export function formatPharmaHtml(raw, options = {}) {
  const includeGlossary = options?.glossary !== false;
  const includeDrugs = includeGlossary && options?.drugs !== false;
  let s = escapeHtml(raw);

  // Normalize PDF-spaced receptors & half-life (e.g. "H 1 -Rezeptor", "5-HT 3", "t 1/2")
  s = s.replace(/\b(H|M|D|AT|V)\s+([1-5])(?=\s*[-–)]|\s*(?:Rezeptor|Blocker|Antagonist|Agonist))/g, '$1$2');
  s = s.replace(/\b5-HT\s+([1-4][A-D]?)\b/g, '5-HT$1');
  s = s.replace(/\b([tT])\s+1\/2\b/g, '$11/2');

  if (!includeGlossary) {
    return formatSciSupSub(s, false);
  }

  const regex = includeDrugs ? GLOSSARY_REGEX : ABBR_REGEX;
  let out = '';
  let lastIndex = 0;
  regex.lastIndex = 0;
  let m;
  while ((m = regex.exec(s)) !== null) {
    if (m.index > lastIndex) {
      out += formatSciSupSub(s.slice(lastIndex, m.index), false);
    }
    const token = m[1];
    const entry = includeDrugs
      ? GLOSSARY_MAP.get(token)
      : ABBR_MAP.has(token)
        ? { full: ABBR_MAP.get(token), kind: 'abbr' }
        : null;
    if (entry) {
      const safeFull = escapeHtml(entry.full);
      if (entry.kind === 'drug') {
        out += `<abbr class="ph-abbr ph-drug" data-kind="drug" data-full="${safeFull}" title="${safeFull}">${formatSciSupSub(token, true)}</abbr>`;
      } else {
        out += `<abbr class="ph-abbr" data-full="${safeFull}" title="${safeFull}">${formatSciSupSub(token, true)}</abbr>`;
      }
    } else {
      out += formatSciSupSub(token, false);
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < s.length) {
    out += formatSciSupSub(s.slice(lastIndex), false);
  }

  return out;
}

// Annotate glossary abbreviations, drugs & medical terms in text nodes of an existing DOM subtree
export function annotateGlossaryInElement(rootEl) {
  if (!rootEl || typeof document === 'undefined') return;
  const targets = rootEl.querySelectorAll('.ov-list, .ov-title');
  if (!targets.length) return;
  targets.forEach((container) => {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      const parent = node.parentElement;
      if (parent && parent.closest('.ph-abbr, .ov-drug')) continue;
      textNodes.push(node);
    }
    for (const tn of textNodes) {
      const text = tn.nodeValue;
      GLOSSARY_REGEX.lastIndex = 0;
      if (!GLOSSARY_REGEX.test(text)) continue;
      GLOSSARY_REGEX.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let m;
      while ((m = GLOSSARY_REGEX.exec(text)) !== null) {
        if (m.index > lastIdx) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
        }
        const token = m[1];
        const entry = GLOSSARY_MAP.get(token);
        if (entry) {
          const abbr = document.createElement('abbr');
          abbr.className = entry.kind === 'drug' ? 'ph-abbr ph-drug' : 'ph-abbr';
          if (entry.kind === 'drug') abbr.setAttribute('data-kind', 'drug');
          abbr.setAttribute('data-full', entry.full);
          abbr.title = entry.full;
          abbr.textContent = token;
          frag.appendChild(abbr);
        } else {
          frag.appendChild(document.createTextNode(token));
        }
        lastIdx = GLOSSARY_REGEX.lastIndex;
      }
      if (lastIdx < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx)));
      }
      tn.parentNode.replaceChild(frag, tn);
    }
  });
}

const abbrHtml = (innerHtml, full) => {
  const safe = escapeHtml(full);
  return `<abbr class="ph-abbr" data-full="${safe}" title="${safe}">${innerHtml}</abbr>`;
};

// SVG helpers for baseline-safe subscripts, superscripts & hoverable abbreviations/drugs
const sSub = (t) => `<tspan class="svg-sub" dy="3">${t}</tspan><tspan dy="-3">&#8203;</tspan>`;
const sSup = (t) => `<tspan class="svg-sup" dy="-4">${t}</tspan><tspan dy="4">&#8203;</tspan>`;
const sVar = (t) => `<tspan class="svg-var">${t}</tspan>`;
const sAbbr = (inner, full) => `<tspan class="ph-abbr" data-full="${escapeHtml(full)}">${inner}</tspan>`;
const sDrug = (name) => {
  const info = getDrugInfo(name);
  return info
    ? `<tspan class="ph-abbr ph-drug" data-kind="drug" data-full="${escapeHtml(info)}">${escapeHtml(name)}</tspan>`
    : escapeHtml(name);
};

// LaTeX / DIN 1338 math typography helpers (italic variables, upright units/numbers/subscripts)
const mv = (sym) => `<i class="pk-var">${sym}</i>`;
const eqOp = '<span class="pk-op">=</span>';
const frac = (num, den) =>
  `<span class="pk-frac"><span class="pk-num">${num}</span><span class="pk-den">${den}</span></span>`;
const ufrac = (num, den) =>
  `<span class="pk-frac pk-unit-frac"><span class="pk-num">${num}</span><span class="pk-den">${den}</span></span>`;
const qty = (val, num, den) =>
  `<span class="pk-qty">${val}${ufrac(num, den)}</span>`;

const V = {
  DL: abbrHtml(`${mv('D')}<sub>L</sub>`, 'Loading Dose (Initialdosis / Aufsättigungsdosis)'),
  DE: abbrHtml(`${mv('D')}<sub>E</sub>`, 'Erhaltungsdosis'),
  Cziel: abbrHtml(`${mv('C')}<sub>ziel</sub>`, 'Angestrebte Zielkonzentration im Plasma'),
  Vd: abbrHtml(`${mv('V')}<sub>d</sub>`, 'Verteilungsvolumen (scheinbares Verteilungsvolumen)'),
  CL: abbrHtml('CL', 'Clearance (Plasmavolumen pro Zeit, das vom Wirkstoff befreit wird)'),
  Css: abbrHtml(`${mv('C')}<sub>ss</sub>`, 'Steady-State-Konzentration (Fließgleichgewicht im Plasma)'),
  tau: abbrHtml(mv('τ'), 'Dosierungsintervall (Zeitabstand zwischen zwei Gaben)'),
  F: abbrHtml(mv('F'), 'Bioverfügbarkeit (systemisch verfügbarer Dosisanteil, 0–1)'),
  t12: abbrHtml(`${mv('t')}<sub>1/2</sub>`, 'Eliminationshalbwertszeit'),
  HWZ: abbrHtml('HWZ', 'Halbwertszeit (Eliminationshalbwertszeit)'),
  AUCoral: abbrHtml('AUC<sub>oral</sub>', 'Area under the Curve nach oraler Gabe'),
  AUCiv: abbrHtml('AUC<sub>i.v.</sub>', 'Area under the Curve nach intravenöser Gabe'),
  C0: abbrHtml(`${mv('C')}<sub>0</sub>`, 'Anfangskonzentration zum Zeitpunkt t = 0'),
  KG: abbrHtml('KG', 'Körpergewicht'),
  pKa: abbrHtml(`p${mv('K')}<sub>a</sub>`, 'Säureexponent (pKs-Wert)'),
  pH: abbrHtml('pH', 'negativer dekadischer Logarithmus der H⁺-Konzentration'),
};

const Ct = `${mv('C')}(${mv('t')})`;
const D0 = `${mv('D')}<sub>0</sub>`;
const Dnorm = `${mv('D')}<sub>normal</sub>`;
const Dneu = `${mv('D')}<sub>neu</sub>`;
const halfN = `(½)<sup>${mv('n')}</sup>`;

export const DIAGRAMS = {
  'dosis-wirkung': {
    title: 'Dosis-Wirkungs-Kurve (Potenz vs. Efficacy – log vs. linear)',
    caption:
      'Links (log-Dosis-Achse, Standard): Sigmoidkurve mit klar ablesbarer Potenz (kleine EC50 = hohe Potenz) und Parallelverschiebung nach rechts durch kompetitive Antagonisten (Emax bleibt). Rechts (lineare Dosis-Achse): gleiche Kurven als Hyperbel (steiler Anfangsanstieg, Sättigung gegen Emax). Partieller Agonist & nicht-kompetitiver Antagonist senken Emax in beiden Darstellungen.',
    defaultOpen: true,
    svg: `
<svg viewBox="0 0 640 330" class="ph-svg" role="img" aria-label="Vergleich der Dosis-Wirkungs-Kurve mit logarithmischer (sigmoidal) und linearer X-Achse (Hyperbel) für Vollagonist, kompetitiven Antagonist, partiellen Agonist und nicht-kompetitiven Antagonist">
  <!-- Panel 1: Logarithmic X-axis (sigmoidal) -->
  <rect x="10" y="10" width="302" height="248" rx="10" class="svg-box"/>
  <text x="161" y="30" text-anchor="middle" class="svg-lbl-bold">Logarithmische X-Achse (sigmoidal)</text>
  <text x="161" y="45" text-anchor="middle" class="svg-mini">Standard · Potenz &amp; Parallelverschiebung</text>

  <!-- Axes & guides (Panel 1) -->
  <line x1="58" y1="58" x2="58" y2="204" class="svg-axis"/>
  <line x1="58" y1="204" x2="298" y2="204" class="svg-axis"/>
  <line x1="58" y1="68" x2="294" y2="68" class="svg-grid"/>
  <line x1="58" y1="136" x2="294" y2="136" class="svg-grid-strong"/>
  <text x="52" y="71" text-anchor="end" class="svg-mini">100 %</text>
  <text x="52" y="139" text-anchor="end" class="svg-mini" font-weight="700">50 %</text>
  <text x="52" y="207" text-anchor="end" class="svg-mini">0 %</text>
  <text x="20" y="136" text-anchor="middle" transform="rotate(-90 20 136)" class="svg-mini">Effekt (% E${sSub('max')})</text>
  <text x="178" y="246" text-anchor="middle" class="svg-axis-title">log [Konzentration / Dosis] →</text>
  <text x="294" y="63" text-anchor="end" class="svg-mini">E${sSub('max')}</text>

  <!-- Full agonist (Panel 1) -->
  <path d="M 64 202 C 92 202, 110 184, 128 136 C 146 88, 164 70, 200 68 L 294 68" class="svg-curve-primary"/>
  <line x1="128" y1="136" x2="128" y2="204" class="svg-drop-primary"/>
  <circle cx="128" cy="136" r="4" class="svg-dot-primary"/>
  <text x="128" y="221" text-anchor="middle" class="svg-lbl-primary">${sAbbr(`EC${sSub('50')}`, 'Halbmaximale effektive Konzentration (Potenzmaß)')}</text>

  <!-- Competitive antagonist (Panel 1) -->
  <path d="M 140 202 C 168 202, 186 184, 204 136 C 222 88, 240 70, 276 68 L 294 68" class="svg-curve-primary svg-dashed"/>
  <line x1="204" y1="136" x2="204" y2="204" class="svg-drop-muted"/>
  <circle cx="204" cy="136" r="3.8" class="svg-dot-primary"/>
  <text x="204" y="221" text-anchor="middle" class="svg-lbl">EC${sSub('50')} ↑</text>

  <!-- Right shift arrow (Panel 1) -->
  <line x1="144" y1="114" x2="203" y2="114" class="svg-arrow-muted"/>
  <polygon points="207,114 200,110.5 200,117.5" class="svg-fill-muted"/>
  <text x="179" y="106" text-anchor="middle" class="svg-mini" style="font-size:9.5px">Rechtsversch.</text>

  <!-- Partial agonist (Panel 1, Emax = 62%) -->
  <path d="M 68 202 C 98 202, 116 190, 138 161 C 160 134, 180 122, 218 120 L 294 120" class="svg-curve-warn"/>
  <text x="294" y="113" text-anchor="end" class="svg-lbl-warn">E${sSub('max')} &lt; 100 %</text>

  <!-- Non-competitive antagonist (Panel 1, Emax = 40%) -->
  <path d="M 72 202 C 102 202, 122 194, 144 176 C 166 158, 186 152, 224 150 L 294 150" class="svg-curve-danger svg-dashed"/>

  <!-- Panel 2: Linear X-axis (hyperbolic) -->
  <rect x="328" y="10" width="302" height="248" rx="10" class="svg-box"/>
  <text x="479" y="30" text-anchor="middle" class="svg-lbl-bold">Lineare X-Achse (Hyperbel)</text>
  <text x="479" y="45" text-anchor="middle" class="svg-mini">Direkter Vergleich · steiler Anstieg &amp; Sättigung</text>

  <!-- Axes & guides (Panel 2) -->
  <line x1="376" y1="58" x2="376" y2="204" class="svg-axis"/>
  <line x1="376" y1="204" x2="616" y2="204" class="svg-axis"/>
  <line x1="376" y1="68" x2="614" y2="68" class="svg-grid"/>
  <line x1="376" y1="136" x2="614" y2="136" class="svg-grid-strong"/>
  <text x="370" y="71" text-anchor="end" class="svg-mini">100 %</text>
  <text x="370" y="139" text-anchor="end" class="svg-mini" font-weight="700">50 %</text>
  <text x="370" y="207" text-anchor="end" class="svg-mini">0 %</text>
  <text x="338" y="136" text-anchor="middle" transform="rotate(-90 338 136)" class="svg-mini">Effekt (% E${sSub('max')})</text>
  <text x="496" y="246" text-anchor="middle" class="svg-axis-title">Konzentration / Dosis (linear) →</text>
  <text x="614" y="63" text-anchor="end" class="svg-mini">E${sSub('max')}</text>
  <text x="376" y="221" text-anchor="middle" class="svg-mini">0</text>

  <!-- Full agonist (Panel 2, hyperbola) -->
  <path d="M 376 204 L 379 187.7 L 382 174.9 L 386 161.5 L 391 148.9 L 398 136 L 406 125.5 L 416 116.3 L 428 108.4 L 442 102 L 460 96.2 L 482 91.4 L 508 87.4 L 538 84.3 L 574 81.6 L 614 79.5" class="svg-curve-primary"/>
  <line x1="398" y1="136" x2="398" y2="204" class="svg-drop-primary"/>
  <circle cx="398" cy="136" r="4" class="svg-dot-primary"/>
  <text x="398" y="221" text-anchor="middle" class="svg-lbl-primary">${sAbbr(`EC${sSub('50')}`, 'Halbmaximale effektive Konzentration (Potenzmaß)')}</text>

  <!-- Competitive antagonist (Panel 2, hyperbola) -->
  <path d="M 376 204 L 379 197.7 L 382 192 L 386 185.1 L 391 177.5 L 398 168.4 L 406 159.7 L 416 150.7 L 428 142 L 442 133.9 L 460 125.8 L 482 118.2 L 508 111.5 L 538 105.6 L 574 100.4 L 614 96.1" class="svg-curve-primary svg-dashed"/>
  <line x1="438" y1="136" x2="438" y2="204" class="svg-drop-muted"/>
  <circle cx="438" cy="136" r="3.8" class="svg-dot-primary"/>
  <text x="438" y="221" text-anchor="middle" class="svg-lbl">EC${sSub('50')} ↑</text>

  <!-- Right shift arrow (Panel 2) -->
  <line x1="418" y1="120" x2="466" y2="120" class="svg-arrow-muted"/>
  <polygon points="470,120 463,116.5 463,123.5" class="svg-fill-muted"/>
  <text x="472" y="112" text-anchor="middle" class="svg-mini" style="font-size:9.5px">Rechtsversch.</text>

  <!-- Partial agonist (Panel 2, hyperbola, Emax = 62%) -->
  <path d="M 376 204 L 379 198.1 L 382 193 L 386 187.1 L 391 181 L 398 174.1 L 406 167.9 L 416 161.8 L 428 156.3 L 442 151.5 L 460 146.9 L 482 142.8 L 508 139.3 L 538 136.4 L 574 133.9 L 614 131.8" class="svg-curve-warn"/>
  <text x="614" y="124" text-anchor="end" class="svg-lbl-warn">E${sSub('max')} &lt; 100 %</text>

  <!-- Non-competitive antagonist (Panel 2, hyperbola, Emax = 40%) -->
  <path d="M 376 204 L 379 199.3 L 382 195.4 L 386 191 L 391 186.6 L 398 181.8 L 406 177.7 L 416 173.8 L 428 170.3 L 442 167.4 L 460 164.6 L 482 162.2 L 508 160.2 L 538 158.6 L 574 157.2 L 614 156" class="svg-curve-danger svg-dashed"/>

  <!-- Shared Legend Box -->
  <rect x="10" y="266" width="620" height="56" rx="10" class="svg-box"/>

  <line x1="26" y1="284" x2="54" y2="284" class="svg-curve-primary"/>
  <text x="62" y="288" class="svg-lbl"><tspan class="svg-lbl-bold">Vollagonist</tspan> <tspan class="svg-mini">(E${sSub('max')} = 100 %)</tspan></text>

  <line x1="328" y1="284" x2="356" y2="284" class="svg-curve-primary svg-dashed"/>
  <text x="364" y="288" class="svg-lbl"><tspan class="svg-lbl-bold">+ kompetitiver Antagonist</tspan> <tspan class="svg-mini">(E${sSub('max')} =, EC${sSub('50')} ↑)</tspan></text>

  <line x1="26" y1="306" x2="54" y2="306" class="svg-curve-warn"/>
  <text x="62" y="310" class="svg-lbl"><tspan class="svg-lbl-bold">Partieller Agonist</tspan> <tspan class="svg-mini">(intrins. Aktivität &lt; 1)</tspan></text>

  <line x1="328" y1="306" x2="356" y2="306" class="svg-curve-danger svg-dashed"/>
  <text x="364" y="310" class="svg-lbl"><tspan class="svg-lbl-bold">+ nicht-kompet. Antagonist</tspan> <tspan class="svg-mini">(E${sSub('max')} ↓)</tspan></text>
</svg>`,
  },

  'steady-state': {
    title: 'Steady-State-Anflutung bei Dauerinfusion (1. Ordnung)',
    caption:
      'Nach 1 HWZ sind 50 %, nach 2 HWZ 75 %, nach 3 HWZ 87,5 % und nach 4–5 HWZ ca. 94–97 % (Steady State) erreicht. Die Zeit bis zum Steady State hängt nur von der HWZ (t1/2) ab – nicht von der Dosis!',
    defaultOpen: true,
    svg: `
<svg viewBox="0 0 640 270" class="ph-svg" role="img" aria-label="Steady-State Anflutungskurve nach 1 bis 5 Halbwertszeiten">
  <!-- Axes -->
  <line x1="72" y1="30" x2="72" y2="215" class="svg-axis"/>
  <line x1="72" y1="215" x2="600" y2="215" class="svg-axis"/>

  <!-- 100% Css target line -->
  <line x1="72" y1="45" x2="595" y2="45" class="svg-curve-success svg-dashed-thin"/>
  <text x="595" y="38" text-anchor="end" class="svg-lbl-success">${sAbbr(`C${sSub('ss')}`, 'Steady-State-Konzentration (Fließgleichgewicht)')} = 100 % (Infusionsrate / ${sAbbr('CL', 'Clearance')})</text>

  <!-- Horizontal guide lines -->
  <line x1="72" y1="130" x2="172" y2="130" class="svg-grid"/>
  <line x1="72" y1="87.5" x2="272" y2="87.5" class="svg-grid"/>
  <line x1="72" y1="66.25" x2="372" y2="66.25" class="svg-grid"/>

  <!-- Y labels -->
  <text x="62" y="49" text-anchor="end" class="svg-lbl">100 %</text>
  <text x="62" y="91" text-anchor="end" class="svg-lbl">75 %</text>
  <text x="62" y="134" text-anchor="end" class="svg-lbl">50 %</text>
  <text x="62" y="219" text-anchor="end" class="svg-lbl">0 %</text>
  <text x="20" y="128" text-anchor="middle" transform="rotate(-90 20 128)" class="svg-axis-title">Plasmaspiegel (% C${sSub('ss')})</text>

  <!-- X ticks (0..5 HWZ, step=100px) -->
  <text x="72" y="233" text-anchor="middle" class="svg-lbl">0</text>
  <text x="172" y="233" text-anchor="middle" class="svg-lbl svg-lbl-bold">1 HWZ</text>
  <text x="272" y="233" text-anchor="middle" class="svg-lbl svg-lbl-bold">2 HWZ</text>
  <text x="372" y="233" text-anchor="middle" class="svg-lbl svg-lbl-bold">3 HWZ</text>
  <text x="472" y="233" text-anchor="middle" class="svg-lbl">4 HWZ</text>
  <text x="572" y="233" text-anchor="middle" class="svg-lbl">5 HWZ</text>
  <text x="336" y="255" text-anchor="middle" class="svg-axis-title">Zeit in Eliminationshalbwertszeiten (t${sSub('1/2')})</text>

  <!-- Vertical drop lines -->
  <line x1="172" y1="130" x2="172" y2="215" class="svg-drop-muted"/>
  <line x1="272" y1="87.5" x2="272" y2="215" class="svg-drop-muted"/>
  <line x1="372" y1="66.25" x2="372" y2="215" class="svg-drop-muted"/>
  <line x1="472" y1="55.6" x2="472" y2="215" class="svg-drop-muted"/>
  <line x1="572" y1="50.3" x2="572" y2="215" class="svg-drop-muted"/>

  <!-- Exponential saturation curve: y = 215 - 170*(1 - 0.5^t) -->
  <path d="M 72 215 C 102 182, 134 152, 172 130 C 204 111, 236 97, 272 87.5 C 306 78.5, 338 71.5, 372 66.25 C 406 61, 438 57.5, 472 55.6 C 506 53.5, 538 51.5, 572 50.3" class="svg-curve-primary"/>

  <!-- Data points & callouts -->
  <circle cx="172" cy="130" r="5" class="svg-dot-primary"/>
  <text x="172" y="119" text-anchor="middle" class="svg-lbl-primary">50 %</text>

  <circle cx="272" cy="87.5" r="5" class="svg-dot-primary"/>
  <text x="272" y="76" text-anchor="middle" class="svg-lbl-primary">75 %</text>

  <circle cx="372" cy="66.25" r="5" class="svg-dot-primary"/>
  <text x="372" y="57" text-anchor="middle" class="svg-lbl-primary">87,5 %</text>

  <circle cx="472" cy="55.6" r="4.5" class="svg-dot-success"/>
  <text x="472" y="73" text-anchor="middle" class="svg-lbl-success">93,8 %</text>

  <circle cx="572" cy="50.3" r="4.5" class="svg-dot-success"/>
  <text x="572" y="68" text-anchor="middle" class="svg-lbl-success">96,9 %</text>

  <!-- Rechen-Tipp box -->
  <rect x="330" y="142" width="256" height="58" rx="8" class="svg-box"/>
  <text x="342" y="162" class="svg-lbl-bold">Rechen-Tipp (Klausurklassiker):</text>
  <text x="342" y="180" class="svg-mini">Spiegel nach 2 HWZ gemessen → <tspan class="svg-math">${sVar('C')}${sSub('ss')} = ${sVar('C')} / 0,75</tspan></text>
  <text x="342" y="193" class="svg-mini">Abflutung rückwärts: nach <tspan class="svg-math">${sVar('n')}</tspan> HWZ bleibt <tspan class="svg-math">(½)${sSup(sVar('n'))}</tspan> übrig</text>
</svg>`,
  },

  'kinetik-ordnung': {
    title: 'Eliminationskinetik: 1. Ordnung vs. 0. Ordnung',
    caption:
      '1. Ordnung (fast alle Pharmaka): konstanter Anteil pro Zeit → konstante HWZ (100 % → 50 % → 25 % → 12,5 %). 0. Ordnung (Sättigung, z. B. Ethanol): konstante Menge pro Zeit → linearer Abfall.',
    defaultOpen: true,
    svg: `
<svg viewBox="0 0 640 260" class="ph-svg" role="img" aria-label="Vergleich Kinetik 1. Ordnung exponentiell und Kinetik 0. Ordnung linear">
  <!-- Panel 1: First-order kinetics -->
  <rect x="10" y="10" width="302" height="240" rx="10" class="svg-box"/>
  <text x="161" y="32" text-anchor="middle" class="svg-lbl-bold">Kinetik 1. Ordnung (Normalfall)</text>
  <text x="161" y="47" text-anchor="middle" class="svg-mini">konstanter Anteil / Zeit · konstante HWZ</text>

  <line x1="54" y1="62" x2="54" y2="208" class="svg-axis"/>
  <line x1="54" y1="208" x2="292" y2="208" class="svg-axis"/>
  <text x="46" y="74" text-anchor="end" class="svg-mini">100 %</text>
  <text x="46" y="141" text-anchor="end" class="svg-mini">50 %</text>
  <text x="46" y="175" text-anchor="end" class="svg-mini">25 %</text>
  <text x="46" y="211" text-anchor="end" class="svg-mini">0</text>

  <!-- Exponential decay: 70 -> 139 -> 173.5 -> 190.75 -->
  <path d="M 54 70 C 78 108, 102 128, 128 139 C 154 152, 178 164, 202 173.5 C 228 183, 254 188, 276 190.8" class="svg-curve-primary"/>
  <line x1="128" y1="139" x2="128" y2="208" class="svg-drop-muted"/>
  <line x1="202" y1="173.5" x2="202" y2="208" class="svg-drop-muted"/>
  <line x1="276" y1="190.8" x2="276" y2="208" class="svg-drop-muted"/>

  <circle cx="54" cy="70" r="4" class="svg-dot-primary"/>
  <circle cx="128" cy="139" r="4" class="svg-dot-primary"/>
  <circle cx="202" cy="173.5" r="4" class="svg-dot-primary"/>
  <circle cx="276" cy="190.8" r="4" class="svg-dot-primary"/>

  <text x="128" y="129" text-anchor="middle" class="svg-lbl-primary">½</text>
  <text x="202" y="164" text-anchor="middle" class="svg-lbl-primary">¼</text>
  <text x="276" y="182" text-anchor="middle" class="svg-lbl-primary">⅛</text>

  <text x="128" y="223" text-anchor="middle" class="svg-mini">1 HWZ</text>
  <text x="202" y="223" text-anchor="middle" class="svg-mini">2 HWZ</text>
  <text x="276" y="223" text-anchor="middle" class="svg-mini">3 HWZ</text>
  <text x="172" y="241" text-anchor="middle" class="svg-mini svg-math">${sVar('t')}${sSub('1/2')} = 0,693 · ${sVar('V')}${sSub('d')} / CL</text>

  <!-- Panel 2: Zero-order kinetics -->
  <rect x="328" y="10" width="302" height="240" rx="10" class="svg-box"/>
  <text x="479" y="32" text-anchor="middle" class="svg-lbl-bold">Kinetik 0. Ordnung (Sättigung)</text>
  <text x="479" y="47" text-anchor="middle" class="svg-mini">konstante Menge / Zeit (z. B. Ethanol, Phenytoin)</text>

  <line x1="372" y1="62" x2="372" y2="208" class="svg-axis"/>
  <line x1="372" y1="208" x2="610" y2="208" class="svg-axis"/>
  <text x="364" y="74" text-anchor="end" class="svg-mini svg-math">${sVar('C')}${sSub('0')}</text>
  <text x="364" y="211" text-anchor="end" class="svg-mini">0</text>

  <!-- Linear decay -->
  <line x1="372" y1="70" x2="588" y2="208" class="svg-curve-warn"/>
  <circle cx="372" cy="70" r="4" class="svg-dot-warn"/>
  <circle cx="444" cy="116" r="4" class="svg-dot-warn"/>
  <circle cx="516" cy="162" r="4" class="svg-dot-warn"/>

  <!-- Step annotation -->
  <line x1="444" y1="116" x2="516" y2="116" class="svg-drop-muted"/>
  <line x1="516" y1="116" x2="516" y2="162" class="svg-drop-muted"/>
  <text x="480" y="110" text-anchor="middle" class="svg-mini">+1 h</text>
  <text x="545" y="142" text-anchor="middle" class="svg-lbl-warn">−${sVar('k')} mg/L</text>

  <text x="372" y="223" text-anchor="middle" class="svg-mini">0 h</text>
  <text x="444" y="223" text-anchor="middle" class="svg-mini">1 h</text>
  <text x="516" y="223" text-anchor="middle" class="svg-mini">2 h</text>
  <text x="588" y="223" text-anchor="middle" class="svg-mini">Zeit</text>
  <text x="490" y="241" text-anchor="middle" class="svg-mini"><tspan class="svg-math">${sVar('C')}(${sVar('t')}) = ${sVar('C')}${sSub('0')} − ${sVar('k')} · ${sVar('t')}</tspan> (keine konstante HWZ)</text>
</svg>`,
  },

  'auc-bioverfuegbarkeit': {
    title: 'Bioverfügbarkeit (AUC) & Resorptionsgeschwindigkeit (Cmax / tmax)',
    caption:
      'Links: F = AUCoral / AUCi.v.. Rechts: Langsamere Resorption (z. B. durch Nahrung) bei gleichem Ausmaß senkt Cmax und verzögert tmax – die AUC (und damit F) bleibt unverändert!',
    defaultOpen: true,
    svg: `
<svg viewBox="0 0 640 260" class="ph-svg" role="img" aria-label="AUC Bioverfügbarkeit i.v. gegen oral sowie Einfluss langsamerer Resorption auf Cmax und tmax">
  <!-- Panel 1: Bioavailability F = AUC oral / AUC iv -->
  <rect x="10" y="10" width="302" height="240" rx="10" class="svg-box"/>
  <text x="161" y="32" text-anchor="middle" class="svg-lbl-bold">Bioverfügbarkeit <tspan class="svg-math">${sVar('F')}</tspan></text>
  <text x="161" y="47" text-anchor="middle" class="svg-mini svg-math">${sVar('F')} = AUC${sSub('oral')} / AUC${sSub('i.v.')}</text>

  <line x1="50" y1="62" x2="50" y2="206" class="svg-axis"/>
  <line x1="50" y1="206" x2="294" y2="206" class="svg-axis"/>
  <text x="38" y="72" text-anchor="end" class="svg-mini">C</text>
  <text x="288" y="222" text-anchor="end" class="svg-mini">Zeit</text>

  <!-- i.v. curve + light area -->
  <path d="M 50 70 C 90 120, 150 165, 286 196 L 286 206 L 50 206 Z" class="svg-area-primary"/>
  <path d="M 50 70 C 90 120, 150 165, 286 196" class="svg-curve-primary"/>
  <text x="92" y="84" class="svg-lbl-primary">i.v. (F = 100 %)</text>

  <!-- oral curve + shaded area -->
  <path d="M 50 206 C 72 150, 96 128, 122 132 C 165 140, 218 178, 286 200 L 286 206 Z" class="svg-area-success"/>
  <path d="M 50 206 C 72 150, 96 128, 122 132 C 165 140, 218 178, 286 200" class="svg-curve-success"/>
  <text x="155" y="170" class="svg-lbl-success">AUC${sSub('oral')}</text>
  <text x="161" y="238" text-anchor="middle" class="svg-mini">First-Pass-Effekt verringert AUC${sSub('oral')}</text>

  <!-- Panel 2: Slower absorption, same AUC -->
  <rect x="328" y="10" width="302" height="240" rx="10" class="svg-box"/>
  <text x="479" y="32" text-anchor="middle" class="svg-lbl-bold">Langsamere Resorption (gleiches Ausmaß)</text>
  <text x="479" y="47" text-anchor="middle" class="svg-mini">C${sSub('max')} ↓ · t${sSub('max')} ↑ (später) · AUC unverändert</text>

  <line x1="368" y1="62" x2="368" y2="206" class="svg-axis"/>
  <line x1="368" y1="206" x2="612" y2="206" class="svg-axis"/>
  <text x="358" y="72" text-anchor="end" class="svg-mini">C</text>
  <text x="606" y="222" text-anchor="end" class="svg-mini">Zeit</text>

  <!-- Fast oral absorption (blue) -->
  <path d="M 368 206 C 384 128, 404 82, 424 84 C 454 88, 496 168, 604 201" class="svg-curve-primary"/>
  <circle cx="422" cy="84" r="4" class="svg-dot-primary"/>
  <line x1="422" y1="84" x2="422" y2="206" class="svg-drop-muted"/>
  <text x="422" y="74" text-anchor="middle" class="svg-lbl-primary">C${sSub('max')} (nüchtern)</text>
  <text x="422" y="220" text-anchor="middle" class="svg-mini">t${sSub('max,1')}</text>

  <!-- Slow oral absorption (amber, lower peak, later, wider tail -> same AUC) -->
  <path d="M 368 206 C 400 176, 444 128, 488 128 C 534 128, 566 162, 608 190" class="svg-curve-warn"/>
  <circle cx="488" cy="128" r="4" class="svg-dot-warn"/>
  <line x1="488" y1="128" x2="488" y2="206" class="svg-drop-muted"/>
  <text x="536" y="118" text-anchor="middle" class="svg-lbl-warn">C${sSub('max')} ↓ (mit Nahrung)</text>
  <text x="488" y="220" text-anchor="middle" class="svg-mini">t${sSub('max,2')} ↑</text>
  <text x="485" y="238" text-anchor="middle" class="svg-mini">Gleiche Fläche unter der Kurve → F konstant</text>
</svg>`,
  },

  'pk-formeln': {
    title: 'Formelkarte Pharmakokinetik (Rechenaufgaben)',
    caption: 'Die 6 wichtigsten Klausurformeln auf einen Blick – achte bei Einheiten immer auf mL/min ↔ L/h!',
    defaultOpen: true,
    svg: `
<div class="pk-grid" role="region" aria-label="Formelkarte Pharmakokinetik">
  <div class="pk-card">
    <div class="pk-title pk-primary">Initialdosis (Loading Dose)</div>
    <div class="pk-eq">${V.DL}${eqOp}${V.Cziel} · ${V.Vd}</div>
    <div class="pk-note">bei oraler Gabe: ÷ ${V.F}<br>${V.Vd} ≈ 3 L (Plasma) · 42 L (Gesamtwasser)</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-primary">Erhaltungsdosis (Intervall ${V.tau})</div>
    <div class="pk-eq">${V.DE}${eqOp}${frac(`${V.CL} · ${V.Css} · ${V.tau}`, V.F)}</div>
    <div class="pk-note">bei ${abbrHtml('i.v.', 'intravenös (in die Vene)')}-Gabe: ${V.F} = 1<br>Infusionsrate = ${V.CL} · ${V.Css}</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-primary">Halbwertszeit (1. Ordnung)</div>
    <div class="pk-eq">${V.t12}${eqOp}${frac(`0,693 · ${V.Vd}`, V.CL)}</div>
    <div class="pk-note">Merke: ${abbrHtml('ln(2)', 'Natürlicher Logarithmus von 2 ≈ 0,693')} ≈ 0,693 ≈ 0,7<br>Nach <span class="math-inline">${mv('n')}</span> ${V.HWZ} noch <span class="math-inline">${halfN}</span> im Plasma</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-success">Steady-State-Spiegel</div>
    <div class="pk-eq">${V.Css}${eqOp}${frac('Infusionsrate', V.CL)}</div>
    <div class="pk-note">nach 1 / 2 / 3 ${V.HWZ}: 50 / 75 / 87,5 %<br>nach 4–5 ${V.HWZ} ≈ Steady State</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-success">Bioverfügbarkeit ${V.F}</div>
    <div class="pk-eq">${V.F}${eqOp}${frac(V.AUCoral, V.AUCiv)}</div>
    <div class="pk-note">gleiche Dosis vorausgesetzt<br>${abbrHtml('i.v.', 'intravenös')} statt ${abbrHtml('p.o.', 'per os (oral)')} (${V.F} = 50 %): Dosis × 0,5</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-warn">Niere &amp; Gewicht</div>
    <div class="pk-eq">${V.CL} ↓ 50 % → Dosis × 0,5</div>
    <div class="pk-note">bei rein renal eliminierten Stoffen<br>Kind: ${V.CL} / ${V.Vd} × (${V.KG} / 70 kg)</div>
  </div>
</div>`,
  },

  'dosierung-formeln': {
    title: 'Formelkarte Dosierung, Verdünnung & Infusionen',
    caption: 'Klinik- & Pädiatrie-Rechenformeln auf einen Blick: Prozentlösung (x % = x · 10 mg/mL), Verdünnung, Perfusorrate, Elektrolyte & Henderson-Hasselbalch.',
    defaultOpen: true,
    svg: `
<div class="pk-grid" role="region" aria-label="Formelkarte Dosierung, Verdünnung und Infusionen">
  <div class="pk-card">
    <div class="pk-title pk-primary">Prozentlösungen (% m/V)</div>
    <div class="pk-eq">${mv('x')} %${eqOp}${mv('x')} · ${qty('10', 'mg', 'mL')}</div>
    <div class="pk-note">1 % = 1 g / 100 mL = 10 mg/mL<br>0,01 % = 0,1 mg/mL = 100 µg/mL</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-primary">Volumen aus Zieldosis</div>
    <div class="pk-eq">${mv('V')}${eqOp}${frac(`${mv('D')}<sub>gesamt</sub>`, mv('c'))}</div>
    <div class="pk-note">Einheiten angleichen (1 g = 1000 mg)<br>Kind: ${mv('D')}<sub>gesamt</sub> = Dosis/kg · ${V.KG}</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-primary">Verdünnungsformel</div>
    <div class="pk-eq">${mv('c')}<sub>1</sub> · ${mv('V')}<sub>1</sub>${eqOp}${mv('c')}<sub>2</sub> · ${mv('V')}<sub>2</sub></div>
    <div class="pk-note">Stammlösung: ${mv('V')}<sub>1</sub> = (${mv('c')}<sub>2</sub> · ${mv('V')}<sub>2</sub>) / ${mv('c')}<sub>1</sub><br>Auffüllen mit Lösungsmittel auf ${mv('V')}<sub>2</sub></div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-success">Perfusor / Infusionsrate</div>
    <div class="pk-eq">Rate${eqOp}${frac(`${mv('c')} · Fluss (mL/h)`, `60 min/h · ${V.KG}`)}</div>
    <div class="pk-note">Ergebnis z. B. in µg/(kg·min)<br>Tagesmenge = Fluss · 24 h · ${mv('c')}</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-success">Elektrolyte &amp; Wirkstoffanteil</div>
    <div class="pk-eq">${mv('n')}${eqOp}${mv('c')} · ${mv('V')} · Wertigkeit</div>
    <div class="pk-note">Na<sub>3</sub>PO<sub>4</sub> liefert <strong>3 Na<sup>+</sup></strong> pro Molekül!<br>Salz/Komplex: Dosis × Wirkstoffanteil</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-warn">Henderson-Hasselbalch (Base)</div>
    <div class="pk-eq">${frac('[BH<sup>+</sup>]', '[B]')}${eqOp}10<sup>${V.pKa} − ${V.pH}</sup></div>
    <div class="pk-note">Ungeladen [B] = 1 / (1 + 10<sup>${V.pKa} − ${V.pH}</sup>)<br>Saures Gewebe → LA stärker ionisiert → wirkt schlechter</div>
  </div>
</div>`,
  },

  'raas-schema': {
    title: 'RAAS-Kaskade & pharmakologische Angriffspunkte (Dellas Kap. 3)',
    caption:
      'Merke: ACE baut auch Bradykinin ab → ACE-Hemmer verursachen Reizhusten & Angioödem, Sartane dagegen kaum. Alle RAAS-Hemmer: K⁺ ↑ & KI in der Schwangerschaft.',
    defaultOpen: false,
    svg: `
<svg viewBox="0 0 640 260" class="ph-svg" role="img" aria-label="RAAS-Kaskade mit Angriffspunkten von Betablockern, Aliskiren, ACE-Hemmern, Sartanen und Aldosteron-Antagonisten">
  <!-- Column headers -->
  <text x="122" y="13" text-anchor="middle" class="svg-axis-title">RAAS-Kaskade</text>
  <text x="284" y="13" text-anchor="start" class="svg-axis-title">Pharmakologische Hemmung</text>

  <!-- Main vertical cascade (left column: x=12..232, center=122) -->
  <rect x="12" y="21" width="220" height="24" rx="6" class="svg-box"/>
  <text x="122" y="37" text-anchor="middle" class="svg-lbl-bold">Angiotensinogen <tspan class="svg-mini" font-weight="400">(Leber)</tspan></text>

  <!-- Arrow 1 + Renin pill -->
  <line x1="122" y1="45" x2="122" y2="74" class="svg-axis"/>
  <polygon points="122,79 117.5,72 126.5,72" class="svg-fill-text"/>
  <rect x="92" y="51" width="60" height="19" rx="9.5" class="svg-box-primary"/>
  <text x="122" y="64" text-anchor="middle" class="svg-lbl-primary">Renin</text>

  <rect x="12" y="80" width="220" height="24" rx="6" class="svg-box"/>
  <text x="122" y="96" text-anchor="middle" class="svg-lbl-bold">Angiotensin I</text>

  <!-- Arrow 2 + ACE pill -->
  <line x1="122" y1="104" x2="122" y2="133" class="svg-axis"/>
  <polygon points="122,138 117.5,131 126.5,131" class="svg-fill-text"/>
  <rect x="96" y="110" width="52" height="19" rx="9.5" class="svg-box-primary"/>
  <text x="122" y="123" text-anchor="middle" class="svg-lbl-primary">${sAbbr('ACE', 'Angiotensin-Converting Enzyme')}</text>

  <rect x="12" y="139" width="220" height="24" rx="6" class="svg-box-primary"/>
  <text x="122" y="155" text-anchor="middle" class="svg-lbl-primary">Angiotensin II</text>

  <!-- Arrow 3 to AT1 -->
  <line x1="122" y1="163" x2="122" y2="170" class="svg-axis"/>
  <polygon points="122,174 117.5,168 126.5,168" class="svg-fill-text"/>

  <rect x="12" y="175" width="220" height="32" rx="6" class="svg-box"/>
  <text x="122" y="189" text-anchor="middle" class="svg-lbl-bold">${sAbbr(`AT${sSub('1')}`, 'Angiotensin-II-Rezeptor Subtyp 1')}-Rezeptor</text>
  <text x="122" y="202" text-anchor="middle" class="svg-mini">Vasokonstriktion · ${sAbbr('RR', 'Blutdruck nach Riva-Rocci')} ↑</text>

  <!-- Arrow 4 to Aldosterone -->
  <line x1="122" y1="207" x2="122" y2="216" class="svg-axis"/>
  <polygon points="122,220 117.5,213 126.5,213" class="svg-fill-text"/>

  <rect x="12" y="221" width="220" height="33" rx="6" class="svg-box"/>
  <text x="122" y="235" text-anchor="middle" class="svg-lbl-bold">Aldosteron (${sAbbr('NNR', 'Nebennierenrinde')})</text>
  <text x="122" y="248" text-anchor="middle" class="svg-mini">Na${sSup('+')}/H${sSub('2')}O-Retention ↑ · K${sSup('+')}-Verlust ↑</text>

  <!-- Drug blockers (right column: x=284..628, width=344) -->
  <!-- 1. Beta1-Blocker & Aliskiren -->
  <rect x="284" y="42" width="344" height="37" rx="7" class="svg-box-danger"/>
  <text x="296" y="57" text-anchor="start" class="svg-lbl-danger">⊖ β${sSub('1')}-Blocker · ${sDrug('Aliskiren')}</text>
  <text x="296" y="71" text-anchor="start" class="svg-mini">Renin-Freisetzung / -Aktivität ↓</text>
  <line x1="284" y1="60.5" x2="158" y2="60.5" class="svg-curve-danger svg-dashed-thin"/>
  <line x1="158" y1="55.5" x2="158" y2="65.5" class="svg-curve-danger"/>

  <!-- 2. ACE-Hemmer -->
  <rect x="284" y="100" width="344" height="39" rx="7" class="svg-box-danger"/>
  <text x="296" y="115" text-anchor="start" class="svg-lbl-danger">⊖ ACE-Hemmer (-pril, z. B. ${sDrug('Ramipril')}, ${sDrug('Enalapril')})</text>
  <text x="296" y="130" text-anchor="start" class="svg-mini">Ang II ↓ · Bradykinin ↑ → Reizhusten &amp; Angioödem</text>
  <line x1="284" y1="119.5" x2="154" y2="119.5" class="svg-curve-danger svg-dashed-thin"/>
  <line x1="154" y1="114.5" x2="154" y2="124.5" class="svg-curve-danger"/>

  <!-- 3. Sartane -->
  <rect x="284" y="173" width="344" height="36" rx="7" class="svg-box-danger"/>
  <text x="296" y="188" text-anchor="start" class="svg-lbl-danger">⊖ Sartane (AT${sSub('1')}-Blocker: ${sDrug('Candesartan')}, ${sDrug('Losartan')})</text>
  <text x="296" y="202" text-anchor="start" class="svg-mini">AT${sSub('1')}-Blockade · Bradykinin unverändert (kaum Husten)</text>
  <line x1="284" y1="191" x2="238" y2="191" class="svg-curve-danger svg-dashed-thin"/>
  <line x1="238" y1="186" x2="238" y2="196" class="svg-curve-danger"/>

  <!-- 4. MRA -->
  <rect x="284" y="219" width="344" height="36" rx="7" class="svg-box-danger"/>
  <text x="296" y="234" text-anchor="start" class="svg-lbl-danger">⊖ ${sAbbr('MRA', 'Mineralokortikoidrezeptor-Antagonist')} (${sDrug('Spironolacton')}, ${sDrug('Eplerenon')})</text>
  <text x="296" y="248" text-anchor="start" class="svg-mini">Aldosteron-Antagonisten · K${sSup('+')} ↑ (Hyperkaliämie)</text>
  <line x1="284" y1="237.5" x2="238" y2="237.5" class="svg-curve-danger svg-dashed-thin"/>
  <line x1="238" y1="232.5" x2="238" y2="242.5" class="svg-curve-danger"/>
</svg>`,
  },

  'gerinnung-schema': {
    title: 'Gerinnungskaskade & Antikoagulanzien (Dellas Kap. 6)',
    caption:
      'UFH hemmt über Antithrombin III Faktor IIa + Xa (Kontrolle: aPTT, Antidot: Protamin). NMH & Fondaparinux hemmen überwiegend/rein Xa. DOAKs hemmen direkt Xa (-xaban) oder IIa (Dabigatran). Cumarine hemmen Vit.-K-abhängige Faktoren (II, VII, IX, X; Kontrolle: INR).',
    defaultOpen: false,
    svg: `
<svg viewBox="0 0 640 272" class="ph-svg" role="img" aria-label="Gerinnungskaskade mit Angriffspunkten von Heparin, NMH, Fondaparinux, DOAKs, Vitamin-K-Antagonisten und Fibrinolytika">
  <!-- Top pathways -->
  <rect x="24" y="16" width="166" height="38" rx="8" class="svg-box"/>
  <text x="107" y="34" text-anchor="middle" class="svg-lbl-bold">Intrinsisch (XII→XI→IX)</text>
  <text x="107" y="47" text-anchor="middle" class="svg-mini">Labor: ${sAbbr('aPTT', 'Aktivierte partielle Thromboplastinzeit')} (${sAbbr('UFH', 'Unfraktioniertes Heparin')})</text>

  <rect x="234" y="16" width="172" height="38" rx="8" class="svg-box"/>
  <text x="320" y="34" text-anchor="middle" class="svg-lbl-bold">Extrinsisch (${sAbbr('TF', 'Tissue Factor (Gewebefaktor)')} + VIIa)</text>
  <text x="320" y="47" text-anchor="middle" class="svg-mini">Labor: Quick / ${sAbbr('INR', 'International Normalized Ratio')} (Cumarine)</text>

  <!-- Converge to Xa -->
  <line x1="107" y1="54" x2="195" y2="86" class="svg-axis"/>
  <line x1="320" y1="54" x2="232" y2="86" class="svg-axis"/>

  <rect x="148" y="88" width="132" height="40" rx="8" class="svg-box-primary"/>
  <text x="214" y="113" text-anchor="middle" class="svg-lbl-primary">Faktor Xa</text>

  <line x1="214" y1="128" x2="214" y2="152" class="svg-axis"/>
  <polygon points="214,156 209,148 219,148" class="svg-fill-text"/>

  <rect x="148" y="158" width="132" height="40" rx="8" class="svg-box-primary"/>
  <text x="214" y="183" text-anchor="middle" class="svg-lbl-primary">Thrombin (IIa)</text>

  <line x1="214" y1="198" x2="214" y2="220" class="svg-axis"/>
  <polygon points="214,224 209,216 219,216" class="svg-fill-text"/>

  <rect x="116" y="226" width="196" height="34" rx="8" class="svg-box"/>
  <text x="214" y="248" text-anchor="middle" class="svg-lbl-bold">Fibrinogen → Fibrin-Gerinnsel</text>

  <!-- Drug blockers right column -->
  <rect x="430" y="16" width="196" height="44" rx="7" class="svg-box-warn"/>
  <text x="528" y="35" text-anchor="middle" class="svg-lbl-warn">Vit.-K-Antagonisten (INR)</text>
  <text x="528" y="50" text-anchor="middle" class="svg-mini">${sDrug('Phenprocoumon')}, ${sDrug('Warfarin')} → II, VII, IX, X ↓</text>

  <rect x="330" y="84" width="296" height="46" rx="7" class="svg-box-danger"/>
  <text x="478" y="103" text-anchor="middle" class="svg-lbl-danger">⊖ Xa-Hemmer: direkt (-xaban) &amp; indirekt (AT III)</text>
  <text x="478" y="119" text-anchor="middle" class="svg-mini">${sDrug('Rivaroxaban')}, ${sDrug('Apixaban')}, ${sDrug('Edoxaban')} · ${sAbbr('NMH', 'Niedermolekulares Heparin')} · ${sDrug('Fondaparinux')} · ${sAbbr('UFH', 'Unfraktioniertes Heparin')}</text>
  <line x1="280" y1="108" x2="330" y2="108" class="svg-curve-danger svg-dashed-thin"/>

  <rect x="330" y="154" width="296" height="46" rx="7" class="svg-box-danger"/>
  <text x="478" y="173" text-anchor="middle" class="svg-lbl-danger">⊖ Thrombin-Hemmer (IIa)</text>
  <text x="478" y="189" text-anchor="middle" class="svg-mini">${sDrug('Dabigatran')}, ${sDrug('Argatroban')}, ${sDrug('Hirudin')} · ${sAbbr('UFH', 'Unfraktioniertes Heparin')} (+ AT III)</text>
  <line x1="280" y1="178" x2="330" y2="178" class="svg-curve-danger svg-dashed-thin"/>

  <rect x="352" y="222" width="274" height="38" rx="7" class="svg-box-success"/>
  <text x="489" y="239" text-anchor="middle" class="svg-lbl-success">Fibrinolyse: ${sDrug('Alteplase')} (${sAbbr('rt-PA', 'Rekombinanter Gewebe-Plasminogenaktivator')}) → Plasmin</text>
  <text x="489" y="253" text-anchor="middle" class="svg-mini">Antifibrinolytikum: ${sDrug('Tranexamsäure')} ⊖</text>
  <line x1="312" y1="242" x2="352" y2="242" class="svg-curve-success svg-dashed-thin"/>
</svg>`,
  },

  'nephron-diuretika': {
    title: 'Angriffspunkte der Diuretika am Nephron (Dellas Kap. 7)',
    caption:
      'Merke Kalium-Effekt: Schleifendiuretika & Thiazide → K+ ↓ (Hypokaliämie); K+-Sparer (Amilorid, Triamteren, Spironolacton, Eplerenon) → K+ ↑ (Hyperkaliämie). Calcium: Schleife Ca2+ ↓, Thiazide Ca2+ ↑!',
    defaultOpen: false,
    svg: `
<svg viewBox="0 0 640 264" class="ph-svg" role="img" aria-label="Nephron-Schema mit Angriffspunkten von Carboanhydrasehemmern, Schleifendiuretika, Thiaziden und kaliumsparenden Diuretika">
  <!-- Stylized nephron path -->
  <circle cx="52" cy="70" r="22" class="svg-box-primary"/>
  <text x="52" y="74" text-anchor="middle" class="svg-mini">Glom.</text>

  <!-- Tubule tube -->
  <path d="M 74 70 L 210 70 L 210 212 C 210 232, 270 232, 270 212 L 270 70 L 448 70 L 448 232" fill="none" stroke="var(--border)" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 74 70 L 210 70 L 210 212 C 210 232, 270 232, 270 212 L 270 70 L 448 70 L 448 232" fill="none" stroke="var(--surface-alt)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Segment labels -->
  <text x="142" y="54" text-anchor="middle" class="svg-mini">Prox. Tubulus</text>
  <text x="240" y="246" text-anchor="middle" class="svg-mini">Henle-Schleife</text>
  <text x="358" y="54" text-anchor="middle" class="svg-mini">Dist. Tubulus</text>
  <text x="448" y="250" text-anchor="middle" class="svg-mini">Sammelrohr</text>

  <!-- 1. Proximal tubule: Acetazolamid -->
  <circle cx="142" cy="70" r="6" class="svg-dot-warn"/>
  <rect x="14" y="106" width="166" height="54" rx="7" class="svg-box-warn"/>
  <text x="24" y="124" class="svg-lbl-warn">1. Carboanhydrasehemmer</text>
  <text x="24" y="139" class="svg-mini">${sDrug('Acetazolamid')} · HCO${sSub('3')}${sSup('−')} ↓</text>
  <text x="24" y="152" class="svg-mini">met. Azidose · Glaukom</text>
  <line x1="142" y1="76" x2="112" y2="106" class="svg-drop-muted"/>

  <!-- 2. Thick ascending limb: Schleifendiuretika -->
  <circle cx="270" cy="148" r="6" class="svg-dot-danger"/>
  <rect x="292" y="122" width="138" height="68" rx="7" class="svg-box-danger"/>
  <text x="301" y="140" class="svg-lbl-danger">2. Schleifendiuretika</text>
  <text x="301" y="155" class="svg-mini">${sDrug('Furosemid')}, ${sDrug('Torasemid')}</text>
  <text x="301" y="168" class="svg-mini">⊖ ${sAbbr('NKCC2', 'Na⁺-K⁺-2Cl⁻-Cotransporter Typ 2')} · stärkste Diurese</text>
  <text x="301" y="182" class="svg-mini">K${sSup('+')} ↓ · Ca${sSup('2+')} ↓ · Ototoxizität</text>
  <line x1="276" y1="148" x2="292" y2="148" class="svg-drop-muted"/>

  <!-- 3. Distal tubule: Thiazide -->
  <circle cx="358" cy="70" r="6" class="svg-dot-primary"/>
  <rect x="300" y="6" width="162" height="44" rx="7" class="svg-box-primary"/>
  <text x="309" y="23" class="svg-lbl-primary">3. Thiazide (${sAbbr('HCT', 'Hydrochlorothiazid')}, ${sDrug('Chlortalidon')})</text>
  <text x="309" y="38" class="svg-mini">⊖ ${sAbbr('NCC', 'Na⁺-Cl⁻-Cotransporter')} · K${sSup('+')} ↓ · Ca${sSup('2+')} ↑ · Harnsäure ↑</text>

  <!-- 4. Collecting duct: K+ sparing & Vaptans -->
  <circle cx="448" cy="130" r="6" class="svg-dot-success"/>
  <rect x="470" y="88" width="160" height="72" rx="7" class="svg-box-success"/>
  <text x="479" y="106" class="svg-lbl-success">4. K${sSup('+')}-Sparer (K${sSup('+')} ↑!)</text>
  <text x="479" y="121" class="svg-mini">${sDrug('Amilorid')}, ${sDrug('Triamteren')} (⊖ ${sAbbr('ENaC', 'Epithelialer Natriumkanal')})</text>
  <text x="479" y="135" class="svg-mini">${sDrug('Spironolacton')}, ${sDrug('Eplerenon')}</text>
  <text x="479" y="149" class="svg-mini">(Aldosteron-Antagonisten)</text>
  <line x1="454" y1="130" x2="470" y2="130" class="svg-drop-muted"/>

  <circle cx="448" cy="198" r="5" class="svg-dot-primary"/>
  <rect x="470" y="176" width="160" height="46" rx="7" class="svg-box"/>
  <text x="479" y="194" class="svg-lbl-bold">5. Vaptane (${sDrug('Tolvaptan')})</text>
  <text x="479" y="210" class="svg-mini">⊖ ${sAbbr(`V${sSub('2')}`, 'Vasopressin-V₂-Rezeptor')}-Rezeptor (${sAbbr('AQP2', 'Aquaporin 2')}) · ${sAbbr('SIADH', 'Syndrom der inadäquaten ADH-Sekretion')}</text>
  <line x1="453" y1="198" x2="470" y2="198" class="svg-drop-muted"/>
</svg>`,
  },

  'betablocker-schema': {
    title: 'Kurzübersicht: Betablocker zum Einsortieren',
    caption: 'β₁-Selektivität ist dosisabhängig (bei hoher Dosis auch β₂-Blockade!). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Betablocker-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">β<sub>1</sub>-selektiv (kardioselektiv)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Metoprolol">Metoprolol</span> · <span class="ov-drug" data-drug="Bisoprolol">Bisoprolol</span> (Standard, ${abbrHtml('HI', 'Herzinsuffizienz')})</li>
      <li><span class="ov-drug" data-drug="Atenolol">Atenolol</span> (hydrophil · renal)</li>
      <li><span class="ov-drug" data-drug="Nebivolol">Nebivolol</span> (+ ${abbrHtml('NO', 'Stickstoffmonoxid')} → Vasodilatation, ${abbrHtml('HI', 'Herzinsuffizienz')})</li>
      <li><span class="ov-drug" data-drug="Esmolol">Esmolol</span> (ultrakurzwirksam · Esterasen)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Nicht-selektiv (β<sub>1</sub> + β<sub>2</sub>)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Propranolol">Propranolol</span> (lipophil · ${abbrHtml('ZNS', 'Zentralnervensystem')} · Migräne/Tremor)</li>
      <li><span class="ov-drug" data-drug="Carvedilol">Carvedilol</span> (+ α<sub>1</sub>-Block → Vasodilatation, ${abbrHtml('HI', 'Herzinsuffizienz')})</li>
      <li><span class="ov-drug" data-drug="Sotalol">Sotalol</span> (+ Kl. III / K<sup>+</sup>-Kanal → QT↑ · renal)</li>
      <li><span class="ov-drug" data-drug="Timolol">Timolol</span> (Glaukom-AT · Kammerwasser↓)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Kinetik &amp; ${abbrHtml('ISA', 'Intrinsische sympathomimetische Aktivität (Partialagonismus)')}</div>
    <ul class="ov-list">
      <li><strong>Renal (hydrophil):</strong> <span class="ov-drug" data-drug="Atenolol">Atenolol</span>, <span class="ov-drug" data-drug="Sotalol">Sotalol</span></li>
      <li><strong>Hepatisch (lipophil):</strong> <span class="ov-drug" data-drug="Propranolol">Propranolol</span>, <span class="ov-drug" data-drug="Metoprolol">Metoprolol</span></li>
      <li><strong>50/50:</strong> <span class="ov-drug" data-drug="Bisoprolol">Bisoprolol</span> · <strong>Esterasen:</strong> <span class="ov-drug" data-drug="Esmolol">Esmolol</span></li>
      <li><strong>ISA:</strong> <span class="ov-drug" data-drug="Pindolol">Pindolol</span>, <span class="ov-drug" data-drug="Oxprenolol">Oxprenolol</span>, <span class="ov-drug" data-drug="Celiprolol">Celiprolol</span> (nicht bei ${abbrHtml('KHK', 'Koronare Herzkrankheit')}/${abbrHtml('HI', 'Herzinsuffizienz')})</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">${abbrHtml('HI', 'Herzinsuffizienz')}-Zulassung &amp; Kontraindikationen</div>
    <ul class="ov-list">
      <li><strong>HI („BiMeCaNe“):</strong> <span class="ov-drug" data-drug="Bisoprolol">Bisoprolol</span>, <span class="ov-drug" data-drug="Metoprolol">Metoprolol</span>, <span class="ov-drug" data-drug="Carvedilol">Carvedilol</span>, <span class="ov-drug" data-drug="Nebivolol">Nebivolol</span></li>
      <li><strong>KI:</strong> Asthma (β<sub>2</sub>-Spasmus), AV-Block II°/III°, Bradykardie</li>
      <li><strong>UAW:</strong> Hypoglykämie-Maskierung (<em>Schwitzen bleibt!</em>)</li>
      <li><strong>Absetzen:</strong> immer ausschleichen (Rebound-Tachykardie)</li>
    </ul>
  </div>
</div>`,
  },

  'adrenozeptor-schema': {
    title: 'Kurzübersicht: Adrenozeptor-Agonisten & -Antagonisten',
    caption: 'Matrix nach Rezeptor/Selektivität (Zeilen) und Wirkprinzip (Spalten). *α₂-Agonisten hemmen die präsynaptische NA-Freisetzung und wirken dadurch funktionell sympatholytisch. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Adrenozeptor-Kurzübersicht">
  <table class="ov-matrix">
    <thead>
      <tr>
        <th scope="col">Rezeptor &amp; Selektivität</th>
        <th scope="col" class="pk-success">Agonisten (+) · Sympathomimetika</th>
        <th scope="col" class="ov-danger">Antagonisten (−) · Sympatholytika</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-primary">α<sub>1</sub></span><span class="ov-badge is-sel">selektiv</span></div>
            <div class="ov-sub">Vasokonstriktion · Mydriasis · Prostata</div>
          </div>
        </th>
        <td>
          <span class="ov-drug" data-drug="Phenylephrin">Phenylephrin</span>, <span class="ov-drug" data-drug="Xylometazolin">Xylometazolin</span>, <span class="ov-drug" data-drug="Oxymetazolin">Oxymetazolin</span>, <span class="ov-drug" data-drug="Etilefrin">Etilefrin</span>
        </td>
        <td>
          <span class="ov-drug" data-drug="Prazosin">Prazosin</span>, <span class="ov-drug" data-drug="Doxazosin">Doxazosin</span>, <span class="ov-drug" data-drug="Urapidil">Urapidil</span> (Orthostase!)<br>
          <strong>α<sub>1A</sub>-selektiv (${abbrHtml('BPH', 'Benigne Prostatahyperplasie')}):</strong> <span class="ov-drug" data-drug="Tamsulosin">Tamsulosin</span>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-success">α<sub>2</sub></span><span class="ov-badge is-sel">selektiv</span></div>
            <div class="ov-sub">präsynapt. Autorezeptor → NA↓</div>
          </div>
        </th>
        <td>
          <strong>Zentr. Sympathikolytika*:</strong> <span class="ov-drug" data-drug="Clonidin">Clonidin</span>, <span class="ov-drug" data-drug="Moxonidin">Moxonidin</span>, <span class="ov-drug" data-drug="Methyldopa">Methyldopa</span> (Schwangerschaft, Prodrug → α-Methyl-NA)<br>
          <strong>Glaukom:</strong> <span class="ov-drug" data-drug="Brimonidin">Brimonidin</span> · <strong>UAW:</strong> Sedierung, Mundtrockenheit, Rebound-Hypertonie
        </td>
        <td>
          <span class="ov-drug" data-drug="Mirtazapin">Mirtazapin</span> (NA/5-HT↑), <span class="ov-drug" data-drug="Yohimbin">Yohimbin</span>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-primary">α<sub>1</sub> + α<sub>2</sub></span><span class="ov-badge is-unsel">unselektiv</span></div>
            <div class="ov-sub">alle α-Rezeptoren</div>
          </div>
        </th>
        <td class="ov-muted">keine klinisch reinen α<sub>1</sub>+α<sub>2</sub>-Agonisten</td>
        <td>
          <span class="ov-drug" data-drug="Phentolamin">Phentolamin</span> (revers.), <span class="ov-drug" data-drug="Phenoxybenzamin">Phenoxybenzamin</span> (irrevers., Phäochromozytom)
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-warn">β<sub>1</sub></span><span class="ov-badge is-sel">selektiv</span></div>
            <div class="ov-sub">Herz (inotrop/chronotrop) · Renin</div>
          </div>
        </th>
        <td>
          <span class="ov-drug" data-drug="Dobutamin">Dobutamin</span> (pos. inotrop · akute ${abbrHtml('HI', 'Herzinsuffizienz')}/Schock)
        </td>
        <td>
          <span class="ov-drug" data-drug="Metoprolol">Metoprolol</span>, <span class="ov-drug" data-drug="Bisoprolol">Bisoprolol</span>, <span class="ov-drug" data-drug="Nebivolol">Nebivolol</span>, <span class="ov-drug" data-drug="Atenolol">Atenolol</span>, <span class="ov-drug" data-drug="Esmolol">Esmolol</span>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-warn">β<sub>2</sub></span><span class="ov-badge is-sel">selektiv</span></div>
            <div class="ov-sub">Bronchodilatation · Tokolyse</div>
          </div>
        </th>
        <td>
          <strong>kurz:</strong> <span class="ov-drug" data-drug="Salbutamol">Salbutamol</span>, <span class="ov-drug" data-drug="Fenoterol">Fenoterol</span>, <span class="ov-drug" data-drug="Terbutalin">Terbutalin</span><br>
          <strong>lang:</strong> <span class="ov-drug" data-drug="Formoterol">Formoterol</span>, <span class="ov-drug" data-drug="Salmeterol">Salmeterol</span>
        </td>
        <td class="ov-muted">kein klinischer Einsatz</td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-warn">β<sub>1</sub> + β<sub>2</sub></span><span class="ov-badge is-unsel">unselektiv</span></div>
            <div class="ov-sub">alle β-Rezeptoren</div>
          </div>
        </th>
        <td>
          <span class="ov-drug" data-drug="Isoprenalin">Isoprenalin</span> (HF↑, RR<sub>dia</sub>↓, Amplitude↑)
        </td>
        <td>
          <span class="ov-drug" data-drug="Propranolol">Propranolol</span>, <span class="ov-drug" data-drug="Sotalol">Sotalol</span>, <span class="ov-drug" data-drug="Timolol">Timolol</span>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="ov-danger">α + β</span><span class="ov-badge is-unsel">unselektiv</span></div>
            <div class="ov-sub">Katecholamine · Indirekte · gemischte Blocker</div>
          </div>
        </th>
        <td>
          <strong>Direkt:</strong> <span class="ov-drug" data-drug="Noradrenalin">Noradrenalin</span> (α<sub>1</sub> &gt; β<sub>1</sub>, kaum β<sub>2</sub> → RR↑↑, Reflexbradykardie), <span class="ov-drug" data-drug="Adrenalin">Adrenalin</span> (α+β → Anaphylaxie, Reanimation, LA-Zusatz), <span class="ov-drug" data-drug="Dopamin">Dopamin</span> (D<sub>1</sub> → β<sub>1</sub> → α<sub>1</sub>)<br>
          <strong>Indirekt (NA↑):</strong> <span class="ov-drug" data-drug="Ephedrin">Ephedrin</span>, <span class="ov-drug" data-drug="Amphetamin">Amphetamin</span>, <span class="ov-drug" data-drug="Tyramin">Tyramin</span> (Freisetzung); <span class="ov-drug" data-drug="Kokain">Kokain</span> (Reuptake↓)
        </td>
        <td>
          <span class="ov-drug" data-drug="Carvedilol">Carvedilol</span> (α<sub>1</sub> + β<sub>1</sub> + β<sub>2</sub>), <span class="ov-drug" data-drug="Labetalol">Labetalol</span>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'parasympathikus-schema': {
    title: 'Kurzübersicht: Parasympathikus (M- & N-Rezeptoren)',
    caption: 'Matrix nach Rezeptor/Angriffspunkt (Zeilen) und Wirkprinzip (Spalten). Quartäre Amine sind nicht ZNS-gängig, tertiäre (Atropin, Scopolamin, Physostigmin) passieren die Blut-Hirn-Schranke. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Parasympathikus-Kurzübersicht">
  <table class="ov-matrix">
    <thead>
      <tr>
        <th scope="col">Rezeptor &amp; Selektivität</th>
        <th scope="col" class="pk-success">Agonisten (+) · Cholinergika</th>
        <th scope="col" class="ov-danger">Antagonisten (−) · Blocker</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-primary">M</span><span class="ov-badge is-sel">selektiv</span></div>
            <div class="ov-sub">M<sub>1</sub> ZNS · M<sub>2</sub> Herz (G<sub>i</sub>) · M<sub>3</sub> Drüsen/glatte Musk. (G<sub>q</sub>)</div>
          </div>
        </th>
        <td>
          <strong>Direkt:</strong> <span class="ov-drug" data-drug="Pilocarpin">Pilocarpin</span> (Glaukom · Xerostomie/Sjögren, Schwitzen↑), <span class="ov-drug" data-drug="Bethanechol">Bethanechol</span> (selektiv M · Blasen-/Darmatonie)
        </td>
        <td>
          <strong>Tertiär (${abbrHtml('ZNS', 'Zentralnervensystem')}):</strong> <span class="ov-drug" data-drug="Atropin">Atropin</span> (Bradykardie, Antidot), <span class="ov-drug" data-drug="Scopolamin">Scopolamin</span> (Kinetose), <span class="ov-drug" data-drug="Biperiden">Biperiden</span> (${abbrHtml('EPMS', 'Extrapyramidal-motorische Störungen')})<br>
          <strong>Quartär (peripher):</strong> <span class="ov-drug" data-drug="Butylscopolamin">Butylscopolamin</span> (Spasmolytikum), <span class="ov-drug" data-drug="Trospium">Trospium</span><br>
          <strong>Inhalativ / Auge / Blase:</strong> <span class="ov-drug" data-drug="Ipratropium">Ipratropium</span> (kurz), <span class="ov-drug" data-drug="Tiotropium">Tiotropium</span> (lang, ${abbrHtml('COPD', 'Chronisch obstruktive Lungenerkrankung')}), <span class="ov-drug" data-drug="Tropicamid">Tropicamid</span> (Mydriasis), <span class="ov-drug" data-drug="Oxybutynin">Oxybutynin</span> · <strong>KI:</strong> Engwinkelglaukom, ${abbrHtml('BPH', 'Benigne Prostatahyperplasie')}
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-primary">M + N</span><span class="ov-badge is-unsel">direkt</span></div>
            <div class="ov-sub">unselektive ACh-Ester</div>
          </div>
        </th>
        <td>
          <span class="ov-drug" data-drug="Acetylcholin">Acetylcholin</span> (sofort durch AChE gespalten, kaum therap.)<br>
          <span class="ov-drug" data-drug="Carbachol">Carbachol</span> (AChE-stabil · Glaukom-AT)
        </td>
        <td class="ov-muted">kein klinischer Einsatz</td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-success">M + N</span><span class="ov-badge is-unsel">indirekt</span></div>
            <div class="ov-sub">Synaptischer Spalt · ACh↑ / Freisetzung↓</div>
          </div>
        </th>
        <td>
          <strong>AChE-Hemmer · quartär (peripher):</strong> <span class="ov-drug" data-drug="Neostigmin">Neostigmin</span>, <span class="ov-drug" data-drug="Pyridostigmin">Pyridostigmin</span> (Myasthenia gravis, Ileus), <span class="ov-drug" data-drug="Edrophonium">Edrophonium</span><br>
          <strong>AChE-Hemmer · tertiär (${abbrHtml('ZNS', 'Zentralnervensystem')}):</strong> <span class="ov-drug" data-drug="Physostigmin">Physostigmin</span> (Antidot anticholinerges Syndrom); <strong>Alzheimer:</strong> <span class="ov-drug" data-drug="Donepezil">Donepezil</span>, <span class="ov-drug" data-drug="Rivastigmin">Rivastigmin</span>, <span class="ov-drug" data-drug="Galantamin">Galantamin</span><br>
          <strong>Irreversibel:</strong> Organophosphate (E605) → Antidot <span class="ov-drug" data-drug="Atropin">Atropin</span> + <span class="ov-drug" data-drug="Pralidoxim">Pralidoxim</span> / <span class="ov-drug" data-drug="Obidoxim">Obidoxim</span>
        </td>
        <td>
          <strong>ACh-Freisetzung↓ (präsynapt.):</strong> <span class="ov-drug" data-drug="Botulinumtoxin">Botulinumtoxin</span> (hemmt SNARE-vermittelte Exozytose · Dystonie, Spastik, Hyperhidrose)
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="ov-danger">N<sub>M</sub></span><span class="ov-badge is-sel">selektiv</span></div>
            <div class="ov-sub">Motorische Endplatte · Skelettmuskel</div>
          </div>
        </th>
        <td>
          <strong>Depolarisierend:</strong> <span class="ov-drug" data-drug="Suxamethonium">Suxamethonium</span> / <span class="ov-drug" data-drug="Succinylcholin">Succinylcholin</span> (Blitzintubation, Faszikulationen → Dauerdepolarisation)<br>
          <strong>KI:</strong> Hyperkaliämie, Verbrennung, Immobilisation, ${abbrHtml('MH', 'Maligne Hyperthermie')}
        </td>
        <td>
          <strong>Nicht-depolarisierend:</strong> <span class="ov-drug" data-drug="Rocuronium">Rocuronium</span>, <span class="ov-drug" data-drug="Vecuronium">Vecuronium</span>, <span class="ov-drug" data-drug="Pancuronium">Pancuronium</span>, <span class="ov-drug" data-drug="Atracurium">Atracurium</span><br>
          <strong>Antagonisierung:</strong> <span class="ov-drug" data-drug="Neostigmin">Neostigmin</span> (ACh↑) bzw. <span class="ov-drug" data-drug="Sugammadex">Sugammadex</span> (für Rocuronium)
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-rowhead">
            <div class="ov-rec"><span class="pk-warn">N<sub>N</sub></span><span class="ov-badge is-sel">selektiv</span></div>
            <div class="ov-sub">Veg. Ganglien · Nebennierenmark · ZNS</div>
          </div>
        </th>
        <td>
          <span class="ov-drug" data-drug="Nikotin">Nikotin</span> (Ganglien- &amp; ZNS-Stimulation, Tabakentwöhnung), <span class="ov-drug" data-drug="Vareniclin">Vareniclin</span> (α<sub>4</sub>β<sub>2</sub>-Partialagonist)
        </td>
        <td class="ov-muted">Ganglienblocker (historisch, starke Orthostase)</td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'antibiotika-schema': {
    title: 'Kurzübersicht: Antibiotika nach Wirkmechanismus',
    caption: 'Zellwand-, Aminoglykosid- & Gyrasehemmer wirken bakterizid; 30S/50S-Hemmer (außer Aminoglykoside) meist bakteriostatisch. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Antibiotika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Zellwand (bakterizid · β-Lactame &amp; Glykopeptide)</div>
    <ul class="ov-list">
      <li><strong>Penicilline:</strong> <span class="ov-drug" data-drug="Penicillin">Penicillin</span> (Gram+), <span class="ov-drug" data-drug="Flucloxacillin">Flucloxacillin</span> (Staph.), <span class="ov-drug" data-drug="Amoxicillin">Amoxicillin</span>/<span class="ov-drug" data-drug="Ampicillin">Ampicillin</span>, <span class="ov-drug" data-drug="Piperacillin">Piperacillin</span> (Pseudomonas)</li>
      <li><strong>Cephalosporine:</strong> <span class="ov-drug" data-drug="Cefazolin">Cefazolin</span> (1.), <span class="ov-drug" data-drug="Cefuroxim">Cefuroxim</span> (2.), <span class="ov-drug" data-drug="Ceftriaxon">Ceftriaxon</span> (3a), <span class="ov-drug" data-drug="Ceftazidim">Ceftazidim</span> (3b, Pseudo.) – <em>Enterokokken-Lücke!</em></li>
      <li><strong>Carbapeneme:</strong> <span class="ov-drug" data-drug="Imipenem">Imipenem</span> (+ Cilastatin), <span class="ov-drug" data-drug="Meropenem">Meropenem</span> (Breitband, ESBL)</li>
      <li><strong>Glykopeptide:</strong> <span class="ov-drug" data-drug="Vancomycin">Vancomycin</span>, <span class="ov-drug" data-drug="Teicoplanin">Teicoplanin</span> (nur Gram+, ${abbrHtml('MRSA', 'Methicillin-resistenter Staphylococcus aureus')}, Red-Man-Syndrom)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Proteinsynthese – 30S &amp; 50S</div>
    <ul class="ov-list">
      <li><strong>Aminoglykoside (30S, bakterizid):</strong> <span class="ov-drug" data-drug="Gentamicin">Gentamicin</span>, <span class="ov-drug" data-drug="Amikacin">Amikacin</span>, <span class="ov-drug" data-drug="Streptomycin">Streptomycin</span> (oto-/nephrotoxisch)</li>
      <li><strong>Tetracycline (30S, statisch):</strong> <span class="ov-drug" data-drug="Doxycyclin">Doxycyclin</span>, <span class="ov-drug" data-drug="Tetracyclin">Tetracyclin</span> (Ca<sup>2+</sup>-Chelate, nicht &lt; 8 J./SS, Phototox.)</li>
      <li><strong>Makrolide (50S, statisch):</strong> <span class="ov-drug" data-drug="Erythromycin">Erythromycin</span>, <span class="ov-drug" data-drug="Clarithromycin">Clarithromycin</span>, <span class="ov-drug" data-drug="Azithromycin">Azithromycin</span> (Atypiker, CYP3A4↓, QT↑)</li>
      <li><strong>50S Spezial:</strong> <span class="ov-drug" data-drug="Clindamycin">Clindamycin</span> (Anaerobier/Knochen, C.-diff.-Risiko), <span class="ov-drug" data-drug="Linezolid">Linezolid</span> (${abbrHtml('MRSA', 'Methicillin-resistenter Staphylococcus aureus')}/VRE)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">DNA, RNA &amp; Folsäure</div>
    <ul class="ov-list">
      <li><strong>Fluorchinolone (Gyrase, bakterizid):</strong> <span class="ov-drug" data-drug="Ciprofloxacin">Ciprofloxacin</span> (Pseudomonas), <span class="ov-drug" data-drug="Levofloxacin">Levofloxacin</span>, <span class="ov-drug" data-drug="Moxifloxacin">Moxifloxacin</span> (Sehnenruptur, QT↑)</li>
      <li><strong>DNA-Strangbruch:</strong> <span class="ov-drug" data-drug="Metronidazol">Metronidazol</span> (Anaerobier, Protozoen, Disulfiram-Effekt)</li>
      <li><strong>RNA-Polymerase:</strong> <span class="ov-drug" data-drug="Rifampicin">Rifampicin</span> (starker CYP-Induktor, rot-oranger Urin)</li>
      <li><strong>Folsäure:</strong> <span class="ov-drug" data-drug="Trimethoprim">Trimethoprim</span> + <span class="ov-drug" data-drug="Sulfamethoxazol">Sulfamethoxazol</span> (<span class="ov-drug" data-drug="Cotrimoxazol">Cotrimoxazol</span>, Pneumocystis)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Tuberkulose &amp; HWI-Merksätze</div>
    <ul class="ov-list">
      <li><strong>Tbc („RIPE“):</strong> <span class="ov-drug" data-drug="Rifampicin">Rifampicin</span>, <span class="ov-drug" data-drug="Isoniazid">Isoniazid</span> (+ Vit. B<sub>6</sub> gg. PNP), <span class="ov-drug" data-drug="Pyrazinamid">Pyrazinamid</span> (Harnsäure↑), <span class="ov-drug" data-drug="Ethambutol">Ethambutol</span> (Optikusneuritis)</li>
      <li><strong>HWI unkompl.:</strong> <span class="ov-drug" data-drug="Fosfomycin">Fosfomycin</span>, <span class="ov-drug" data-drug="Nitrofurantoin">Nitrofurantoin</span>, <span class="ov-drug" data-drug="Trimethoprim">Trimethoprim</span></li>
      <li><strong>Beta-Lactamase-Hemmer:</strong> Clavulansäure, Sulbactam, Tazobactam</li>
      <li><strong>Pseudomonas-wirksam:</strong> <span class="ov-drug" data-drug="Piperacillin">Piperacillin</span>, <span class="ov-drug" data-drug="Ceftazidim">Ceftazidim</span>, <span class="ov-drug" data-drug="Meropenem">Meropenem</span>, <span class="ov-drug" data-drug="Ciprofloxacin">Ciprofloxacin</span>, <span class="ov-drug" data-drug="Gentamicin">Gentamicin</span></li>
    </ul>
  </div>
</div>`,
  },

  'antiarrhythmika-schema': {
    title: 'Kurzübersicht: Antiarrhythmika (Vaughan-Williams)',
    caption: 'Fast alle Antiarrhythmika wirken selbst proarrhythmogen (v. a. Klasse Ic bei struktureller Herzerkrankung & Klasse Ia/III via QT-Verlängerung). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Antiarrhythmika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Klasse I – Na<sup>+</sup>-Kanalblocker</div>
    <ul class="ov-list">
      <li><strong>Ia (APD↑, QT↑):</strong> <span class="ov-drug" data-drug="Chinidin">Chinidin</span>, <span class="ov-drug" data-drug="Ajmalin">Ajmalin</span>, <span class="ov-drug" data-drug="Procainamid">Procainamid</span> (Lupus-like)</li>
      <li><strong>Ib (APD↓, ischäm. Ventrikel):</strong> <span class="ov-drug" data-drug="Lidocain">Lidocain</span> (nur i.v., ZNS-UAW), <span class="ov-drug" data-drug="Mexiletin">Mexiletin</span></li>
      <li><strong>Ic (starke Leitung↓):</strong> <span class="ov-drug" data-drug="Flecainid">Flecainid</span>, <span class="ov-drug" data-drug="Propafenon">Propafenon</span> (Rhythmuskontrolle ${abbrHtml('VHF', 'Vorhofflimmern')})</li>
      <li><strong>Wichtig Ic:</strong> kontraindiziert bei ${abbrHtml('KHK', 'Koronare Herzkrankheit')}/strukt. Herzerkrankung (CAST-Studie)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Klasse II &amp; IV – AV-Knoten-Bremse</div>
    <ul class="ov-list">
      <li><strong>Kl. II (β-Blocker):</strong> <span class="ov-drug" data-drug="Metoprolol">Metoprolol</span>, <span class="ov-drug" data-drug="Bisoprolol">Bisoprolol</span>, <span class="ov-drug" data-drug="Esmolol">Esmolol</span>, <span class="ov-drug" data-drug="Propranolol">Propranolol</span></li>
      <li><strong>Kl. IV (Ca<sup>2+</sup>-Blocker):</strong> <span class="ov-drug" data-drug="Verapamil">Verapamil</span>, <span class="ov-drug" data-drug="Diltiazem">Diltiazem</span> (SVT, Frequenzkontrolle ${abbrHtml('VHF', 'Vorhofflimmern')})</li>
      <li><strong>Interaktion:</strong> Verapamil/Diltiazem <strong>nie</strong> mit β-Blocker i.v. → AV-Block / Asystolie!</li>
      <li><strong>Verapamil-UAW:</strong> Obstipation, Knöchelödeme, negativ inotrop</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Klasse III – K<sup>+</sup>-Kanalblocker (APD↑, QT↑)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Amiodaron">Amiodaron</span>: Breitband, auch bei ${abbrHtml('HI', 'Herzinsuffizienz')}/${abbrHtml('KHK', 'Koronare Herzkrankheit')}, sehr lange HWZ (~50 d), kaum Torsades</li>
      <li><strong>Amiodaron-UAW:</strong> Schilddrüse (Jod!), Lungenfibrose, Kornea-Einlagerungen, Photosensibilität</li>
      <li><span class="ov-drug" data-drug="Dronedaron">Dronedaron</span>: jodfrei, aber KI bei schwerer/instabiler ${abbrHtml('HI', 'Herzinsuffizienz')}</li>
      <li><span class="ov-drug" data-drug="Sotalol">Sotalol</span>: β-Blocker + Kl. III, renal eliminiert, hohes Torsades-Risiko</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Sonderformen (außerhalb I–IV)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Adenosin">Adenosin</span>: A<sub>1</sub>-Agonist → kurzzeitiger AV-Block (HWZ &lt; 10 s), 1. Wahl bei AVNRT (Antagonist: <span class="ov-drug" data-drug="Theophyllin">Theophyllin</span>)</li>
      <li><span class="ov-drug" data-drug="Ivabradin">Ivabradin</span>: I<sub>f</sub>-Kanal-Blocker am Sinusknoten (reine HF-Senkung, Phosphene)</li>
      <li><span class="ov-drug" data-drug="Digoxin">Digoxin</span> (renal) / <span class="ov-drug" data-drug="Digitoxin">Digitoxin</span> (hepat.): Na<sup>+</sup>/K<sup>+</sup>-ATPase↓, vagoton → AV-Bremse bei ${abbrHtml('VHF', 'Vorhofflimmern')}</li>
      <li><strong>Digitalis-Intox.:</strong> Hypokaliämie verstärkt Toxizität! (Gelb-Grün-Sehen, Extrasystolen)</li>
    </ul>
  </div>
</div>`,
  },

  'asthma-copd-schema': {
    title: 'Kurzübersicht: Asthma & COPD',
    caption: 'Asthma = entzündliche Basis (ICS immer dabei, LABA nie als Monotherapie!). COPD = Bronchodilatation (LABA/LAMA) im Vordergrund. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Asthma- und COPD-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">β<sub>2</sub>-Sympathomimetika (Bronchodilatation)</div>
    <ul class="ov-list">
      <li><strong>SABA (Bedarf):</strong> <span class="ov-drug" data-drug="Salbutamol">Salbutamol</span>, <span class="ov-drug" data-drug="Fenoterol">Fenoterol</span>, <span class="ov-drug" data-drug="Terbutalin">Terbutalin</span></li>
      <li><strong>LABA (Dauer):</strong> <span class="ov-drug" data-drug="Formoterol">Formoterol</span> (rascher Wirkeintritt → MART), <span class="ov-drug" data-drug="Salmeterol">Salmeterol</span>, <span class="ov-drug" data-drug="Indacaterol">Indacaterol</span></li>
      <li><strong>Merksatz Asthma:</strong> LABA <strong>nie</strong> ohne ICS (erhöhte Mortalität!)</li>
      <li><strong>UAW:</strong> Muskeltremor, Tachykardie, Hypokaliämie, Tachyphylaxie</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Anticholinergika (M<sub>3</sub>-Antagonisten)</div>
    <ul class="ov-list">
      <li><strong>SAMA (kurz):</strong> <span class="ov-drug" data-drug="Ipratropium">Ipratropium</span> (Akuttherapie, Kombi mit SABA)</li>
      <li><strong>LAMA (lang):</strong> <span class="ov-drug" data-drug="Tiotropium">Tiotropium</span>, <span class="ov-drug" data-drug="Aclidinium">Aclidinium</span>, <span class="ov-drug" data-drug="Glycopyrronium">Glycopyrronium</span></li>
      <li><strong>Stellenwert:</strong> Basistherapie bei ${abbrHtml('COPD', 'Chronisch obstruktive Lungenerkrankung')}, Add-on bei schwerem Asthma</li>
      <li><strong>UAW:</strong> Mundtrockenheit, Harnverhalt, Engwinkelglaukom (nicht ins Auge!)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Antientzündlich (ICS, LTRA, Biologika)</div>
    <ul class="ov-list">
      <li><strong>ICS (Asthma-Basis):</strong> <span class="ov-drug" data-drug="Budesonid">Budesonid</span>, <span class="ov-drug" data-drug="Fluticason">Fluticason</span>, <span class="ov-drug" data-drug="Beclometason">Beclometason</span></li>
      <li><strong>ICS-UAW:</strong> Mundsoor &amp; Heiserkeit → nach Inhalation Mund ausspülen!</li>
      <li><strong>LTRA (CysLT<sub>1</sub>-Blocker):</strong> <span class="ov-drug" data-drug="Montelukast">Montelukast</span> (p.o., Analgetika-Asthma, Kinder)</li>
      <li><strong>Biologika (Stufe 5):</strong> <span class="ov-drug" data-drug="Omalizumab">Omalizumab</span> (Anti-IgE), <span class="ov-drug" data-drug="Mepolizumab">Mepolizumab</span> (Anti-IL-5)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Reserve &amp; Notfall</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Theophyllin">Theophyllin</span>: PDE-Hemmer + Adenosin-Antagonist, enge therap. Breite (CYP1A2, Rauchen induziert!)</li>
      <li><strong>Theophyllin-UAW:</strong> Tachykardie/Arrhythmien, Unruhe, Krampfanfälle, Übelkeit</li>
      <li><span class="ov-drug" data-drug="Roflumilast">Roflumilast</span>: PDE-4-Hemmer (schwere ${abbrHtml('COPD', 'Chronisch obstruktive Lungenerkrankung')} mit chron. Bronchitis)</li>
      <li><strong>Akuter Anfall:</strong> SABA + system. Glukokortikoid (<span class="ov-drug" data-drug="Prednisolon">Prednisolon</span>/<span class="ov-drug" data-drug="Prednison">Prednison</span>) + O<sub>2</sub></li>
    </ul>
  </div>
</div>`,
  },

  'antidiabetika-schema': {
    title: 'Kurzübersicht: Antidiabetika zum Einsortieren',
    caption: 'Hypoglykämie-Gefahr besteht vor allem bei Insulin, Sulfonylharnstoffen und Gliniden – nicht bei Metformin, SGLT-2-, DPP-4-Hemmern oder GLP-1-RA. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Antidiabetika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Basis &amp; Insulinsensitizer</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Metformin">Metformin</span> (Biguanid, 1. Wahl Typ 2): hepat. Gluconeogenese↓, Gewicht neutral/↓, keine Hypoglykämie</li>
      <li><strong>Metformin-UAW:</strong> GI-Beschwerden, Vit.-B<sub>12</sub>-Mangel, <strong>Laktatazidose</strong> (KI: GFR &lt; 30, Hypoxie, vor KM/OP pausieren)</li>
      <li><span class="ov-drug" data-drug="Pioglitazon">Pioglitazon</span> (Glitazon, PPARγ): Insulinsensitivität↑</li>
      <li><strong>Pioglitazon-UAW:</strong> Ödeme, Gewicht↑, Frakturen · <strong>KI:</strong> ${abbrHtml('HI', 'Herzinsuffizienz')}</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Kardio-/Nephroprotektiv (ohne Hypoglykämie)</div>
    <ul class="ov-list">
      <li><strong>SGLT-2-Hemmer:</strong> <span class="ov-drug" data-drug="Empagliflozin">Empagliflozin</span>, <span class="ov-drug" data-drug="Dapagliflozin">Dapagliflozin</span> (Glucosurie, ${abbrHtml('HI', 'Herzinsuffizienz')}- &amp; Nierenschutz)</li>
      <li><strong>SGLT-2-UAW:</strong> Genitalmykosen/HWI, euglykämische Ketoazidose</li>
      <li><strong>GLP-1-RA:</strong> <span class="ov-drug" data-drug="Semaglutid">Semaglutid</span>, <span class="ov-drug" data-drug="Liraglutid">Liraglutid</span>, <span class="ov-drug" data-drug="Exenatid">Exenatid</span> (Insulin↑ glukoseabh., Gewicht↓↓, Übelkeit)</li>
      <li><strong>DPP-4-Hemmer:</strong> <span class="ov-drug" data-drug="Sitagliptin">Sitagliptin</span>, <span class="ov-drug" data-drug="Vildagliptin">Vildagliptin</span>, <span class="ov-drug" data-drug="Saxagliptin">Saxagliptin</span> (gewichtsneutral)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Insulinotrop &amp; Resorption</div>
    <ul class="ov-list">
      <li><strong>Sulfonylharnstoffe:</strong> <span class="ov-drug" data-drug="Glibenclamid">Glibenclamid</span>, <span class="ov-drug" data-drug="Glimepirid">Glimepirid</span> (K<sub>ATP</sub>-Kanal-Blocker → <strong>Hypoglykämie!</strong> Gewicht↑)</li>
      <li><strong>Glinide:</strong> <span class="ov-drug" data-drug="Repaglinid">Repaglinid</span> (kurzwirksam prandial, K<sub>ATP</sub>-Kanal)</li>
      <li><strong>α-Glucosidase-Hemmer:</strong> <span class="ov-drug" data-drug="Acarbose">Acarbose</span> (Disaccharid-Spaltung↓ → Meteorismus/Diarrhö)</li>
      <li><strong>Merksatz Acarbose:</strong> Bei Hypoglykämie nur reine <strong>Glukose</strong> geben (kein Haushaltszucker)!</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger"><span class="ov-drug" data-drug="Insulin">Insulin</span> – Wirkprofile</div>
    <ul class="ov-list">
      <li><strong>Sehr schnell (Analoga):</strong> <span class="ov-drug" data-drug="Lispro">Lispro</span>, <span class="ov-drug" data-drug="Aspart">Aspart</span>, <span class="ov-drug" data-drug="Glulisin">Glulisin</span> (kein Spritz-Ess-Abstand)</li>
      <li><strong>Normalinsulin:</strong> regulär, auch i.v. bei Ketoazidose &amp; Hyperkaliämie (+ Glukose)</li>
      <li><strong>Intermediär:</strong> NPH-Insulin (verzögert mit Protamin, trüb → schwenken!)</li>
      <li><strong>Lang (Basal):</strong> <span class="ov-drug" data-drug="Glargin">Glargin</span>, <span class="ov-drug" data-drug="Detemir">Detemir</span>, <span class="ov-drug" data-drug="Degludec">Degludec</span> (flaches Profil)</li>
    </ul>
  </div>
</div>`,
  },

  'analgetika-schema': {
    title: 'Kurzübersicht: Analgetika (NSAR, Nicht-Opioide & Opioide)',
    caption: 'Saure NSAR reichern sich im entzündeten Gewebe an (antiphlogistisch); Paracetamol/Metamizol sind nicht-sauer. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Analgetika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Saure Antipyretika (NSAR &amp; Coxibe)</div>
    <ul class="ov-list">
      <li><strong>COX-1 + COX-2:</strong> <span class="ov-drug" data-drug="Ibuprofen">Ibuprofen</span>, <span class="ov-drug" data-drug="Diclofenac">Diclofenac</span>, <span class="ov-drug" data-drug="Naproxen">Naproxen</span>, <span class="ov-drug" data-drug="Indometacin">Indometacin</span></li>
      <li><span class="ov-drug" data-drug="Acetylsalicylsäure">Acetylsalicylsäure</span> (ASS): irrevers. COX-1-Acetylierung (TAH, KI Kinder → Reye-Syndrom)</li>
      <li><strong>COX-2-selektiv:</strong> <span class="ov-drug" data-drug="Celecoxib">Celecoxib</span>, <span class="ov-drug" data-drug="Etoricoxib">Etoricoxib</span> (weniger GI-Ulkus, kardiovask. Risiko↑)</li>
      <li><strong>NSAR-UAW:</strong> GI-Ulkus/Blutung, Nierenfunktion↓ (PGE<sub>2</sub>↓), Analgetika-Asthma</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Nicht-saure Nicht-Opioide</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Paracetamol">Paracetamol</span>: analgetisch + antipyretisch, <strong>kaum</strong> antiphlogistisch (1. Wahl SS/Kinder)</li>
      <li><strong>Paracetamol-Intox.:</strong> tox. Metabolit NAPQI → Lebernekrose · Antidot: <span class="ov-drug" data-drug="Acetylcystein">N-Acetylcystein</span></li>
      <li><span class="ov-drug" data-drug="Metamizol">Metamizol</span>: stark analgetisch, antipyretisch &amp; spasmolytisch (Koliken)</li>
      <li><strong>Metamizol-UAW:</strong> <strong>Agranulozytose</strong> (Fieber/Angina → BB!), RR-Abfall bei schneller i.v.-Gabe</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Opioide (WHO-Stufe II &amp; III)</div>
    <ul class="ov-list">
      <li><strong>Schwach (II):</strong> <span class="ov-drug" data-drug="Tramadol">Tramadol</span> (+ 5-HT/NA↓), <span class="ov-drug" data-drug="Tilidin">Tilidin</span> (+ Naloxon p.o.), <span class="ov-drug" data-drug="Codein">Codein</span> (CYP2D6 → Morphin)</li>
      <li><strong>Stark (III):</strong> <span class="ov-drug" data-drug="Morphin">Morphin</span> (Standard, M6G renal!), <span class="ov-drug" data-drug="Hydromorphon">Hydromorphon</span>, <span class="ov-drug" data-drug="Oxycodon">Oxycodon</span></li>
      <li><strong>Lipophil / Partial:</strong> <span class="ov-drug" data-drug="Fentanyl">Fentanyl</span> (Pflaster/Narkose), <span class="ov-drug" data-drug="Buprenorphin">Buprenorphin</span> (Partialagonist, Ceiling)</li>
      <li><strong>Substitution:</strong> <span class="ov-drug" data-drug="Methadon">Methadon</span> / <span class="ov-drug" data-drug="Levomethadon">Levomethadon</span> (QT↑), <span class="ov-drug" data-drug="Pethidin">Pethidin</span> (Krampfanfälle)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Opioid-UAW &amp; Antidot</div>
    <ul class="ov-list">
      <li><strong>Zentral:</strong> Atemdepression (μ-Rez., lebensbedrohlich!), Sedierung, Miosis, Übelkeit (CTZ)</li>
      <li><strong>Peripher:</strong> <strong>Obstipation</strong> &amp; Miosis (<strong>keine Toleranz!</strong> → immer Laxans dazu)</li>
      <li><strong>Antidot:</strong> <span class="ov-drug" data-drug="Naloxon">Naloxon</span> (kompetitiver μ-Antagonist, i.v./nasal)</li>
      <li><strong>Wichtig Naloxon:</strong> kürzere HWZ als Morphin/Methadon → <em>Re-Morphinisierung</em> überwachen!</li>
    </ul>
  </div>
</div>`,
  },

  'vasodilatatoren-schema': {
    title: 'Kurzübersicht: Calciumkanalblocker & Vasodilatatoren',
    caption: 'Dihydropyridine wirken primär an arteriellen Gefäßen (Reflextachykardie!), Verapamil/Diltiazem zusätzlich am Herzen (AV-Knoten-Bremse). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Calciumkanalblocker- und Vasodilatatoren-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Ca<sup>2+</sup>-Kanalblocker – Dihydropyridine (Gefäß-Typ)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Amlodipin">Amlodipin</span>, <span class="ov-drug" data-drug="Felodipin">Felodipin</span>, <span class="ov-drug" data-drug="Lercanidipin">Lercanidipin</span> (langwirksam, 1. Wahl Hypertonie)</li>
      <li><span class="ov-drug" data-drug="Nifedipin">Nifedipin</span> (kurzwirksam → starke <strong>Reflextachykardie</strong>; KI akuter ${abbrHtml('MI', 'Myokardinfarkt')}/instab. ${abbrHtml('AP', 'Angina pectoris')})</li>
      <li><strong>Wirkung:</strong> L-Typ-Ca<sup>2+</sup>-Kanäle an Arteriolen↓ → Nachlast↓, kaum Herzwirkung</li>
      <li><strong>UAW:</strong> Knöchelödeme (arterioläre Dilatation), Flush, Kopfschmerz, Gingivahyperplasie</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Ca<sup>2+</sup>-Kanalblocker – Herz-Typ (Non-DHP)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Verapamil">Verapamil</span> (Phenylalkylamin, kardioselektiv) &amp; <span class="ov-drug" data-drug="Diltiazem">Diltiazem</span> (Benzothiazepin, intermediär)</li>
      <li><strong>Wirkung:</strong> AV-Leitung↓, negativ inotrop/chronotrop/dromotrop + Vasodilatation</li>
      <li><strong>Indikation:</strong> SVT, Frequenzkontrolle ${abbrHtml('VHF', 'Vorhofflimmern')}, stabile ${abbrHtml('KHK', 'Koronare Herzkrankheit')}, Hypertonie</li>
      <li><strong>Wichtig:</strong> <strong>nie</strong> i.v. mit β-Blocker (AV-Block/Asystolie!); KI systol. ${abbrHtml('HI', 'Herzinsuffizienz')}; UAW: <strong>Obstipation</strong></li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">NO-Donatoren (Nitrate, Molsidomin &amp; Nitroprussid)</div>
    <ul class="ov-list">
      <li><strong>Nitrate:</strong> <span class="ov-drug" data-drug="Nitroglycerin">Nitroglycerin</span> (akuter ${abbrHtml('AP', 'Angina pectoris')}-Anfall), <span class="ov-drug" data-drug="Isosorbiddinitrat">ISDN</span>, <span class="ov-drug" data-drug="Isosorbidmononitrat">ISMN</span> → venöse Vorlast↓ (<strong>Nitrattoleranz</strong> → nitratfreies Intervall!)</li>
      <li><span class="ov-drug" data-drug="Molsidomin">Molsidomin</span>: Prodrug → direkte ${abbrHtml('NO', 'Stickstoffmonoxid')}-Freisetzung (ohne SH-Gruppen → <strong>keine</strong> Toleranz)</li>
      <li><span class="ov-drug" data-drug="Nitroprussid">Nitroprussid</span>: i.v. hypertensiver Notfall (arteriell + venös); Risiko: <strong>Cyanid-Toxizität</strong></li>
      <li><strong>KI Nitrate/Molsidomin:</strong> <span class="ov-drug" data-drug="Sildenafil">Sildenafil</span>/PDE-5-Hemmer → lebensbedrohlicher RR-Abfall!</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">K<sup>+</sup>-Kanal-Öffner &amp; weitere Vasodilatatoren</div>
    <ul class="ov-list">
      <li><strong>K<sub>ATP</sub>-Öffner:</strong> <span class="ov-drug" data-drug="Minoxidil">Minoxidil</span> (Reserve-Hypertonie, <strong>Hypertrichose</strong>) &amp; <span class="ov-drug" data-drug="Diazoxid">Diazoxid</span> (Insulinom, <strong>Hyperglykämie</strong>)</li>
      <li><strong>Typische Gegenregulation:</strong> Arteriolen-Dilatation → Reflextachykardie + Na<sup>+</sup>/H<sub>2</sub>O-Retention (Kombi mit β-Blocker + Diuretikum)</li>
      <li><span class="ov-drug" data-drug="Hydralazin">Hydralazin</span> / <span class="ov-drug" data-drug="Dihydralazin">Dihydralazin</span>: Schwangerschaftshypertonie, UAW: <strong>Lupus-like-Syndrom</strong></li>
      <li><strong>Pulmonale Hypertonie (${abbrHtml('PAH', 'Pulmonal-arterielle Hypertonie')}):</strong> <span class="ov-drug" data-drug="Sildenafil">Sildenafil</span> (PDE-5↓), <span class="ov-drug" data-drug="Bosentan">Bosentan</span> (ET-Antagonist)</li>
    </ul>
  </div>
</div>`,
  },

  'zytostatika-schema': {
    title: 'Kurzübersicht: Zytostatika & typische Organtoxizitäten',
    caption: 'Fast alle Zytostatika verursachen Myelosuppression, Mukositis, Alopezie & Übelkeit – Ausnahmen (kaum Myelosuppression: Vincristin, Bleomycin) und Organtoxizitäten sind Klausurklassiker. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Zytostatika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Alkylanzien &amp; Platin (DNA-Quervernetzung)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Cyclophosphamid">Cyclophosphamid</span>, <span class="ov-drug" data-drug="Ifosfamid">Ifosfamid</span>: Metabolit Acrolein → <strong>hämorrhag. Zystitis</strong> → Prophylaxe: <span class="ov-drug" data-drug="Mesna">Mesna</span>!</li>
      <li><span class="ov-drug" data-drug="Busulfan">Busulfan</span>: <strong>Lungenfibrose</strong> (Busulfan-Lunge), Myeloablation</li>
      <li><span class="ov-drug" data-drug="Cisplatin">Cisplatin</span>: <strong>stark emetogen</strong>, nephro-, oto- &amp; neurotoxisch (Hydratation + Antiemese!)</li>
      <li><span class="ov-drug" data-drug="Carboplatin">Carboplatin</span> (v. a. myelotoxisch), <span class="ov-drug" data-drug="Oxaliplatin">Oxaliplatin</span> (Kälte-Polyneuropathie)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Antimetabolite (S-Phase-spezifisch)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Methotrexat">Methotrexat</span>: DHFR↓ (Folsäure-Antag.) → Rescue mit <span class="ov-drug" data-drug="Folinsäure">Folinsäure</span> (Leucovorin), Mukositis/Leber/Niere</li>
      <li><span class="ov-drug" data-drug="Fluorouracil">5-Fluorouracil</span> (<span class="ov-drug" data-drug="5-FU">5-FU</span>): Thymidylatsynthase↓ (Hand-Fuß-Syndrom, Diarrhö, DPD-Mangel!)</li>
      <li><span class="ov-drug" data-drug="Mercaptopurin">6-Mercaptopurin</span>: Purin-Analog, Xanthinoxidase-Abbau → <strong>Interaktion mit <span class="ov-drug" data-drug="Allopurinol">Allopurinol</span>!</strong></li>
      <li><span class="ov-drug" data-drug="Cytarabin">Cytarabin</span> (AML, ZNS-Ataxie), <span class="ov-drug" data-drug="Gemcitabin">Gemcitabin</span> (Pankreas/Lunge)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Spindelgifte &amp; Topoisomerase-Hemmer</div>
    <ul class="ov-list">
      <li><strong>Vinca-Alkaloide (Polymerisation↓):</strong> <span class="ov-drug" data-drug="Vincristin">Vincristin</span> (<strong>periphere Neuropathie</strong>/Ileus, kaum Myelosuppr.!), <span class="ov-drug" data-drug="Vinblastin">Vinblastin</span> (myelotoxisch)</li>
      <li><strong>Taxane (Depolymerisation↓):</strong> <span class="ov-drug" data-drug="Paclitaxel">Paclitaxel</span>, <span class="ov-drug" data-drug="Docetaxel">Docetaxel</span> (Hypersensitivität, Neuropathie)</li>
      <li><strong>Topoisomerase II↓:</strong> <span class="ov-drug" data-drug="Etoposid">Etoposid</span> (Strangbrüche, Sekundär-AML)</li>
      <li><strong>Topoisomerase I↓:</strong> <span class="ov-drug" data-drug="Irinotecan">Irinotecan</span> (akutes cholinerges Syndrom → Atropin; späte Diarrhö → Loperamid)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Antibiotika, Enzyme &amp; Targeted Therapy</div>
    <ul class="ov-list">
      <li><strong>Anthrazykline:</strong> <span class="ov-drug" data-drug="Doxorubicin">Doxorubicin</span>, <span class="ov-drug" data-drug="Daunorubicin">Daunorubicin</span> → <strong>Kardiotoxizität</strong> (kumulativ, freie Radikale; roter Urin)</li>
      <li><span class="ov-drug" data-drug="Bleomycin">Bleomycin</span>: DNA-Strangbrüche → <strong>Lungenfibrose</strong> (kaum Myelosuppression!)</li>
      <li><span class="ov-drug" data-drug="Asparaginase">L-Asparaginase</span> (ALL): Pankreatitis, Thrombosen/Blutungen, Allergie</li>
      <li><strong>Zielgerichtet:</strong> <span class="ov-drug" data-drug="Imatinib">Imatinib</span> (BCR-ABL, CML), <span class="ov-drug" data-drug="Trastuzumab">Trastuzumab</span> (HER2, Kardiotox.), <span class="ov-drug" data-drug="Bortezomib">Bortezomib</span> (Proteasom)</li>
    </ul>
  </div>
</div>`,
  },

  'gi-trakt-schema': {
    title: 'Kurzübersicht: Magen-Darm-Pharmaka & Antiemetika',
    caption: 'PPI sind irreversibel wirksame Prodrugs im sauren Canaliculus; bei Chemotherapie-Emesis kombiniert man 5-HT₃-, NK₁-Antagonisten und Dexamethason. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Magen-Darm- und Antiemetika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Säurehemmung &amp; Ulkusprophylaxe</div>
    <ul class="ov-list">
      <li><strong>PPI (H<sup>+</sup>/K<sup>+</sup>-ATPase irrevers.↓):</strong> <span class="ov-drug" data-drug="Omeprazol">Omeprazol</span> (CYP2C19↓), <span class="ov-drug" data-drug="Pantoprazol">Pantoprazol</span>, <span class="ov-drug" data-drug="Esomeprazol">Esomeprazol</span> (UAW: B<sub>12</sub>/Mg<sup>2+</sup>↓, C. diff., Osteoporose)</li>
      <li><strong>H<sub>2</sub>-Blocker:</strong> <span class="ov-drug" data-drug="Famotidin">Famotidin</span>, <span class="ov-drug" data-drug="Ranitidin">Ranitidin</span>, <span class="ov-drug" data-drug="Cimetidin">Cimetidin</span> (starker CYP-Hemmer, Antiandrogen → Gynäkomastie)</li>
      <li><span class="ov-drug" data-drug="Sucralfat">Sucralfat</span>: Schutzfilm auf Ulkus im sauren Milieu (nicht mit PPI/Antazida kombinieren)</li>
      <li><span class="ov-drug" data-drug="Misoprostol">Misoprostol</span>: PGE<sub>1</sub>-Analogon (NSAR-Ulkus), <strong>KI Schwangerschaft</strong> (Wehen/Abort!)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Antiemetika (nach Rezeptor)</div>
    <ul class="ov-list">
      <li><strong>5-HT<sub>3</sub>-Antagonisten:</strong> <span class="ov-drug" data-drug="Ondansetron">Ondansetron</span> (Chemo/PONV, UAW: Kopfschmerz, Obstipation, QT↑)</li>
      <li><strong>NK<sub>1</sub>-Antagonist:</strong> <span class="ov-drug" data-drug="Aprepitant">Aprepitant</span> (verzögerte Chemo-Emesis, CYP3A4-Interaktion) + <span class="ov-drug" data-drug="Dexamethason">Dexamethason</span></li>
      <li><strong>D<sub>2</sub>-Antagonisten:</strong> <span class="ov-drug" data-drug="Metoclopramid">Metoclopramid</span> (ZNS-gängig → <strong>EPMS</strong>/Frühdyskinesie!), <span class="ov-drug" data-drug="Domperidon">Domperidon</span> (kaum ZNS, QT↑)</li>
      <li><strong>Kinetose/Vestibulär:</strong> <span class="ov-drug" data-drug="Dimenhydrinat">Dimenhydrinat</span>/<span class="ov-drug" data-drug="Diphenhydramin">Diphenhydramin</span> (H<sub>1</sub>, sedierend), <span class="ov-drug" data-drug="Scopolamin">Scopolamin</span> (M-Antag., Pflaster)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Laxanzien &amp; Prokinetika</div>
    <ul class="ov-list">
      <li><strong>Osmotisch (1. Wahl):</strong> <span class="ov-drug" data-drug="Macrogol">Macrogol</span> (PEG), <span class="ov-drug" data-drug="Lactulose">Lactulose</span> (auch hepat. Enzephalopathie → pH↓, NH<sub>4</sub><sup>+</sup>-Falle)</li>
      <li><strong>Stimulierend:</strong> <span class="ov-drug" data-drug="Bisacodyl">Bisacodyl</span>, <span class="ov-drug" data-drug="Natriumpicosulfat">Natriumpicosulfat</span> (Abusus → <strong>Hypokaliämie</strong> → Obstipation↑)</li>
      <li><strong>Prokinetika:</strong> <span class="ov-drug" data-drug="Metoclopramid">Metoclopramid</span> (D<sub>2</sub>↓/5-HT<sub>4</sub>↑), <span class="ov-drug" data-drug="Erythromycin">Erythromycin</span> (Motilin-Agonist)</li>
      <li><strong>Opioid-Obstipation:</strong> keine Toleranz → immer prophylaktisch Laxans (ggf. Methylnaltrexon)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Antidiarrhoika, Spasmolytika &amp; CED</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Loperamid">Loperamid</span>: peripherer μ-Opioid-Agonist (P-gp verhindert ZNS-Wirkung), <strong>KI:</strong> blutige/fieberhafte Diarrhö</li>
      <li><span class="ov-drug" data-drug="Butylscopolamin">Butylscopolamin</span>: quartäres Anticholinergikum (Bauchkrämpfe, kaum ZNS-gängig)</li>
      <li><strong>CED-Basis:</strong> <span class="ov-drug" data-drug="Mesalazin">Mesalazin</span> (5-ASA, Colitis ulcerosa), <span class="ov-drug" data-drug="Budesonid">Budesonid</span> (topisch, hoher First-Pass)</li>
      <li><strong>Merke Diarrhö:</strong> Wichtigste Maßnahme bleibt die orale Rehydratation (WHO-Glucose-Elektrolyt-Lösung)</li>
    </ul>
  </div>
</div>`,
  },

  'antimykotika-virostatika-schema': {
    title: 'Kurzübersicht: Antimykotika, Virostatika & Antiparasitika',
    caption: 'Pilzzellmembranen enthalten Ergosterol (Polyene/Azole), Viren nutzen eigene Polymerasen/Proteasen (Aciclovir/HIV-ART). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Antimykotika-, Virostatika- und Antiparasitika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Antimykotika (Ergosterol, Zellwand &amp; DNA)</div>
    <ul class="ov-list">
      <li><strong>Polyene (Poren in Ergosterol):</strong> <span class="ov-drug" data-drug="Amphotericin B">Amphotericin B</span> (system. Reserve, <strong>nephrotoxisch</strong>, Hypokaliämie), <span class="ov-drug" data-drug="Nystatin">Nystatin</span> (nur topisch/oral)</li>
      <li><strong>Azole (Ergosterolsynthese↓):</strong> <span class="ov-drug" data-drug="Fluconazol">Fluconazol</span> (Candida/ZNS), <span class="ov-drug" data-drug="Itraconazol">Itraconazol</span>, <span class="ov-drug" data-drug="Voriconazol">Voriconazol</span> (Aspergillus), <span class="ov-drug" data-drug="Ketoconazol">Ketoconazol</span> (starke CYP-Hemmer!)</li>
      <li><strong>Echinocandine (β-1,3-Glucan↓):</strong> <span class="ov-drug" data-drug="Caspofungin">Caspofungin</span> (Candida/Aspergillus, i.v.)</li>
      <li><strong>Spezial:</strong> <span class="ov-drug" data-drug="Flucytosin">Flucytosin</span> (+ AmB bei Kryptokokken), <span class="ov-drug" data-drug="Terbinafin">Terbinafin</span> (Squalenepoxidase), <span class="ov-drug" data-drug="Griseofulvin">Griseofulvin</span> (Mitose, Dermatophyten)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Herpes- &amp; Influenza-Virostatika</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Aciclovir">Aciclovir</span> (HSV/VZV): Aktivierung durch virale <strong>Thymidinkinase</strong> → DNA-Polymerase↓ (Kristall-Nephropathie → hydrieren!)</li>
      <li><span class="ov-drug" data-drug="Ganciclovir">Ganciclovir</span> (CMV): starke <strong>Myelosuppression</strong> (Neutropenie)</li>
      <li><span class="ov-drug" data-drug="Foscarnet">Foscarnet</span>: direkter Polymerase-Hemmer (auch bei Kinase-Resistenz!), <strong>nephrotoxisch</strong> &amp; Hypokalzämie</li>
      <li><strong>Influenza:</strong> <span class="ov-drug" data-drug="Oseltamivir">Oseltamivir</span> (Neuraminidase↓, &lt; 48 h); <span class="ov-drug" data-drug="Amantadin">Amantadin</span> (M2-Kanal, hohe Resistenz)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Antiretrovirale HIV-Therapie (ART)</div>
    <ul class="ov-list">
      <li><strong>NRTI (Kettenabbruch):</strong> <span class="ov-drug" data-drug="Zidovudin">Zidovudin</span> (Anämie/Myelosuppr.), <span class="ov-drug" data-drug="Lamivudin">Lamivudin</span>, <span class="ov-drug" data-drug="Tenofovir">Tenofovir</span> (Niere/Knochen), <span class="ov-drug" data-drug="Didanosin">Didanosin</span> (Pankreatitis/PNP)</li>
      <li><strong>NNRTI (alloster. RT↓):</strong> <span class="ov-drug" data-drug="Efavirenz">Efavirenz</span> (ZNS-UAW/Albträume, CYP-Induktor)</li>
      <li><strong>Proteasehemmer (PI):</strong> <span class="ov-drug" data-drug="Ritonavir">Ritonavir</span> (starker <strong>CYP3A4-Booster</strong>!, Lipodystrophie)</li>
      <li><strong>Integrasehemmer (INSTI, 1. Wahl):</strong> <span class="ov-drug" data-drug="Dolutegravir">Dolutegravir</span>, <span class="ov-drug" data-drug="Raltegravir">Raltegravir</span></li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Anthelminthika &amp; Antimalariamittel</div>
    <ul class="ov-list">
      <li><strong>Saug-/Bandwürmer:</strong> <span class="ov-drug" data-drug="Praziquantel">Praziquantel</span> (Ca<sup>2+</sup>-Einstrom → Paralyse, Bilharziose/Zestoden), <span class="ov-drug" data-drug="Niclosamid">Niclosamid</span> (Bandwürmer)</li>
      <li><strong>Nematoden (Rundwürmer):</strong> <span class="ov-drug" data-drug="Albendazol">Albendazol</span>/<span class="ov-drug" data-drug="Mebendazol">Mebendazol</span> (Mikrotubuli↓, Echinokokkose), <span class="ov-drug" data-drug="Pyrantel">Pyrantel</span> (depolaris. Block)</li>
      <li><span class="ov-drug" data-drug="Ivermectin">Ivermectin</span>: Cl<sup>−</sup>-Kanal-Öffner (Onchozerkose, Strongyloides, Skabies)</li>
      <li><strong>Malaria:</strong> <span class="ov-drug" data-drug="Chloroquin">Chloroquin</span> (Häm-Polymerisation↓, Retinopathie; P.-falciparum-Resistenz → Artemisinin-Kombi)</li>
    </ul>
  </div>
</div>`,
  },

  'antidote-schema': {
    title: 'Kurzübersicht: Vergiftungen & spezifische Antidote',
    caption: 'Gift → Antidot-Zuordnungen sind klassische Prüfungsfragen. Bei Aktivkohle stets Ausnahmen merken (unwirksam bei Alkoholen, Metallen/Eisen, Lithium, Säuren/Laugen). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Antidote- und Vergiftungen-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Analgetika, Sedativa &amp; ZNS</div>
    <ul class="ov-list">
      <li><strong>Paracetamol:</strong> <span class="ov-drug" data-drug="Acetylcystein">N-Acetylcystein</span> (Glutathion-Ersatz gg. NAPQI-Lebernekrose, ideal &lt; 8 h)</li>
      <li><strong>Opioide:</strong> <span class="ov-drug" data-drug="Naloxon">Naloxon</span> (μ-Antagonist; kurze HWZ → <em>Re-Morphinisierung</em> beachten!)</li>
      <li><strong>Benzodiazepine:</strong> <span class="ov-drug" data-drug="Flumazenil">Flumazenil</span> (GABA<sub>A</sub>-Antag.; Krampfgefahr bei Mischintox./TZA!)</li>
      <li><strong>Trizyklika (<span class="ov-drug" data-drug="Amitriptylin">Amitriptylin</span>):</strong> Na-Hydrogencarbonat bei QRS↑, <strong>kein</strong> Physostigmin!</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Vegetativum &amp; Herz-Kreislauf</div>
    <ul class="ov-list">
      <li><strong>Organophosphate (E605):</strong> <span class="ov-drug" data-drug="Atropin">Atropin</span> (M-Block) + <span class="ov-drug" data-drug="Obidoxim">Obidoxim</span>/<span class="ov-drug" data-drug="Pralidoxim">Pralidoxim</span> (AChE-Reaktivierung)</li>
      <li><strong>Anticholinerges Syndrom:</strong> <span class="ov-drug" data-drug="Physostigmin">Physostigmin</span> (ZNS-gängiger AChE-Hemmer)</li>
      <li><strong>Digitalis (<span class="ov-drug" data-drug="Digoxin">Digoxin</span>):</strong> Digoxin-Fab-Antikörper (<strong>nie</strong> Ca<sup>2+</sup> i.v.!; Digitoxin nicht renal forcierbar)</li>
      <li><strong>β-Blocker:</strong> <span class="ov-drug" data-drug="Glucagon">Glucagon</span> (cAMP↑) · <strong>Heparin:</strong> <span class="ov-drug" data-drug="Protamin">Protamin</span> · <strong>VKA:</strong> <span class="ov-drug" data-drug="Vitamin K">Vitamin K</span></li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Alkohole, Cyanid, Met-Hb &amp; Narkose</div>
    <ul class="ov-list">
      <li><strong>Methanol / Ethylenglykol:</strong> <span class="ov-drug" data-drug="Fomepizol">Fomepizol</span> (1. Wahl) oder <span class="ov-drug" data-drug="Ethanol">Ethanol</span> (ADH-Hemmung → keine tox. Säuren)</li>
      <li><strong>Cyanid (Blausäure):</strong> <span class="ov-drug" data-drug="Hydroxocobalamin">Hydroxocobalamin</span> (1. Wahl) oder <span class="ov-drug" data-drug="4-DMAP">4-DMAP</span> + <span class="ov-drug" data-drug="Natriumthiosulfat">Natriumthiosulfat</span></li>
      <li><strong>Methämoglobinämie:</strong> <span class="ov-drug" data-drug="Methylenblau">Methylenblau</span> / Toluidinblau (Fe<sup>3+</sup>→Fe<sup>2+</sup>; KI: G6PD-Mangel!)</li>
      <li><strong>Maligne Hyperthermie:</strong> <span class="ov-drug" data-drug="Dantrolen">Dantrolen</span> (RyR1-Ca<sup>2+</sup>-Freisetzung↓)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Schwermetalle &amp; Dekontamination</div>
    <ul class="ov-list">
      <li><strong>Eisen:</strong> <span class="ov-drug" data-drug="Deferoxamin">Deferoxamin</span> (Fe<sup>3+</sup>-Chelator) · <strong>Blei:</strong> <span class="ov-drug" data-drug="EDTA">Ca-Na<sub>2</sub>-EDTA</span> / <span class="ov-drug" data-drug="DMSA">DMSA</span></li>
      <li><strong>Quecksilber / Arsen:</strong> <span class="ov-drug" data-drug="DMPS">DMPS</span>, <span class="ov-drug" data-drug="Dimercaprol">Dimercaprol</span> (BAL) · <strong>Kupfer (M. Wilson):</strong> <span class="ov-drug" data-drug="Penicillamin">Penicillamin</span></li>
      <li><strong>Primär-Dekontamination:</strong> <span class="ov-drug" data-drug="Aktivkohle">Aktivkohle</span> (&lt; 1 h, unwirksam bei Alkoholen, Metallen, Lithium, Säuren/Laugen)</li>
      <li><strong>Salicylate (ASS):</strong> Harnalkalisierung (Ion-Trapping) / Dialyse; <strong>LA-Intox.:</strong> Lipidemulsion</li>
    </ul>
  </div>
</div>`,
  },

  'antiepileptika-schema': {
    title: 'Kurzübersicht: Antiepileptika zum Einsortieren',
    caption: 'Fokale Anfälle sprechen v. a. auf Na⁺-Kanalblocker & Levetiracetam an; reine Absencen auf Ethosuximid/Valproat (Carbamazepin/Phenytoin verschlechtern Absencen!). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Antiepileptika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Na<sup>+</sup>-Kanalblocker (fokal &amp; tonisch-klonisch)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Phenytoin">Phenytoin</span>: <strong>Sättigungskinetik (0. Ordnung)</strong>!, Gingivahyperplasie, Ataxie/Nystagmus, CYP-Induktor</li>
      <li><span class="ov-drug" data-drug="Carbamazepin">Carbamazepin</span>: auch Trigeminusneuralgie, CYP-Induktor, <strong>Hyponatriämie (SIADH)</strong>, verschlechtert Absencen!</li>
      <li><span class="ov-drug" data-drug="Lamotrigin">Lamotrigin</span>: fokal + generalisiert + bipolar; langsam aufdosieren → <strong>SJS/TEN-Risiko!</strong></li>
      <li><span class="ov-drug" data-drug="Oxcarbazepin">Oxcarbazepin</span> (weniger CYP, mehr Hyponatriämie), <span class="ov-drug" data-drug="Lacosamid">Lacosamid</span></li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Breitband &amp; SV2A (generalisiert + fokal)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Valproat">Valproat</span> (<span class="ov-drug" data-drug="Valproinsäure">Valproinsäure</span>): Na<sup>+</sup>/Ca<sup>2+</sup>↓ + GABA↑, 1. Wahl gen. Anfälle, <strong>CYP-Inhibitor</strong></li>
      <li><strong>Valproat-UAW:</strong> <strong>hoch teratogen</strong> (Neuralrohrdefekte!), Hepatotoxizität, Gewicht↑, Haarausfall</li>
      <li><span class="ov-drug" data-drug="Levetiracetam">Levetiracetam</span>: bindet <strong>SV2A</strong>-Vesikelprotein, kaum Interaktionen (UAW: Reizbarkeit)</li>
      <li><span class="ov-drug" data-drug="Topiramat">Topiramat</span>: Breitband + Migräneprophylaxe (UAW: Gewichtsverlust, Nierensteine, Wortfindung↓)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">T-Typ-Ca<sup>2+</sup>-Blocker &amp; α<sub>2</sub>δ-Liganden</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Ethosuximid">Ethosuximid</span>: selektiver <strong>T-Typ-Ca<sup>2+</sup>-Kanalblocker</strong> im Thalamus → <strong>1. Wahl bei reinen Absencen</strong></li>
      <li><strong>Wichtig Ethosuximid:</strong> <strong>unwirksam</strong> bei fokalen &amp; tonisch-klonischen Anfällen!</li>
      <li><span class="ov-drug" data-drug="Gabapentin">Gabapentin</span> &amp; <span class="ov-drug" data-drug="Pregabalin">Pregabalin</span>: binden α<sub>2</sub>δ-Untereinheit von Ca<sup>2+</sup>-Kanälen (Glutamat↓)</li>
      <li><strong>Einsatz α<sub>2</sub>δ:</strong> v. a. neuropathische Schmerzen &amp; Add-on fokal (rein renal eliminiert)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">GABAerge Antiepileptika &amp; Status epilepticus</div>
    <ul class="ov-list">
      <li><strong>Status epilepticus (1. Wahl):</strong> <span class="ov-drug" data-drug="Lorazepam">Lorazepam</span> i.v. / <span class="ov-drug" data-drug="Diazepam">Diazepam</span> / Midazolam (GABA<sub>A</sub>-Öffnungsfrequenz↑)</li>
      <li><span class="ov-drug" data-drug="Clonazepam">Clonazepam</span>: Myoklonien &amp; Status epilepticus (Toleranzentwicklung!)</li>
      <li><span class="ov-drug" data-drug="Phenobarbital">Phenobarbital</span>: GABA<sub>A</sub>-Öffnungsdauer↑, starker <strong>CYP-Induktor</strong>, ausgeprägte Sedierung</li>
      <li><span class="ov-drug" data-drug="Vigabatrin">Vigabatrin</span> (GABA-Transaminase↓ → <strong>Gesichtsfeldausfälle!</strong>), <span class="ov-drug" data-drug="Tiagabin">Tiagabin</span> (GAT-1↓)</li>
    </ul>
  </div>
</div>`,
  },

  'immunsuppressiva-schema': {
    title: 'Kurzübersicht: Immunsuppressiva & Rheuma-DMARDs',
    caption: 'Calcineurinhemmer blockieren IL-2 (nephrotoxisch!), Antimetabolite hemmen Lymphozyten-Proliferation, Biologika neutralisieren gezielt Zytokine. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Immunsuppressiva- und DMARD-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Calcineurin- &amp; mTOR-Hemmer (Transplantation)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Ciclosporin">Ciclosporin</span> (Cyclophilin) &amp; <span class="ov-drug" data-drug="Tacrolimus">Tacrolimus</span> (FKBP-12) → Calcineurin↓ → <strong>IL-2-Transkription↓</strong></li>
      <li><strong>CNI-UAW:</strong> <strong>Nephrotoxizität</strong>, Hypertonie, Hyperkaliämie, Tremor, CYP3A4-Interaktionen</li>
      <li><strong>Unterschied:</strong> Ciclosporin → <strong>Gingivahyperplasie</strong>/Hirsutismus · Tacrolimus → Diabetes</li>
      <li><strong>mTOR-Hemmer:</strong> <span class="ov-drug" data-drug="Sirolimus">Sirolimus</span>, <span class="ov-drug" data-drug="Everolimus">Everolimus</span> (IL-2-Signal↓, kaum nephrotox., Wundheilungsstörung)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Antimetabolite &amp; konventionelle DMARDs</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Methotrexat">Methotrexat</span>: <strong>1. Wahl Rheumatoide Arthritis</strong> (<strong>1×/Woche!</strong> + Folsäure 24 h später; Leber/Lunge/BB)</li>
      <li><span class="ov-drug" data-drug="Azathioprin">Azathioprin</span>: Prodrug → <span class="ov-drug" data-drug="Mercaptopurin">Mercaptopurin</span> → <strong>nie mit <span class="ov-drug" data-drug="Allopurinol">Allopurinol</span></strong> (Panzytopenie!)</li>
      <li><span class="ov-drug" data-drug="Mycophenolat">Mycophenolat</span> (IMPDH↓ → selektiv Lymphozyten), <span class="ov-drug" data-drug="Leflunomid">Leflunomid</span> (Pyrimidin↓, extrem lange HWZ, teratogen)</li>
      <li><span class="ov-drug" data-drug="Sulfasalazin">Sulfasalazin</span> (RA/CED), <span class="ov-drug" data-drug="Hydroxychloroquin">Hydroxychloroquin</span> (SLE/RA → <strong>Retinopathie</strong>-Kontrolle!)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Biologika (bDMARDs – Antikörper &amp; Fusionsproteine)</div>
    <ul class="ov-list">
      <li><strong>TNF-α-Blocker:</strong> <span class="ov-drug" data-drug="Infliximab">Infliximab</span> (chimär, i.v.), <span class="ov-drug" data-drug="Adalimumab">Adalimumab</span> (human, s.c.), <span class="ov-drug" data-drug="Etanercept">Etanercept</span> (lösl. TNF-Rezeptor)</li>
      <li><strong>Vor TNF-α zwingend:</strong> <strong>Tuberkulose- &amp; Hepatitis-B-Screening</strong> (Reaktivierungsgefahr!)</li>
      <li><span class="ov-drug" data-drug="Rituximab">Rituximab</span> (Anti-CD20 → B-Zell-Depletion, RA/Lymphome), <span class="ov-drug" data-drug="Tocilizumab">Tocilizumab</span> (Anti-IL-6-Rezeptor)</li>
      <li><span class="ov-drug" data-drug="Basiliximab">Basiliximab</span> (Anti-CD25 / IL-2-Rezeptor, Transplant-Induktion)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Glucocorticoide &amp; Klassenrisiken</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Prednisolon">Prednisolon</span> / <span class="ov-drug" data-drug="Prednison">Prednison</span>: schnelle Schub-/Überbrückungstherapie (NF-κB↓)</li>
      <li><strong>Cushing-UAW:</strong> Osteoporose, Steroiddiabetes, Hypertonie, Infekte, NNR-Atrophie (ausschleichen!)</li>
      <li><strong>Immunsuppressiva allgemein:</strong> opportunistische Infekte, Hauttumoren/Lymphome</li>
      <li><strong>Impfregel:</strong> unter relevanter Immunsuppression/Biologika <strong>keine Lebendimpfungen!</strong></li>
    </ul>
  </div>
</div>`,
  },

  'lipide-gicht-schema': {
    title: 'Kurzübersicht: Lipidsenker & Gichttherapie',
    caption: 'Statine sind 1. Wahl zur LDL-Senkung; bei Gicht wird strikt zwischen akuter Entzündungshemmung und langfristiger Harnsäuresenkung getrennt. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Lipidsenker- und Gicht-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">LDL-Senker (Statine, Ezetimib &amp; PCSK9)</div>
    <ul class="ov-list">
      <li><strong>Statine (HMG-CoA-Reduktase↓):</strong> <span class="ov-drug" data-drug="Atorvastatin">Atorvastatin</span>, <span class="ov-drug" data-drug="Simvastatin">Simvastatin</span>, <span class="ov-drug" data-drug="Rosuvastatin">Rosuvastatin</span>, <span class="ov-drug" data-drug="Pravastatin">Pravastatin</span>, <span class="ov-drug" data-drug="Lovastatin">Lovastatin</span> → LDL-R↑</li>
      <li><strong>Statin-UAW:</strong> Myopathie / <strong>Rhabdomyolyse</strong> (CK↑; Risiko↑ mit <span class="ov-drug" data-drug="Gemfibrozil">Gemfibrozil</span> &amp; CYP3A4-Hemmern!)</li>
      <li><span class="ov-drug" data-drug="Ezetimib">Ezetimib</span>: hemmt intestinale Cholesterinaufnahme (NPC1L1) → Standard-Add-on zu Statin</li>
      <li><strong>PCSK9-Ak:</strong> <span class="ov-drug" data-drug="Alirocumab">Alirocumab</span>, <span class="ov-drug" data-drug="Evolocumab">Evolocumab</span> (LDL-R-Abbau↓; unwirksam bei fehlendem LDL-Rezeptor)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Triglyceride, Gallensäuren &amp; Niacin</div>
    <ul class="ov-list">
      <li><strong>Fibrate (PPARα↑):</strong> <span class="ov-drug" data-drug="Fenofibrat">Fenofibrat</span>, <span class="ov-drug" data-drug="Gemfibrozil">Gemfibrozil</span> → LPL↑, <strong>Triglyceride↓↓</strong>, HDL↑ (UAW: Gallensteine, Myopathie)</li>
      <li><strong>Anionenaustauscher:</strong> <span class="ov-drug" data-drug="Colestyramin">Colestyramin</span> (bindet Gallensäuren im Darm → LDL↓; hemmt Resorption fettlösl. Vit./Medikamente)</li>
      <li><span class="ov-drug" data-drug="Niacin">Niacin</span> (Vit. B<sub>3</sub>): Lipolyse↓, HDL↑; klassische UAW: <strong>Flush</strong> (PGD<sub>2</sub> → ASS mildert), <strong>Hyperurikämie</strong>, Hyperglykämie</li>
      <li><strong>Kombination:</strong> <span class="ov-drug" data-drug="Gemfibrozil">Gemfibrozil</span> + Statin vermeiden (hohes Rhabdomyolyse-Risiko!)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Gicht – Akuter Anfall (Entzündung↓)</div>
    <ul class="ov-list">
      <li><strong>1. Wahl:</strong> NSAR (<span class="ov-drug" data-drug="Indometacin">Indometacin</span>, <span class="ov-drug" data-drug="Ibuprofen">Ibuprofen</span>) oder Glucocorticoide (<span class="ov-drug" data-drug="Prednisolon">Prednisolon</span>)</li>
      <li><strong>Kein ASS:</strong> niedrigdosiertes ASS hemmt die renale Harnsäureausscheidung!</li>
      <li><span class="ov-drug" data-drug="Colchicin">Colchicin</span>: bindet Tubulin → Granulozyten-Migration↓; enge therap. Breite (UAW: <strong>starke Diarrhö</strong>, Myelosuppr.)</li>
      <li><strong>Merksatz:</strong> Harnsäuresenker im akuten Anfall <strong>nicht neu ansetzen</strong> (laufende Therapie fortführen)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Gicht – Dauertherapie (Harnsäure↓)</div>
    <ul class="ov-list">
      <li><strong>Urikostatika (1. Wahl):</strong> <span class="ov-drug" data-drug="Allopurinol">Allopurinol</span> (Xanthinoxidase↓, Prodrug → Oxypurinol) &amp; <span class="ov-drug" data-drug="Febuxostat">Febuxostat</span></li>
      <li><strong>Allopurinol-Interaktion:</strong> hemmt Abbau von <span class="ov-drug" data-drug="Azathioprin">Azathioprin</span> / <span class="ov-drug" data-drug="Mercaptopurin">Mercaptopurin</span> → schwere Panzytopenie!</li>
      <li><strong>Urikosurika (URAT1↓):</strong> <span class="ov-drug" data-drug="Probenecid">Probenecid</span>, <span class="ov-drug" data-drug="Benzbromaron">Benzbromaron</span> (Harnsäureausscheidung↑; KI: Uratsteine, Niereninsuff.)</li>
      <li><strong>Tumorlysesyndrom:</strong> <span class="ov-drug" data-drug="Rasburicase">Rasburicase</span> (rekombinante Uratoxidase → wasserlösliches Allantoin)</li>
    </ul>
  </div>
</div>`,
  },

  'schilddruese-schema': {
    title: 'Kurzübersicht: Schilddrüsenpharmaka',
    caption: 'Thionamide hemmen nur die Neusynthese (Wirkeintritt nach Wochen!), Iodid hemmt rasch die Freisetzung, und Propranolol bremst zusätzlich die periphere T₄→T₃-Konversion. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Schilddrüsenpharmaka-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Hypothyreose – Hormonsubstitution</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Levothyroxin">Levothyroxin</span> (L-T<sub>4</sub>): Prodrug mit langer HWZ (~6–7 d), periphere Deiodinase → aktives T<sub>3</sub></li>
      <li><strong>Einnahme:</strong> morgens nüchtern, 30 min vor Frühstück (Resorption↓ durch Ca<sup>2+</sup>, Fe<sup>2+</sup>, PPI, <span class="ov-drug" data-drug="Colestyramin">Colestyramin</span>)</li>
      <li><strong>Dosierung:</strong> bei Älteren/${abbrHtml('KHK', 'Koronare Herzkrankheit')} einschleichend („start low, go slow“, z. B. 25 µg)</li>
      <li><span class="ov-drug" data-drug="Liothyronin">Liothyronin</span> (T<sub>3</sub>): schneller Wirkeintritt, kurze HWZ (~1 d; nicht Routine)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Thyreostatika (Synthese- &amp; Aufnahmehemmer)</div>
    <ul class="ov-list">
      <li><strong>Thionamide (TPO↓):</strong> <span class="ov-drug" data-drug="Thiamazol">Thiamazol</span> (=<span class="ov-drug" data-drug="Methimazol">Methimazol</span>), <span class="ov-drug" data-drug="Carbimazol">Carbimazol</span> (Prodrug → Thiamazol) – 1. Wahl</li>
      <li><span class="ov-drug" data-drug="Propylthiouracil">Propylthiouracil</span> (PTU): TPO↓ <strong>+ periphere T<sub>4</sub>→T<sub>3</sub>-Konversion↓</strong> (1. Trimenon SS &amp; Krise; hepatotoxisch)</li>
      <li><strong>Merke Thionamide:</strong> volle Wirkung erst nach <strong>Wochen</strong> (Kolloidspeicher!); UAW: <strong>Agranulozytose</strong>!</li>
      <li><span class="ov-drug" data-drug="Perchlorat">Perchlorat</span>: blockiert kompetitiv den NIS (Iodidaufnahme↓, z. B. vor iodhaltigem Kontrastmittel)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Iodid, Radioiod &amp; thyreotoxische Krise</div>
    <ul class="ov-list">
      <li><strong>Plummerung:</strong> hochdosiertes <span class="ov-drug" data-drug="Kaliumiodid">Kaliumiodid</span> → <strong>Wolff-Chaikoff-Effekt</strong> (rasche Freisetzungshemmung, präoperativ)</li>
      <li><strong>Radioiod (<sup>131</sup>I):</strong> β-Strahler zerstört autonomes Schilddrüsengewebe (<strong>KI:</strong> Schwangerschaft/Stillzeit!)</li>
      <li><strong>Thyreotoxische Krise:</strong> <span class="ov-drug" data-drug="Thiamazol">Thiamazol</span>/<span class="ov-drug" data-drug="Propylthiouracil">PTU</span> + <span class="ov-drug" data-drug="Propranolol">Propranolol</span> + <span class="ov-drug" data-drug="Dexamethason">Dexamethason</span> (Konversion↓)</li>
      <li><strong>Morbus Basedow:</strong> TRAK aktivieren TSH-Rezeptor → Hyperthyreose + endokrine Orbitopathie</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Symptomatik &amp; Medikamenten-Interaktionen</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Propranolol">Propranolol</span>: dämpft Tachykardie/Tremor <strong>und</strong> hemmt T<sub>4</sub>→T<sub>3</sub>-Konversion (<span class="ov-drug" data-drug="Esmolol">Esmolol</span> i.v. im Notfall)</li>
      <li><span class="ov-drug" data-drug="Amiodaron">Amiodaron</span>: extrem iodreich → kann sowohl <strong>Hyper-</strong> als auch <strong>Hypothyreose</strong> auslösen</li>
      <li><span class="ov-drug" data-drug="Rifampicin">Rifampicin</span> / Phenytoin: Enzyminduktion → beschleunigter T<sub>4</sub>-Abbau (Dosisbedarf↑)</li>
      <li><span class="ov-drug" data-drug="Lithium">Lithium</span>: hemmt Hormonfreisetzung → Hypothyreose &amp; Struma</li>
    </ul>
  </div>
</div>`,
  },

  'neuroleptika-schema': {
    title: 'Kurzübersicht: Neuroleptika (Antipsychotika)',
    caption: 'Hochpotente typische Antipsychotika machen v. a. EPMS, niederpotente sedieren (H₁/α₁/M₁), atypische (v. a. Olanzapin/Clozapin) wirken stark metabolisch. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Neuroleptika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Typisch – hochpotent (starker D<sub>2</sub>-Block)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Haloperidol">Haloperidol</span>, <span class="ov-drug" data-drug="Benperidol">Benperidol</span>, <span class="ov-drug" data-drug="Fluphenazin">Fluphenazin</span>: stark antipsychotisch (Positivsymptome), kaum sedierend</li>
      <li><strong>Haupt-UAW:</strong> ausgeprägte <strong>EPMS</strong> (Frühdyskinesie, Parkinsonoid, Akathisie, Spätdyskinesie)</li>
      <li><strong>Endokrin:</strong> <strong>Hyperprolaktinämie</strong> (tuberoinfundibulär → Galaktorrhö, Amenorrhö)</li>
      <li><strong>Therapie Frühdyskinesie:</strong> <span class="ov-drug" data-drug="Biperiden">Biperiden</span> i.v./p.o. (zentrales Anticholinergikum)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Typisch – niederpotent (H<sub>1</sub>/α<sub>1</sub>/M<sub>1</sub>-Block)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Melperon">Melperon</span>, <span class="ov-drug" data-drug="Pipamperon">Pipamperon</span>, <span class="ov-drug" data-drug="Promethazin">Promethazin</span>, <span class="ov-drug" data-drug="Chlorpromazin">Chlorpromazin</span></li>
      <li><strong>Einsatz:</strong> Sedierung, Unruhe, Schlafstörungen, geriatrisches Delir (wenig antipsychotisch, wenig EPMS)</li>
      <li><strong>UAW:</strong> starke Sedierung (H<sub>1</sub>), <strong>Orthostase</strong> (α<sub>1</sub>), anticholinerge UAW (M<sub>1</sub>: Mundtrockenheit, Harnverhalt, Delir)</li>
      <li><strong>Vorsicht:</strong> QT-Verlängerung &amp; Senkung der Krampfschwelle</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Atypische Antipsychotika (5-HT<sub>2A</sub> + D<sub>2</sub>)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Clozapin">Clozapin</span>: wirksamstes Reservemittel, <strong>fast keine EPMS</strong>, aber <strong>Agranulozytose</strong> (BB!), Myokarditis, Krampfschwelle↓, Speichelfluss</li>
      <li><span class="ov-drug" data-drug="Olanzapin">Olanzapin</span>, <span class="ov-drug" data-drug="Quetiapin">Quetiapin</span>: ausgeprägtes <strong>metabolisches Syndrom</strong> (Gewicht↑, Diabetes, Dyslipidämie)</li>
      <li><span class="ov-drug" data-drug="Risperidon">Risperidon</span>: dosisabhängig EPMS &amp; Prolaktin↑ (relativ „typisch“ unter den Atypika)</li>
      <li><span class="ov-drug" data-drug="Aripiprazol">Aripiprazol</span>: D<sub>2</sub>-Partialagonist (kaum Gewicht/Prolaktin, aber Akathisie)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Notfälle &amp; wichtige Kontraindikationen</div>
    <ul class="ov-list">
      <li><strong>Malignes neuroleptisches Syndrom (MNS):</strong> Rigor, Fieber, <strong>CK↑↑</strong>, autonome Entgleisung</li>
      <li><strong>MNS-Therapie:</strong> sofort absetzen + Intensivtherapie + <span class="ov-drug" data-drug="Dantrolen">Dantrolen</span> / <span class="ov-drug" data-drug="Bromocriptin">Bromocriptin</span></li>
      <li><strong>Parkinson-Psychose:</strong> D<sub>2</sub>-Blocker kontraindiziert → nur <span class="ov-drug" data-drug="Clozapin">Clozapin</span> oder <span class="ov-drug" data-drug="Quetiapin">Quetiapin</span>!</li>
      <li><strong>Kardial:</strong> QT-Verlängerung (v. a. Haloperidol, Quetiapin, Chlorpromazin) → EKG-Kontrolle</li>
    </ul>
  </div>
</div>`,
  },

  'antidepressiva-schema': {
    title: 'Kurzübersicht: Antidepressiva & Phasenprophylaktika',
    caption: 'Antidepressive Wirkung tritt erst nach 2–4 Wochen ein (anfangs teils Antriebssteigerung → Suizidrisiko!). SSRI/SNRI/TZA nie mit MAO-Hemmern kombinieren (Serotonin-Syndrom!). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Antidepressiva- und Phasenprophylaktika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">SSRI &amp; SNRI (1. Wahl)</div>
    <ul class="ov-list">
      <li><strong>SSRI (SERT↓):</strong> <span class="ov-drug" data-drug="Fluoxetin">Fluoxetin</span> (sehr lange HWZ), <span class="ov-drug" data-drug="Sertralin">Sertralin</span>, <span class="ov-drug" data-drug="Citalopram">Citalopram</span>, <span class="ov-drug" data-drug="Escitalopram">Escitalopram</span>, <span class="ov-drug" data-drug="Paroxetin">Paroxetin</span></li>
      <li><strong>SNRI (5-HT + NA↑):</strong> <span class="ov-drug" data-drug="Venlafaxin">Venlafaxin</span> (RR↑), <span class="ov-drug" data-drug="Duloxetin">Duloxetin</span> (auch neuropath. Schmerz)</li>
      <li><strong>UAW:</strong> Übelkeit, sexuelle Dysfunktion, Unruhe, Hyponatriämie (SIADH), Blutungen (Thrombozyten-5-HT↓)</li>
      <li><strong>QT-Risiko:</strong> v. a. <span class="ov-drug" data-drug="Citalopram">Citalopram</span> &amp; <span class="ov-drug" data-drug="Escitalopram">Escitalopram</span> (dosisabhängig)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Trizyklika (TZA), α<sub>2</sub>-Blocker &amp; NDRI</div>
    <ul class="ov-list">
      <li><strong>TZA:</strong> <span class="ov-drug" data-drug="Amitriptylin">Amitriptylin</span> (sedierend, Schmerz/Migräne), <span class="ov-drug" data-drug="Imipramin">Imipramin</span>, <span class="ov-drug" data-drug="Clomipramin">Clomipramin</span> (Zwang), <span class="ov-drug" data-drug="Doxepin">Doxepin</span></li>
      <li><strong>TZA-UAW:</strong> anticholinerg (M<sub>1</sub>), Orthostase (α<sub>1</sub>), Sedierung (H<sub>1</sub>), <strong>Kardiotoxizität</strong> (QRS↑, tödl. Überdosierung!)</li>
      <li><span class="ov-drug" data-drug="Mirtazapin">Mirtazapin</span> (α<sub>2</sub>-Antagonist): stark sedierend + Gewicht↑ (kaum sexuelle UAW)</li>
      <li><span class="ov-drug" data-drug="Bupropion">Bupropion</span> (NDRI: NA/DA↑): antriebssteigernd, Raucherentwöhnung, Krampfschwelle↓ · <span class="ov-drug" data-drug="Trazodon">Trazodon</span></li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">MAO-Hemmer &amp; Serotonin-Syndrom</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Tranylcypromin">Tranylcypromin</span>: <strong>irreversibler</strong> MAO-A/B-Hemmer → <strong>Cheese-Effekt</strong> (Tyramin-Diät! sonst hypertensive Krise)</li>
      <li><span class="ov-drug" data-drug="Moclobemid">Moclobemid</span>: reversibler MAO-A-Hemmer (kaum Cheese-Effekt)</li>
      <li><span class="ov-drug" data-drug="Johanniskraut">Johanniskraut</span>: starker <strong>CYP3A4-Induktor</strong> (Wirkverlust Pille/Ciclosporin/DOAK!)</li>
      <li><strong>Serotonin-Syndrom:</strong> <strong>nie</strong> MAO-Hemmer + SSRI/SNRI/TZA (2 Wochen Pause!) → Fieber, Myoklonien, Agitiertheit</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Phasenprophylaxe (Bipolare Störung)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Lithium">Lithium</span>: 1. Wahl Prophylaxe &amp; <strong>antisuizidal</strong>; extrem enge Breite (0,6–0,8 mmol/L, ${abbrHtml('TDM', 'Therapeutisches Drug Monitoring')})</li>
      <li><strong>Lithium-UAW:</strong> feinschlägiger Tremor, <strong>nephrogener Diabetes insipidus</strong> (Polyurie), Hypothyreose/Struma, Gewicht↑</li>
      <li><strong>Lithium-Intox.:</strong> Na<sup>+</sup>-Mangel, <strong>NSAR</strong>, <strong>Thiazide</strong> &amp; <strong>ACE-Hemmer</strong> erhöhen den Lithiumspiegel!</li>
      <li><strong>Alternativen:</strong> <span class="ov-drug" data-drug="Valproat">Valproat</span> (Manie), <span class="ov-drug" data-drug="Lamotrigin">Lamotrigin</span> (depressive Episoden), <span class="ov-drug" data-drug="Carbamazepin">Carbamazepin</span></li>
    </ul>
  </div>
</div>`,
  },

  'glucocorticoide-schema': {
    title: 'Kurzübersicht: Glucocorticoide (Dellas Kap. 9.2)',
    caption: 'Genomische Wirkung über intrazelluläre Rezeptoren & GRE (NF-κB ↓, Lipocortin ↑ → PLA₂ ↓) tritt verzögert ein. Nach > 2 Wochen systemischer Therapie immer ausschleichen (HPA-Achse / Addison-Krise!). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Glucocorticoide-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Wirkstärken &amp; Mineralokortikoid-Effekt</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Hydrocortison">Hydrocortison</span> (<span class="ov-drug" data-drug="Cortisol">Cortisol</span>): Stärke <strong>1×</strong>, Mineralo <strong>1×</strong> → Substitution (NNR-Insuffizienz)</li>
      <li><span class="ov-drug" data-drug="Prednisolon">Prednisolon</span> / <span class="ov-drug" data-drug="Prednison">Prednison</span>: Stärke <strong>4×</strong>, Mineralo 0,6× → Standard systemisch; <span class="ov-drug" data-drug="Methylprednisolon">Methylprednisolon</span> (5×)</li>
      <li><span class="ov-drug" data-drug="Dexamethason">Dexamethason</span>: Stärke <strong>30×</strong>, <strong>keine</strong> Mineralo-Wirkung (0×), lang wirksam → Hirnödem, CINV, Lungenreife</li>
      <li><span class="ov-drug" data-drug="Fludrocortison">Fludrocortison</span>: extrem stark mineralokortikoid (125×) → Morbus Addison (mit Hydrocortison)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Wirkmechanismus &amp; Topische Präparate</div>
    <ul class="ov-list">
      <li><strong>Genomisch:</strong> Bindung an zytosolischen Rezeptor → Translokation in Kern → Bindung an ${abbrHtml('GRE', 'Glucocorticoid Response Element')}</li>
      <li><strong>Antiinflammatorisch:</strong> Lipocortin-1 ↑ → ${abbrHtml('PLA2', 'Phospholipase A₂')} ↓ (Prostaglandine + Leukotriene ↓) &amp; NF-κB ↓ (Zytokine ↓)</li>
      <li><strong>Inhalativ/topisch (hoher First-Pass):</strong> <span class="ov-drug" data-drug="Budesonid">Budesonid</span>, <span class="ov-drug" data-drug="Fluticason">Fluticason</span>, <span class="ov-drug" data-drug="Beclometason">Beclometason</span>, <span class="ov-drug" data-drug="Mometason">Mometason</span></li>
      <li><strong>Synthesehemmer (Cushing):</strong> <span class="ov-drug" data-drug="Ketoconazol">Ketoconazol</span>, <span class="ov-drug" data-drug="Metyrapon">Metyrapon</span> (hemmen NNR-Steroidsynthese)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Typische UAW (Cushing-Syndrom)</div>
    <ul class="ov-list">
      <li><strong>Metabolisch:</strong> Hyperglykämie (Steroiddiabetes), Stammfettsucht, Vollmondgesicht, Striae rubrae</li>
      <li><strong>Bewegungsapparat:</strong> <strong>Osteoporose</strong> (Osteoblasten ↓, Ca<sup>2+</sup>-Resorption ↓), <strong>Hüftkopfnekrose</strong>, Myopathie</li>
      <li><strong>Haut &amp; Augen:</strong> Pergamenthaut, Wundheilungsstörung, <strong>Hirsutismus</strong> (nicht Hypotrichose!), Katarakt, Glaukom</li>
      <li><strong>Sonstige:</strong> Hypertonie/Ödeme (Na<sup>+</sup>-Retention), Ulkus (v. a. + NSAR), Infektanfälligkeit, Psychosen</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Ausschleichen &amp; Klinische Merksätze</div>
    <ul class="ov-list">
      <li><strong>HPA-Suppression:</strong> plötzliches Absetzen nach Langzeittherapie → <strong>sekundäre NNR-Insuffizienz / Addison-Krise</strong>!</li>
      <li><strong>Zirkadiane Gabe:</strong> morgens (6–8 Uhr) einnehmen → schont endogene ACTH-Sekretion</li>
      <li><strong>Rheumatoide Arthritis:</strong> wirken schnell symptomatisch (Bridging), bremsen aber allein nicht so zuverlässig wie DMARDs</li>
      <li><strong>Onkologie:</strong> lymphozytolytisch → fester Bestandteil bei ALL &amp; Lymphomen</li>
    </ul>
  </div>
</div>`,
  },

  'sexualhormone-schema': {
    title: 'Kurzübersicht: Sexualhormone & Hormontherapie (Dellas Kap. 9.1)',
    caption: 'Östrogene steigern das venöse Thromboembolie- und (ohne Gestagen) Endometriumkarzinom-Risiko. Hormonabhängige Tumoren (Mamma, Prostata) werden gezielt über Rezeptorblocker oder Synthesehemmer behandelt. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Sexualhormone-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Östrogene, Gestagene &amp; Kontrazeption</div>
    <ul class="ov-list">
      <li><strong>Östrogene:</strong> <span class="ov-drug" data-drug="Estradiol">Estradiol</span>, <span class="ov-drug" data-drug="Ethinylestradiol">Ethinylestradiol</span> → UAW: <strong>Thromboembolie (VTE)</strong>, Hypertonie, Cholestase, Endometrium-Ca (bei ungeschützter Monotherapie)</li>
      <li><strong>Gestagene:</strong> <span class="ov-drug" data-drug="Levonorgestrel">Levonorgestrel</span> (geringstes VTE-Risiko), <span class="ov-drug" data-drug="Desogestrel">Desogestrel</span>, <span class="ov-drug" data-drug="Drospirenon">Drospirenon</span> (antiandrogen)</li>
      <li><strong>Antigestagen:</strong> <span class="ov-drug" data-drug="Mifepriston">Mifepriston</span> (RU-486, Progesteronrezeptor-Antagonist → medikamentöser Schwangerschaftsabbruch)</li>
      <li><strong>Ovulationsinduktion:</strong> <span class="ov-drug" data-drug="Clomifen">Clomifen</span> (antiöstrogen am Hypothalamus → GnRH/FSH/LH ↑)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Mammakarzinom (ER-positiv)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Tamoxifen">Tamoxifen</span> (<strong>SERM</strong>): Antagonist an Brustdrüse, <strong>Agonist an Endometrium &amp; Knochen</strong> → 1. Wahl prämenopausal; UAW: Endometrium-Ca, VTE, Hitzewallungen</li>
      <li><span class="ov-drug" data-drug="Raloxifen">Raloxifen</span> (SERM): Antagonist an Brust <strong>und</strong> Endometrium, Agonist am Knochen → Osteoporose</li>
      <li><strong>Aromatasehemmer</strong> (postmenopausal): <span class="ov-drug" data-drug="Anastrozol">Anastrozol</span>, <span class="ov-drug" data-drug="Letrozol">Letrozol</span>, <span class="ov-drug" data-drug="Exemestan">Exemestan</span> (hemmen Östrogensynthese aus Androgenen → Osteoporose!)</li>
      <li><span class="ov-drug" data-drug="Fulvestrant">Fulvestrant</span> (SERD): reiner Östrogenrezeptor-Antagonist/Degrader (i.m.)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Prostatakarzinom &amp; BPH / Alopezie</div>
    <ul class="ov-list">
      <li><strong>Androgenrezeptor-Blocker:</strong> <span class="ov-drug" data-drug="Flutamid">Flutamid</span>, <span class="ov-drug" data-drug="Bicalutamid">Bicalutamid</span>, <span class="ov-drug" data-drug="Cyproteronacetat">Cyproteronacetat</span> → Prostatakarzinom (verhindern initiales Flare-up unter GnRH-Analoga)</li>
      <li><strong>GnRH-Analoga (Dauergabe):</strong> <span class="ov-drug" data-drug="Leuprorelin">Leuprorelin</span>, <span class="ov-drug" data-drug="Goserelin">Goserelin</span> → Rezeptor-Downregulation → chemische Kastration (Testosteron ↓↓)</li>
      <li><strong>5α-Reduktase-Hemmer:</strong> <span class="ov-drug" data-drug="Finasterid">Finasterid</span>, <span class="ov-drug" data-drug="Dutasterid">Dutasterid</span> → Testosteron → <strong>DHT ↓</strong> → BPH &amp; androgenetische Alopezie</li>
      <li><strong>Merke:</strong> <span class="ov-drug" data-drug="Tamoxifen">Tamoxifen</span> gehört zum Mamma-, <strong>nicht</strong> zum Prostatakarzinom!</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Anabole Steroide &amp; Interaktionen</div>
    <ul class="ov-list">
      <li><strong>Anabolika-Missbrauch:</strong> <strong>Lebertumoren / Peliosis hepatis</strong>, Cholestase, Hodenatrophie (LH/FSH ↓), Gynäkomastie, vorzeitiger Epiphysenschluss, Dyslipidämie</li>
      <li><strong>CYP-Induktoren &amp; Pille:</strong> Rifampicin, Carbamazepin, Phenytoin, <span class="ov-drug" data-drug="Johanniskraut">Johanniskraut</span> → <strong>Wirkverlust oraler Kontrazeptiva!</strong></li>
      <li><strong>Tamoxifen + CYP2D6:</strong> Tamoxifen ist ein Prodrug (Aktivierung zu Endoxifen über CYP2D6) → starke CYP2D6-Hemmer (z. B. Paroxetin, Fluoxetin) meiden!</li>
    </ul>
  </div>
</div>`,
  },

  'histamin-migraene-schema': {
    title: 'Kurzübersicht: Histamin, Anaphylaxie & Migräne (Dellas Kap. 10 & 42)',
    caption: 'H₁-Blocker 1. Gen. sind ZNS-gängig (sedierend + anticholinerg), 2. Gen. nicht sedierend. Bei Anaphylaxie zählt Adrenalin i.m. sofort – H₁-Blocker & Glucocorticoide sind nur Ergänzung. Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Histamin-, Anaphylaxie- und Migräne-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">H<sub>1</sub>-Antihistaminika (1. vs. 2. Gen.)</div>
    <ul class="ov-list">
      <li><strong>1. Generation (ZNS-gängig):</strong> <span class="ov-drug" data-drug="Diphenhydramin">Diphenhydramin</span>, <span class="ov-drug" data-drug="Dimenhydrinat">Dimenhydrinat</span>, <span class="ov-drug" data-drug="Doxylamin">Doxylamin</span>, <span class="ov-drug" data-drug="Clemastin">Clemastin</span>, <span class="ov-drug" data-drug="Promethazin">Promethazin</span></li>
      <li><strong>UAW 1. Gen.:</strong> starke <strong>Sedierung</strong>, <strong>anticholinerg</strong> (Mundtrockenheit, Mydriasis, Harnverhalt, Delir) → Einsatz auch als Schlafmittel / Antiemetikum (Kinetose)</li>
      <li><strong>2. Generation (kaum ZNS-gängig):</strong> <span class="ov-drug" data-drug="Cetirizin">Cetirizin</span>, <span class="ov-drug" data-drug="Levocetirizin">Levocetirizin</span>, <span class="ov-drug" data-drug="Loratadin">Loratadin</span>, <span class="ov-drug" data-drug="Desloratadin">Desloratadin</span>, <span class="ov-drug" data-drug="Bilastin">Bilastin</span></li>
      <li><span class="ov-drug" data-drug="Fexofenadin">Fexofenadin</span>: aktiver Metabolit von Terfenadin (nicht kardiotoxisch / keine QT-Verlängerung, nicht sedierend)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Anaphylaxie-Notfall (Stufentherapie)</div>
    <ul class="ov-list">
      <li><strong>1. Wahl SOFORT:</strong> <span class="ov-drug" data-drug="Adrenalin">Adrenalin</span> <strong>i.m.</strong> (0,3–0,5 mg Oberschenkel): α<sub>1</sub> → Vasokonstriktion/RR↑, β<sub>2</sub> → Bronchodilatation &amp; Mastzellstabilisierung</li>
      <li><strong>Begleitend (kein Ersatz!):</strong> Volumen (kristalloid), O<sub>2</sub>, inhalatives <span class="ov-drug" data-drug="Salbutamol">Salbutamol</span> bei Bronchospasmus</li>
      <li><strong>Sekundär:</strong> H<sub>1</sub>-Blocker (<span class="ov-drug" data-drug="Clemastin">Clemastin</span> / <span class="ov-drug" data-drug="Dimetinden">Dimetinden</span>) + Glucocorticoid (<span class="ov-drug" data-drug="Prednisolon">Prednisolon</span> / <span class="ov-drug" data-drug="Dexamethason">Dexamethason</span> i.v.) gegen Spätreaktion</li>
      <li><strong>Rezeptor-Merke:</strong> H<sub>1</sub> (G<sub>q</sub>: Allergie, Juckreiz, Ödem, Bronchokonstriktion) · H<sub>2</sub> (G<sub>s</sub>: Magensäure)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Migräne – Akuttherapie</div>
    <ul class="ov-list">
      <li><strong>Leichte Attacken:</strong> <span class="ov-drug" data-drug="Ibuprofen">Ibuprofen</span>, <span class="ov-drug" data-drug="Acetylsalicylsäure">ASS</span>, <span class="ov-drug" data-drug="Naproxen">Naproxen</span>, <span class="ov-drug" data-drug="Paracetamol">Paracetamol</span> (+ <span class="ov-drug" data-drug="Metoclopramid">MCP</span> gegen Übelkeit)</li>
      <li><strong>Triptane (5-HT<sub>1B/1D</sub>-Agonisten):</strong> <span class="ov-drug" data-drug="Sumatriptan">Sumatriptan</span> (s.c./nasal/p.o.), <span class="ov-drug" data-drug="Rizatriptan">Rizatriptan</span>, <span class="ov-drug" data-drug="Zolmitriptan">Zolmitriptan</span>, <span class="ov-drug" data-drug="Naratriptan">Naratriptan</span> (längste HWZ)</li>
      <li><strong>Wirkung Triptane:</strong> kraniale Vasokonstriktion &amp; Hemmung der CGRP-/Substanz-P-Freisetzung (trigeminovaskulär)</li>
      <li><strong>KI Triptane:</strong> <strong>KHK</strong>, Z. n. Infarkt/Schlaganfall, unkontrollierte Hypertonie, pAVK · <span class="ov-drug" data-drug="Ergotamin">Ergotamin</span> obsolet (Ergotismus)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Migräne – Prophylaxe &amp; Med.-Kopfschmerz</div>
    <ul class="ov-list">
      <li><strong>1. Wahl Prophylaxe:</strong> Betablocker (<span class="ov-drug" data-drug="Metoprolol">Metoprolol</span>, <span class="ov-drug" data-drug="Propranolol">Propranolol</span>), <span class="ov-drug" data-drug="Topiramat">Topiramat</span>, <span class="ov-drug" data-drug="Amitriptylin">Amitriptylin</span>, <span class="ov-drug" data-drug="Flunarizin">Flunarizin</span></li>
      <li><strong>CGRP-Antikörper:</strong> <span class="ov-drug" data-drug="Erenumab">Erenumab</span> (Rezeptor-AK) u. a. s.c. bei therapierefraktärer Migräne</li>
      <li><strong>Achtung MOH:</strong> Triptane/Analgetika an &lt; 10 Tagen/Monat einnehmen → sonst <strong>Medikamentenübergebrauchskopfschmerz</strong></li>
    </ul>
  </div>
</div>`,
  },

  'anaesthetika-schema': {
    title: 'Kurzübersicht: Lokalanästhetika, Narkotika & Muskelrelaxanzien (Dellas Kap. 17)',
    caption: 'Lokalanästhetika blockieren spannungsabhängige Na⁺-Kanäle von intrazellulär (zuerst dünne marklose C-/Aδ-Schmerzfasern). Bupivacain ist am kardiotoxischsten (Antidot: Lipidemulsion). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Anästhetika- und Muskelrelaxanzien-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Lokalanästhetika (Na<sup>+</sup>-Kanal-Block)</div>
    <ul class="ov-list">
      <li><strong>Säureamide (2 „i“):</strong> <span class="ov-drug" data-drug="Lidocain">Lidocain</span>, <span class="ov-drug" data-drug="Bupivacain">Bupivacain</span> (lang, stark <strong>kardiotoxisch</strong>!), <span class="ov-drug" data-drug="Ropivacain">Ropivacain</span>, <span class="ov-drug" data-drug="Mepivacain">Mepivacain</span>, <span class="ov-drug" data-drug="Articain">Articain</span>, <span class="ov-drug" data-drug="Prilocain">Prilocain</span> (Met-Hb!)</li>
      <li><strong>Ester (1 „i“):</strong> <span class="ov-drug" data-drug="Procain">Procain</span>, <span class="ov-drug" data-drug="Tetracain">Tetracain</span> → rasche Spaltung durch Plasmacholinesterase (Allergie über PABA!)</li>
      <li><strong>Schwache Basen (pK<sub>a</sub> 7,7–9):</strong> im sauren Entzündungsgewebe stärker ionisiert → schlechte Membranpassage → geringere Wirkung</li>
      <li><strong>Systemische Toxizität (LAST):</strong> ZNS-Krampfanfälle, Herzstillstand → Antidot: <span class="ov-drug" data-drug="Lipidemulsion">Lipidemulsion</span> 20 % i.v.</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Injektionsnarkotika (i.v.)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Propofol">Propofol</span> (GABA<sub>A</sub>): Standard zur <strong>Einleitung &amp; TIVA-Aufrechterhaltung</strong>; antiemetisch; UAW: RR↓, Atemdepression, PRIS</li>
      <li><span class="ov-drug" data-drug="Ketamin">Ketamin</span> / <span class="ov-drug" data-drug="Esketamin">Esketamin</span> (<strong>NMDA-Antagonist</strong>): stark <strong>analgetisch</strong> + dissoziative Anästhesie + Amnesie, Kreislauf/Atmung stabil (RR↑, Albträume → + Midazolam)</li>
      <li><span class="ov-drug" data-drug="Thiopental">Thiopental</span> (Barbiturat): schneller Wirkeintritt, rasches Erwachen durch <strong>Umverteilung</strong> (Hirn → Muskel → Fett), Kumulation bei Dauerinfusion</li>
      <li><span class="ov-drug" data-drug="Etomidat">Etomidat</span>: kreislaufstabil, aber <strong>NNR-Suppression</strong> (11β-Hydroxylase ↓) → keine Dauerinfusion!</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Inhalationsnarkotika &amp; Maligne Hyperthermie</div>
    <ul class="ov-list">
      <li><strong>Volatile Anästhetika:</strong> <span class="ov-drug" data-drug="Sevofluran">Sevofluran</span>, <span class="ov-drug" data-drug="Desfluran">Desfluran</span>, <span class="ov-drug" data-drug="Isofluran">Isofluran</span> → niedrige Blut-Gas-Löslichkeit = schnelleres An-/Abfluten; Potenz = 1/MAC</li>
      <li><span class="ov-drug" data-drug="Lachgas">Lachgas</span> (N<sub>2</sub>O): gut analgetisch, geringe Potenz (MAC &gt; 100 %), diffundiert in luftgefüllte Hohlräume, hemmt Vit.-B<sub>12</sub>-Stoffwechsel</li>
      <li><strong>Maligne Hyperthermie:</strong> Trigger = <strong>volatile Anästhetika + <span class="ov-drug" data-drug="Succinylcholin">Succinylcholin</span></strong> (RYR1-Mutation → Ca<sup>2+</sup>-Flut, Rigor, CO<sub>2</sub>↑↑, Fieber)</li>
      <li><strong>Antidot MH:</strong> <span class="ov-drug" data-drug="Dantrolen">Dantrolen</span> i.v. (hemmt Ryanodin-Rezeptor RYR1 im sarkoplasmatischen Retikulum!)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Muskelrelaxanzien (N<sub>M</sub>-Rezeptor)</div>
    <ul class="ov-list">
      <li><strong>Depolarisierend:</strong> <span class="ov-drug" data-drug="Succinylcholin">Succinylcholin</span> (<span class="ov-drug" data-drug="Suxamethonium">Suxamethonium</span>): Blitzintubation (sehr kurz, Faszikulationen) → UAW: <strong>Hyperkaliämie</strong>, MH, Bradykardie/Tachykardie</li>
      <li><strong>Nicht-depolarisierend (kompetitiv):</strong> <span class="ov-drug" data-drug="Rocuronium">Rocuronium</span>, <span class="ov-drug" data-drug="Vecuronium">Vecuronium</span>, <span class="ov-drug" data-drug="Atracurium">Atracurium</span> / <span class="ov-drug" data-drug="Cisatracurium">Cisatracurium</span> (Hofmann-Elimination!)</li>
      <li><strong>Antagonisierung:</strong> <span class="ov-drug" data-drug="Neostigmin">Neostigmin</span> (+ Atropin) oder gezielt <span class="ov-drug" data-drug="Sugammadex">Sugammadex</span> (verkapselt Rocuronium/Vecuronium)</li>
      <li><strong>Verstärkung der Blockade:</strong> <strong>Aminoglykoside</strong> (<span class="ov-drug" data-drug="Gentamicin">Gentamicin</span>), Magnesium, volatile Anästhetika</li>
    </ul>
  </div>
</div>`,
  },

  'sedativa-hypnotika-schema': {
    title: 'Kurzübersicht: Benzodiazepine, Z-Substanzen & Barbiturate (Dellas Kap. 18)',
    caption: 'Benzodiazepine steigern die Öffnungsfrequenz des GABA-A-Cl⁻-Kanals (nur bei vorhandenem GABA → hohe therapeutische Breite), Barbiturate verlängern die Öffnungsdauer (direkt aktivierend → Atemstillstand!). Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Benzodiazepine- und Hypnotika-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">Wirkmechanismus &amp; 5 Effekte</div>
    <ul class="ov-list">
      <li><strong>GABA<sub>A</sub>-Rezeptor (Cl<sup>−</sup>-Kanal):</strong> allosterische Bindung → <strong>Öffnungsfrequenz ↑</strong> → Cl<sup>−</sup>-Einstrom ↑ → Hyperpolarisation</li>
      <li><strong>5 Hauptwirkungen:</strong> anxiolytisch, sedierend/hypnotisch, antikonvulsiv, zentral muskelrelaxierend, <strong>anterograde Amnesie</strong> (aber <strong>nicht</strong> antipsychotisch &amp; nicht analgetisch!)</li>
      <li><strong>Z-Substanzen:</strong> <span class="ov-drug" data-drug="Zolpidem">Zolpidem</span>, <span class="ov-drug" data-drug="Zopiclon">Zopiclon</span> → binden selektiver an α<sub>1</sub>-Untereinheit (v. a. hypnotisch; ebenfalls Suchtgefahr!)</li>
      <li><strong>Alternative (ohne Sucht):</strong> <span class="ov-drug" data-drug="Buspiron">Buspiron</span> (5-HT<sub>1A</sub>-Partialagonist, Anxiolyse verzögert, nicht sedierend)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Wirkdauer &amp; Klinische Auswahl</div>
    <ul class="ov-list">
      <li><strong>Sehr kurz/kurz:</strong> <span class="ov-drug" data-drug="Midazolam">Midazolam</span> (Sedierung bei Endoskopie, Prämedikation, Status epilepticus)</li>
      <li><strong>Mittellang (v. a. Glucuronidierung):</strong> <span class="ov-drug" data-drug="Lorazepam">Lorazepam</span> (Angst, Status, Geriatrie: 0,5 mg abends), <span class="ov-drug" data-drug="Oxazepam">Oxazepam</span>, <span class="ov-drug" data-drug="Temazepam">Temazepam</span>, <span class="ov-drug" data-drug="Alprazolam">Alprazolam</span></li>
      <li><strong>Lang (aktive Metabolite → Kumulation!):</strong> <span class="ov-drug" data-drug="Diazepam">Diazepam</span> (Desmethyldiazepam, HWZ &gt; 50 h!), <span class="ov-drug" data-drug="Clonazepam">Clonazepam</span>, <span class="ov-drug" data-drug="Flunitrazepam">Flunitrazepam</span></li>
      <li><strong>Merke „LOT“ (Leber/Alter):</strong> <strong>L</strong>orazepam, <strong>O</strong>xazepam, <strong>T</strong>emazepam werden direkt glucuronidiert (keine CYP-Phase-I-Metabolite!)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Barbiturate &amp; Abgrenzung</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Phenobarbital">Phenobarbital</span> (Epilepsie-Reserve), <span class="ov-drug" data-drug="Thiopental">Thiopental</span> (Narkose)</li>
      <li><strong>Mechanismus:</strong> verlängern <strong>Öffnungsdauer</strong> des GABA<sub>A</sub>-Kanals &amp; öffnen ihn hochdosiert auch <strong>ohne GABA</strong> → hohe Gefahr der <strong>Atemdepression</strong>!</li>
      <li><strong>CYP-Induktor:</strong> Phenobarbital induziert massiv CYP-Enzyme &amp; UGT (Wirkverlust anderer Medikamente)</li>
      <li><strong>Intoxikation Barbiturate:</strong> schwache Säuren → <strong>Harnalkalisierung</strong> (NaHCO<sub>3</sub>) beschleunigt renale Elimination (Ion trapping)!</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">UAW, Abhängigkeit &amp; Antidot</div>
    <ul class="ov-list">
      <li><strong>Abhängigkeit &amp; Toleranz:</strong> bereits nach 2–4 Wochen; abruptes Absetzen → Rebound-Schlaflosigkeit, Unruhe, Krampfanfälle (langsam ausschleichen!)</li>
      <li><strong>Weitere Risiken:</strong> Sturzgefahr &amp; paradoxe Erregung im Alter, <strong>Atemdepression v. a. mit Alkohol/Opioiden</strong>, neonatales Entzugssyndrom („Floppy Infant“)</li>
      <li><strong>Antidot Benzodiazepine/Z-Drugs:</strong> <span class="ov-drug" data-drug="Flumazenil">Flumazenil</span> i.v. (kompetitiver Antagonist; <strong>kurze HWZ ~1 h</strong> → Re-Sedierung überwachen!; unwirksam bei Barbituraten!)</li>
    </ul>
  </div>
</div>`,
  },

  'parkinson-schema': {
    title: 'Kurzübersicht: Antiparkinsonmittel (Dellas Kap. 22)',
    caption: 'Therapieziel ist der Ausgleich des striatalen Dopaminmangels (und relativen ACh-Überschusses). L-DOPA immer mit peripherem Decarboxylasehemmer kombinieren und getrennt von eiweißreichen Mahlzeiten einnehmen! Wirkstoffe aus der aktuellen Frage sind blau hervorgehoben.',
    defaultOpen: true,
    svg: `
<div class="ov-grid" role="region" aria-label="Antiparkinsonmittel-Kurzübersicht">
  <div class="ov-card">
    <div class="ov-title pk-primary">L-DOPA + Decarboxylasehemmer (Goldstandard)</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Levodopa">Levodopa</span> (L-DOPA) passiert die ${abbrHtml('BHS', 'Blut-Hirn-Schranke')} über den ${abbrHtml('LNAA', 'Large Neutral Amino Acid Transporter')}-Transporter → <strong>eiweißreiche Mahlzeiten hemmen Resorption &amp; ZNS-Aufnahme!</strong></li>
      <li><strong>Fixe Kombi (immer!):</strong> + <span class="ov-drug" data-drug="Carbidopa">Carbidopa</span> oder <span class="ov-drug" data-drug="Benserazid">Benserazid</span> (periphere ${abbrHtml('DDC', 'DOPA-Decarboxylase')}-Hemmer, nicht BHS-gängig → periphere UAW ↓, ZNS-Verfügbarkeit ↑)</li>
      <li><strong>Akute UAW:</strong> Übelkeit (Therapie: <span class="ov-drug" data-drug="Domperidon">Domperidon</span>, NIE MCP!), <strong>orthostatische Hypotonie</strong>, Psychosen/Halluzinationen</li>
      <li><strong>Langzeit-UAW:</strong> Wirkfluktuationen (<strong>Wearing-off, On-Off</strong>) &amp; Dyskinesien (nach 3–5 Jahren)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-success">Dopaminagonisten (D<sub>2</sub>/D<sub>3</sub>)</div>
    <ul class="ov-list">
      <li><strong>Nicht-ergolin (1. Wahl):</strong> <span class="ov-drug" data-drug="Ropinirol">Ropinirol</span>, <span class="ov-drug" data-drug="Pramipexol">Pramipexol</span>, <span class="ov-drug" data-drug="Rotigotin">Rotigotin</span> (Pflaster) · <span class="ov-drug" data-drug="Apomorphin">Apomorphin</span> (s.c. bei Off-Phasen; stark emetogen)</li>
      <li><strong>Ergolin (Reserve!):</strong> <span class="ov-drug" data-drug="Bromocriptin">Bromocriptin</span>, <span class="ov-drug" data-drug="Cabergolin">Cabergolin</span> → Risiko <strong>Herzklappen- &amp; Retroperitonealfibrose</strong> (5-HT<sub>2B</sub>)!</li>
      <li><strong>Vorteil:</strong> längere HWZ → weniger Fluktuationen/Dyskinesien als L-DOPA (oft initial bei jüngeren Patienten)</li>
      <li><strong>UAW:</strong> Tagesmüdigkeit/Schlafattacken, <strong>Impulskontrollstörungen</strong> (Spielsucht, Hypersexualität), Halluzinationen, Orthostase</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title pk-warn">Abbauhemmer (MAO-B &amp; COMT)</div>
    <ul class="ov-list">
      <li><strong>MAO-B-Hemmer (zentral):</strong> <span class="ov-drug" data-drug="Selegilin">Selegilin</span>, <span class="ov-drug" data-drug="Rasagilin">Rasagilin</span>, <span class="ov-drug" data-drug="Safinamid">Safinamid</span> → bremsen Dopaminabbau im ZNS (Monotherapie früh oder Add-on)</li>
      <li><strong>COMT-Hemmer (nur mit L-DOPA!):</strong> <span class="ov-drug" data-drug="Entacapon">Entacapon</span>, <span class="ov-drug" data-drug="Opicapon">Opicapon</span> (peripher, verlängern L-DOPA-HWZ → gegen Wearing-off; Urin orange)</li>
      <li><span class="ov-drug" data-drug="Tolcapon">Tolcapon</span> (zentral + peripher): nur Reserve wegen Gefahr <strong>tödlicher Hepatitiden</strong> (Leberwerte kontrollieren!)</li>
      <li><strong>Interaktion:</strong> MAO-B-Hemmer nicht unbedacht mit SSRI/SNRI/Pethidin kombinieren (Serotonin-Syndrom)</li>
    </ul>
  </div>

  <div class="ov-card">
    <div class="ov-title ov-danger">Weitere Ansätze &amp; Kontraindikationen</div>
    <ul class="ov-list">
      <li><span class="ov-drug" data-drug="Amantadin">Amantadin</span> (NMDA-Antagonist): wirksam bei <strong>L-DOPA-Dyskinesien</strong> &amp; akinetischer Krise (i.v.); UAW: Livedo reticularis, QT↑</li>
      <li><span class="ov-drug" data-drug="Biperiden">Biperiden</span> (zentrales Anticholinergikum): bessert v. a. <strong>Tremor</strong> &amp; Neuroleptika-Frühdyskinesie (<strong>nicht</strong> gegen Hypokinese!; Delir/Demenz-Risiko)</li>
      <li><strong>Streng kontraindiziert bei Parkinson:</strong> klassische D<sub>2</sub>-Blocker (<span class="ov-drug" data-drug="Haloperidol">Haloperidol</span>, <span class="ov-drug" data-drug="Metoclopramid">MCP</span>) → bei Psychose nur Clozapin/Quetiapin!</li>
    </ul>
  </div>
</div>`,
  },
};

export const DIAGRAM_CATEGORIES = [
  { id: 'all', label: 'Alle' },
  { id: 'formula', label: 'Formeln & Kurven' },
  { id: 'mechanism', label: 'Mechanismen & Kaskaden' },
  { id: 'drugs', label: 'Wirkstoffgruppen' },
];

export const DIAGRAM_META = {
  'pk-formeln': { category: 'formula', shortTitle: 'Formelkarte Pharmakokinetik', chapters: 'Kap. 01' },
  'dosierung-formeln': { category: 'formula', shortTitle: 'Formelkarte Dosierung & Verdünnung', chapters: 'Kap. 01 · Dosierungen' },
  'dosis-wirkung': { category: 'formula', shortTitle: 'Dosis-Wirkungs-Kurve', chapters: 'Kap. 01' },
  'steady-state': { category: 'formula', shortTitle: 'Steady-State-Anflutung', chapters: 'Kap. 01' },
  'kinetik-ordnung': { category: 'formula', shortTitle: 'Eliminationskinetik (1. vs. 0. Ordnung)', chapters: 'Kap. 01' },
  'auc-bioverfuegbarkeit': { category: 'formula', shortTitle: 'Bioverfügbarkeit (AUC / Cmax / tmax)', chapters: 'Kap. 01' },
  'raas-schema': { category: 'mechanism', shortTitle: 'RAAS-Kaskade', chapters: 'Kap. 03 · 26 · 27' },
  'gerinnung-schema': { category: 'mechanism', shortTitle: 'Gerinnungskaskade & Antikoagulanzien', chapters: 'Kap. 06 · 29' },
  'nephron-diuretika': { category: 'mechanism', shortTitle: 'Nephron & Diuretika-Angriffspunkte', chapters: 'Kap. 07 · 31' },
  'adrenozeptor-schema': { category: 'mechanism', shortTitle: 'Adrenozeptoren (α₁/α₂/β₁/β₂)', chapters: 'Kap. 02' },
  'betablocker-schema': { category: 'drugs', shortTitle: 'Betablocker', chapters: 'Kap. 02 · 05 · 26 · 27' },
  'parasympathikus-schema': { category: 'drugs', shortTitle: 'Parasympathikus & Muskelrelaxanzien', chapters: 'Kap. 02 · 17' },
  'vasodilatatoren-schema': { category: 'drugs', shortTitle: 'Calciumkanalblocker & Vasodilatatoren', chapters: 'Kap. 04 · 26 · 28' },
  'antiarrhythmika-schema': { category: 'drugs', shortTitle: 'Antiarrhythmika (Vaughan-Williams)', chapters: 'Kap. 05' },
  'asthma-copd-schema': { category: 'drugs', shortTitle: 'Asthma & COPD', chapters: 'Kap. 14 · 33' },
  'gi-trakt-schema': { category: 'drugs', shortTitle: 'GI-Trakt & Antiemetika', chapters: 'Kap. 15 · 34' },
  'antidiabetika-schema': { category: 'drugs', shortTitle: 'Antidiabetika & Insuline', chapters: 'Kap. 11 · 37' },
  'schilddruese-schema': { category: 'drugs', shortTitle: 'Schilddrüse & Thyreostatika', chapters: 'Kap. 12.2 · 35' },
  'glucocorticoide-schema': { category: 'drugs', shortTitle: 'Glucocorticoide', chapters: 'Kap. 09.2' },
  'sexualhormone-schema': { category: 'drugs', shortTitle: 'Sexualhormone & Hormontherapie', chapters: 'Kap. 09.1' },
  'lipide-gicht-schema': { category: 'drugs', shortTitle: 'Lipidsenker & Gichttherapie', chapters: 'Kap. 13 · 38' },
  'histamin-migraene-schema': { category: 'drugs', shortTitle: 'Histamin, Anaphylaxie & Migräne', chapters: 'Kap. 10 · 42' },
  'analgetika-schema': { category: 'drugs', shortTitle: 'Analgetika (NSAR & Opioide)', chapters: 'Kap. 16 · 39' },
  'anaesthetika-schema': { category: 'drugs', shortTitle: 'Lokalanästhetika, Narkotika & Relaxanzien', chapters: 'Kap. 17' },
  'sedativa-hypnotika-schema': { category: 'drugs', shortTitle: 'Benzodiazepine, Z-Drugs & Barbiturate', chapters: 'Kap. 18' },
  'neuroleptika-schema': { category: 'drugs', shortTitle: 'Neuroleptika (Antipsychotika)', chapters: 'Kap. 19' },
  'antidepressiva-schema': { category: 'drugs', shortTitle: 'Antidepressiva & Phasenprophylaxe', chapters: 'Kap. 20 · 43' },
  'antiepileptika-schema': { category: 'drugs', shortTitle: 'Antiepileptika', chapters: 'Kap. 21 · 42' },
  'parkinson-schema': { category: 'drugs', shortTitle: 'Antiparkinsonmittel', chapters: 'Kap. 22' },
  'antibiotika-schema': { category: 'drugs', shortTitle: 'Antibiotika & Tuberkulostatika', chapters: 'Kap. 23 · 41' },
  'antimykotika-virostatika-schema': { category: 'drugs', shortTitle: 'Antimykotika, Virustatika & Parasiten', chapters: 'Kap. 23' },
  'zytostatika-schema': { category: 'drugs', shortTitle: 'Zytostatika & Tumortherapie', chapters: 'Kap. 24' },
  'immunsuppressiva-schema': { category: 'drugs', shortTitle: 'Immunsuppressiva & DMARDs', chapters: 'Kap. 25 · 40' },
  'antidote-schema': { category: 'drugs', shortTitle: 'Toxikologie & Antidote', chapters: 'Kap. 46' },
};

export function getAllDiagramEntries() {
  return Object.keys(DIAGRAM_META)
    .filter((id) => Boolean(DIAGRAMS[id]))
    .map((id) => ({
      id,
      ...DIAGRAMS[id],
      ...(DIAGRAM_META[id] || { category: 'drugs', shortTitle: DIAGRAMS[id].title, chapters: '' }),
    }));
}

export function getDiagram(id) {
  return DIAGRAMS[id] || null;
}

// Structured step-by-step HTML formulas (Originalformel -> Eingesetzt -> Lösung)
// for all pharmacokinetic & pharmacological calculation questions
const Q600_FORMULA = {
  steps: [
    {
      title: 'Erhaltungsdosis (Intervall τ)',
      formula: `${V.DE} = ${frac(`${V.CL} · ${V.Css} · ${V.tau}`, V.F)}`,
      plugged: `${V.DE} = ${frac(`${qty('8', 'L', 'h')} · ${qty('5', 'mg', 'L')} · 8 h`, '1')}`,
      result: `${V.DE} = 320 mg`,
    },
  ],
  note: 'Bei i.v.-Gabe beträgt die Bioverfügbarkeit F = 1 (100 %).',
};

export const SOLUTION_FORMULAS = {
  3: {
    steps: [
      {
        title: '1. Anzahl der Halbwertszeiten (08:00 → 14:00 Uhr = 6 h)',
        formula: `${mv('n')} = ${frac(mv('t'), V.t12)}`,
        plugged: `${mv('n')} = ${frac('6 h', '3 h')}`,
        result: `${mv('n')} = 2 ${V.HWZ} → 1 − (½)<sup>2</sup> = 75 % = 0,75`,
      },
      {
        title: '2. Steady-State-Konzentration',
        formula: `${V.Css} = ${frac(Ct, `1 − ${halfN}`)}`,
        plugged: `${V.Css} = ${frac(qty('60', 'µg', 'mL'), '0,75')}`,
        result: `${V.Css} = ${qty('80', 'µg', 'mL')}`,
      },
    ],
  },

  4: {
    steps: [
      {
        title: 'Bioverfügbarkeit F',
        formula: `${V.F} = ${frac(V.AUCoral, V.AUCiv)}`,
        plugged: `${V.F}<sub>S</sub> = ${frac(qty('100', 'mg·h', 'L'), qty('120', 'mg·h', 'L'))}`,
        result: `${V.F}<sub>S</sub> ≈ 0,83 = 83 % → Substanz S`,
      },
    ],
    note: 'Zum Vergleich: P = 50/600 ≈ 8,3 % · Q = 200/2000 = 10 % · R = 30/400 = 7,5 % · T = 45/90 = 50 %.',
  },

  5: {
    steps: [
      {
        title: 'Steady-State-Spiegel',
        formula: `${V.Css} = ${frac('Infusionsrate', V.CL)}`,
        plugged: `${V.Css} = ${frac(qty('1,92', 'mg', 'min'), qty('0,64', 'L', 'min'))}`,
        result: `${V.Css} = ${qty('3,0', 'mg', 'L')}`,
      },
    ],
    note: 'Einheitenumrechnung: CL = 640 mL/min = 0,64 L/min.',
  },

  26: {
    steps: [
      {
        title: 'Erhaltungsdosis (Intervall τ)',
        formula: `${V.DE} = ${frac(`${V.CL} · ${V.Css} · ${V.tau}`, V.F)}`,
        plugged: `${V.DE} = ${frac(`${qty('7', 'L', 'h')} · ${qty('1', 'µg', 'L')} · 24 h`, '0,7')}`,
        result: `${V.DE} = ${qty('240', 'µg', 'Tag')} = ${qty('0,24', 'mg', 'Tag')}`,
      },
    ],
    note: 'Bioverfügbarkeit F = 70 % = 0,7; Dosierungsintervall τ = 1 Tag = 24 h.',
  },

  31: {
    steps: [
      {
        title: '1. Eliminationsrate (Kinetik 0. Ordnung)',
        formula: `${mv('k')} = ${frac(`Δ${mv('C')}`, `Δ${mv('t')}`)}`,
        plugged: `${mv('k')} = ${frac(`${qty('8', 'mg', 'L')} − ${qty('7', 'mg', 'L')}`, '4 h − 3 h')}`,
        result: `${mv('k')} = ${qty('1', 'mg', 'L·h')}`,
      },
      {
        title: '2. Anfangskonzentration',
        formula: `${V.C0} = ${Ct} + ${mv('k')} · ${mv('t')}`,
        plugged: `${V.C0} = ${qty('8', 'mg', 'L')} + ${qty('1', 'mg', 'L·h')} · 3 h`,
        result: `${V.C0} = ${qty('11', 'mg', 'L')}`,
      },
    ],
    note: 'Bei Kinetik 0. Ordnung wird pro Stunde konstant dieselbe Menge eliminiert (linearer Abfall).',
  },

  33: {
    steps: [
      {
        title: 'Aufgenommene Dosis',
        formula: `${mv('D')} ≈ ${frac(`${mv('C')} · ${V.Vd}`, V.F)}`,
        plugged: `${mv('D')} ≈ ${frac(`${qty('80', 'mg', 'L')} · 35 L`, '1')}`,
        result: `${mv('D')} ≈ 2800 mg = 2,8 g`,
      },
    ],
    note: 'Bei praktisch vollständiger Bioverfügbarkeit (F ≈ 1); die Elimination über 2 h (bei t1/2 = 7,5 h) wird in dieser Aufgabe vernachlässigt.',
  },

  200: {
    steps: [
      {
        title: '1. Henderson-Hasselbalch (schwache Base)',
        formula: `${frac('[BH<sup>+</sup>]', '[B]')} = 10<sup>${V.pKa} − ${V.pH}</sup>`,
        plugged: `${frac('[BH<sup>+</sup>]', '[B]')} = 10<sup>7,7 − 6,7</sup> = 10<sup>1</sup>`,
        result: `${frac('[BH<sup>+</sup>]', '[B]')} = 10 : 1`,
      },
      {
        title: '2. Nicht-ionisierter Anteil [B]',
        formula: `Anteil<sub>B</sub> = ${frac('1', `1 + 10<sup>${V.pKa} − ${V.pH}</sup>`)}`,
        plugged: `Anteil<sub>B</sub> = ${frac('1', '1 + 10')} = ${frac('1', '11')}`,
        result: 'Anteil<sub>B</sub> ≈ 9,1 % ≈ 10 %',
      },
    ],
    note: 'Deshalb wirken LA im sauren, entzündeten Gewebe schlechter (geringerer membranpermeabler, ungeladener Anteil).',
  },

  252: {
    steps: [
      {
        title: '1. Anfangskonzentration nach 2 HWZ (t = 2 h, t1/2 = 1 h)',
        formula: `${V.C0} = ${frac(Ct, halfN)}`,
        plugged: `${V.C0} = ${frac(qty('0,75', 'mg', 'L'), '(½)<sup>2</sup>')} = ${frac(qty('0,75', 'mg', 'L'), '0,25')}`,
        result: `${V.C0} = ${qty('3,0', 'mg', 'L')}`,
      },
      {
        title: '2. Ursprünglich injizierte Dosis',
        formula: `${D0} = ${V.C0} · ${V.Vd}`,
        plugged: `${D0} = ${qty('3,0', 'mg', 'L')} · 130 L`,
        result: `${D0} = 390 mg`,
      },
    ],
  },

  258: {
    steps: [
      {
        title: 'Dosisanpassung (Clearance)',
        formula: `${Dneu} = ${Dnorm} · ${frac(`${V.CL}<sub>neu</sub>`, `${V.CL}<sub>normal</sub>`)}`,
        plugged: `${Dneu} = 100 mg · 0,5`,
        result: `${Dneu} = 50 mg`,
      },
    ],
    note: 'Gentamicin wird fast rein renal eliminiert → Dosis proportional zur Kreatinin-Clearance reduzieren.',
  },

  331: {
    steps: [
      {
        title: 'Initialdosis (Loading Dose)',
        formula: `${V.DL} = ${V.Cziel} · ${V.Vd}`,
        plugged: `${V.DL} = ${qty('20', 'mg', 'L')} · 30 L`,
        result: `${V.DL} = 600 mg`,
      },
    ],
    note: 'Die Initialdosis hängt nur von Zielkonzentration und Vd ab – nicht von CL oder HWZ.',
  },

  333: {
    steps: [
      {
        title: '1. Anfangskonzentration nach 2 HWZ (t = 6 h, t1/2 = 3 h)',
        formula: `${V.C0} = ${frac(Ct, halfN)}`,
        plugged: `${V.C0} = ${frac(qty('0,25', 'mg', 'L'), '(½)<sup>2</sup>')} = ${frac(qty('0,25', 'mg', 'L'), '0,25')}`,
        result: `${V.C0} = ${qty('1,0', 'mg', 'L')}`,
      },
      {
        title: '2. Injizierte Dosis',
        formula: `${D0} = ${V.C0} · ${V.Vd}`,
        plugged: `${D0} = ${qty('1,0', 'mg', 'L')} · 200 L`,
        result: `${D0} = 200 mg`,
      },
    ],
  },

  361: {
    steps: [
      {
        title: '1. Bisherige Einzeldosis (alle 8 h)',
        formula: `${Dnorm} = ${frac('Dosis', 'kg')} · ${V.KG}`,
        plugged: `${Dnorm} = ${qty('5', 'mg', 'kg')} · 72 kg`,
        result: `${Dnorm} = 360 mg`,
      },
      {
        title: '2. Anpassung bei halbierter Clearance',
        formula: `${Dneu} = ${Dnorm} · ${frac(`${V.CL}<sub>neu</sub>`, `${V.CL}<sub>normal</sub>`)}`,
        plugged: `${Dneu} = 360 mg · 0,5`,
        result: `${Dneu} = 180 mg alle 8 h`,
      },
    ],
  },

  362: {
    steps: [
      {
        title: '1. Anfangskonzentration C0 (2 mg = 2000 µg)',
        formula: `${V.C0} = ${frac(mv('D'), V.Vd)}`,
        plugged: `${V.C0} = ${frac('2000 µg', '10 L')}`,
        result: `${V.C0} = ${qty('200', 'µg', 'L')}`,
      },
      {
        title: '2. Anzahl HWZ & Halbwertszeit',
        align: false,
        formula: `${frac(Ct, V.C0)} = ${halfN} &nbsp;→&nbsp; ${V.t12} = ${frac(mv('t'), mv('n'))}`,
        plugged: `${frac(qty('50', 'µg', 'L'), qty('200', 'µg', 'L'))} = ¼ = (½)<sup>2</sup> (${mv('n')} = 2) &nbsp;→&nbsp; ${V.t12} = ${frac('6 h', '2')}`,
        result: `${V.t12} = 3 h`,
      },
    ],
  },

  363: {
    steps: [
      {
        title: '1. Verteilungsvolumen',
        formula: `${V.Vd} = ${mv('V')}<sub>d/kg</sub> · ${V.KG}`,
        plugged: `${V.Vd} = ${qty('0,5', 'L', 'kg')} · 70 kg`,
        result: `${V.Vd} = 35 L`,
      },
      {
        title: '2. Initialdosis (Loading Dose)',
        formula: `${V.DL} = ${V.Cziel} · ${V.Vd}`,
        plugged: `${V.DL} = ${qty('15', 'mg', 'L')} · 35 L`,
        result: `${V.DL} = 525 mg`,
      },
    ],
  },

  364: {
    steps: [
      {
        title: 'Clearance (Steady State)',
        formula: `${V.CL} = ${frac('Dosisrate', V.Css)}`,
        plugged: `${V.CL} = ${frac(qty('1000', 'mg', 'Tag'), qty('1,5', 'mg', 'L'))} = ${frac('667 L', '24 h')}`,
        result: `${V.CL} ≈ ${qty('27,8', 'L', 'h')} → am nächsten: ${qty('29,8', 'L', 'h')}`,
      },
    ],
    note: 'Tagesdosis = 2 × 500 mg = 1000 mg/Tag. Im Originaltext unsauber gerechnet – 29,8 L/h liegt am nächsten.',
  },

  371: {
    steps: [
      {
        title: '1. Anzahl benötigter Halbwertszeiten',
        formula: `${frac(V.C0, `${mv('C')}<sub>Schwelle</sub>`)} = 2<sup>${mv('n')}</sup>`,
        plugged: '8 = 2<sup>3</sup>',
        result: `${mv('n')} = 3 ${V.HWZ}`,
      },
      {
        title: '2. Dauer bis unter die Toxizitätsschwelle',
        formula: `${mv('t')} = ${mv('n')} · ${V.t12}`,
        plugged: `${mv('t')} = 3 · 56 h`,
        result: `${mv('t')} = 168 h = 7 Tage`,
      },
    ],
  },

  505: {
    steps: [
      {
        title: 'Dosisanpassung (i.v. & Clearance)',
        formula: `${frac(`${V.DE}<sub>,i.v.,neu</sub>`, `${V.DE}<sub>,oral</sub>`)} = ${frac(`${V.CL}<sub>neu</sub>`, `${V.CL}<sub>normal</sub>`)} · ${V.F}`,
        plugged: `${frac(`${V.DE}<sub>,i.v.,neu</sub>`, `${V.DE}<sub>,oral</sub>`)} = 0,5 · 0,5`,
        result: '= 0,25 = 25 % der oralen Normaldosis',
      },
    ],
    note: 'i.v. statt p.o. bei F = 50 % halbiert die Dosis (× 0,5); Clearance auf 50 % reduziert halbiert sie nochmals (× 0,5).',
  },

  565: {
    steps: [
      {
        title: 'Erhaltungsdosis (Intervall τ)',
        formula: `${V.DE} = ${frac(`${V.CL} · ${V.Css} · ${V.tau}`, V.F)}`,
        plugged: `${V.DE} = ${frac(`${qty('3,6', 'L', 'h')} · ${qty('5', 'mg', 'L')} · 6 h`, '1')}`,
        result: `${V.DE} = 108 mg`,
      },
    ],
    note: 'Einheitenumrechnung: CL = 60 mL/min = 0,06 L/min = 3,6 L/h; bei i.v.-Gabe gilt F = 1.',
  },

  566: {
    steps: [
      {
        title: 'Halbwertszeit (1. Ordnung)',
        formula: `${V.t12} = ${frac(`0,693 · ${V.Vd}`, V.CL)}`,
        plugged: `${V.t12} = ${frac('0,693 · 35 L', qty('0,7', 'L', 'h'))}`,
        result: `${V.t12} = 34,65 h ≈ 35 h`,
      },
    ],
  },

  588: {
    steps: [
      {
        title: '1. Anzahl der Halbwertszeiten (09:00 → 13:00 Uhr = 4 h)',
        formula: `${mv('n')} = ${frac(mv('t'), V.t12)}`,
        plugged: `${mv('n')} = ${frac('4 h', '2 h')}`,
        result: `${mv('n')} = 2 ${V.HWZ} → 1 − (½)<sup>2</sup> = 75 % = 0,75`,
      },
      {
        title: '2. Steady-State-Konzentration',
        formula: `${V.Css} = ${frac(Ct, `1 − ${halfN}`)}`,
        plugged: `${V.Css} = ${frac(qty('3', 'mg', 'L'), '0,75')}`,
        result: `${V.Css} = ${qty('4', 'mg', 'L')}`,
      },
    ],
  },

  600: Q600_FORMULA,

  771: {
    steps: [
      {
        title: 'Initialdosis (Loading Dose)',
        formula: `${V.DL} = ${V.Cziel} · ${V.Vd}`,
        plugged: `${V.DL} = ${qty('4', 'mg', 'L')} · 20 L`,
        result: `${V.DL} = 80 mg`,
      },
    ],
  },

  772: {
    steps: [
      {
        title: 'Erhaltungsdosis (Intervall τ)',
        formula: `${V.DE} = ${frac(`${V.CL} · ${V.Css} · ${V.tau}`, V.F)}`,
        plugged: `${V.DE} = ${frac(`${qty('4,8', 'L', 'h')} · ${qty('4', 'mg', 'L')} · 6 h`, '1')}`,
        result: `${V.DE} = 115,2 mg ≈ 115 mg`,
      },
    ],
    note: 'Einheitenumrechnung: CL = 80 mL/min · 60 min/h = 4800 mL/h = 4,8 L/h; bei i.v.-Gabe gilt F = 1.',
  },

  773: {
    steps: [
      {
        title: 'Halbwertszeit (1. Ordnung)',
        formula: `${V.t12} = ${frac(`0,693 · ${V.Vd}`, V.CL)}`,
        plugged: `${V.t12} = ${frac('0,693 · 160 L', qty('138,6', 'L', 'h'))}`,
        result: `${V.t12} = 0,80 h ≈ 0,81 h (Lösung A)`,
      },
    ],
    note: 'Mit ln(2) ≈ 0,7 ergibt sich 0,808 h ≈ 0,81 h.',
  },

  833: {
    steps: [
      {
        title: 'Konzentration (Prozentlösung)',
        formula: `${mv('c')} = ${frac('Masse', 'Volumen')}`,
        plugged: `${mv('c')} = ${frac('2 g', '100 mL')} = ${frac('2000 mg', '100 mL')}`,
        result: `${mv('c')} = ${qty('20', 'mg', 'mL')} → 20 mg in 1 mL`,
      },
    ],
    note: 'Merke für Prozentlösungen: x % entspricht immer x · 10 mg/mL (das Ampullenvolumen von 4 mL ändert die Konzentration pro mL nicht).',
  },

  884: {
    steps: [
      {
        title: '1. Gewichtsadaptierte Clearance (Kind 35 kg)',
        formula: `${V.CL}<sub>Kind</sub> = ${V.CL}<sub>70</sub> · ${frac(V.KG, '70 kg')}`,
        plugged: `${V.CL}<sub>Kind</sub> = ${qty('36', 'L', 'h')} · ${frac('35 kg', '70 kg')}`,
        result: `${V.CL}<sub>Kind</sub> = ${qty('18', 'L', 'h')}`,
      },
      {
        title: '2. Intravenöse Infusionsrate',
        formula: `Infusionsrate = ${V.CL}<sub>Kind</sub> · ${V.Css}`,
        plugged: `Infusionsrate = ${qty('18', 'L', 'h')} · ${qty('5', 'mg', 'L')}`,
        result: `Infusionsrate = ${qty('90', 'mg', 'h')}`,
      },
    ],
  },

  885: {
    steps: [
      {
        title: '1. Gewichtsadaptierte Parameter (35 kg = ½ · 70 kg)',
        formula: `${V.Vd}<sub>,Kind</sub> = ${V.Vd}<sub>,70</sub> · ${frac(V.KG, '70 kg')} &nbsp;·&nbsp; ${V.CL}<sub>Kind</sub> = ${V.CL}<sub>70</sub> · ${frac(V.KG, '70 kg')}`,
        plugged: `${V.Vd}<sub>,Kind</sub> = 130 L · ${frac('35', '70')} &nbsp;·&nbsp; ${V.CL}<sub>Kind</sub> = ${qty('36', 'L', 'h')} · ${frac('35', '70')}`,
        result: `${V.Vd}<sub>,Kind</sub> = 65 L &nbsp;·&nbsp; ${V.CL}<sub>Kind</sub> = ${qty('18', 'L', 'h')}`,
      },
      {
        title: '2. Halbwertszeit',
        formula: `${V.t12} = ${frac(`0,693 · ${V.Vd}`, V.CL)}`,
        plugged: `${V.t12} = ${frac('0,693 · 65 L', qty('18', 'L', 'h'))}`,
        result: `${V.t12} ≈ 2,5 h`,
      },
    ],
    note: 'Der Gewichtsfaktor (35/70) kürzt sich bei t1/2 sogar heraus, da Vd und CL gleichermaßen skaliert werden.',
  },

  942: Q600_FORMULA,

  955: {
    steps: [
      {
        title: '1. Gewichtsadaptiertes Verteilungsvolumen (Kind 35 kg)',
        formula: `${V.Vd}<sub>,Kind</sub> = ${V.Vd}<sub>,70</sub> · ${frac(V.KG, '70 kg')}`,
        plugged: `${V.Vd}<sub>,Kind</sub> = 130 L · ${frac('35 kg', '70 kg')}`,
        result: `${V.Vd}<sub>,Kind</sub> = 65 L`,
      },
      {
        title: '2. Initialdosis (Loading Dose)',
        formula: `${V.DL} = ${V.Cziel} · ${V.Vd}<sub>,Kind</sub>`,
        plugged: `${V.DL} = ${qty('5', 'mg', 'L')} · 65 L`,
        result: `${V.DL} = 325 mg`,
      },
    ],
  },

  990: {
    steps: [
      {
        title: 'Initialdosis (Loading Dose)',
        formula: `${V.DL} = ${V.Cziel} · ${V.Vd}`,
        plugged: `${V.DL} = ${qty('4', 'mg', 'L')} · 40 L`,
        result: `${V.DL} = 160 mg`,
      },
    ],
  },

  2035: {
    steps: [
      {
        title: 'Kaliummenge aus Stammlösung',
        formula: `${mv('n')}<sub>K<sup>+</sup></sub> = ${mv('c')}<sub>K<sup>+</sup></sub> · ${mv('V')}`,
        plugged: `${mv('n')}<sub>K<sup>+</sup></sub> = ${qty('4,4', 'mmol', 'mL')} · 4 mL`,
        result: `${mv('n')}<sub>K<sup>+</sup></sub> = 17,6 mmol`,
      },
    ],
    note: 'Die Phosphatkonzentration (3 mmol/mL) ist für die gesuchte Kaliummenge nicht relevant.',
  },

  2036: {
    steps: [
      {
        title: '1. Konzentration einer 1 %-Lösung',
        formula: `${mv('c')} = ${frac('1 g', '100 mL')}`,
        plugged: `${mv('c')} = ${qty('10', 'mg', 'mL')} = ${qty('0,01', 'g', 'mL')}`,
        result: `${mv('c')} = ${qty('0,01', 'g', 'mL')}`,
      },
      {
        title: '2. Gesamtmenge Propofol in 24 h',
        formula: `${mv('m')} = ${mv('c')} · Fluss · ${mv('t')}`,
        plugged: `${mv('m')} = ${qty('0,01', 'g', 'mL')} · ${qty('1', 'mL', 'h')} · 24 h`,
        result: `${mv('m')} = 0,24 g (= 240 mg)`,
      },
    ],
  },

  2037: {
    steps: [
      {
        title: '1. Konzentration (0,01 %-Lösung)',
        formula: `${mv('c')} = ${frac('0,01 g', '100 mL')}`,
        plugged: `${mv('c')} = ${qty('0,1', 'mg', 'mL')} = ${qty('100', 'µg', 'mL')}`,
        result: `${mv('c')} = ${qty('100', 'µg', 'mL')}`,
      },
      {
        title: '2. Gewichtsbezogene Infusionsrate',
        formula: `Rate = ${frac(`${mv('c')} · Fluss`, `60 min/h · ${V.KG}`)}`,
        plugged: `Rate = ${frac(`${qty('100', 'µg', 'mL')} · ${qty('3,96', 'mL', 'h')}`, '60 min/h · 22 kg')} = ${frac(qty('6,6', 'µg', 'min'), '22 kg')}`,
        result: `Rate = ${qty('0,3', 'µg', 'kg·min')}`,
      },
    ],
  },

  2038: {
    steps: [
      {
        title: '1. Benötigte Gesamtdosis Fosphenytoin',
        formula: `${mv('D')}<sub>gesamt</sub> = Dosis/kg · ${V.KG}`,
        plugged: `${mv('D')}<sub>gesamt</sub> = ${qty('18', 'mg', 'kg')} · 15 kg`,
        result: `${mv('D')}<sub>gesamt</sub> = 270 mg`,
      },
      {
        title: '2. Infusionsvolumen',
        formula: `${mv('V')} = ${frac(`${mv('D')}<sub>gesamt</sub>`, mv('c'))}`,
        plugged: `${mv('V')} = ${frac('270 mg', qty('50', 'mg', 'mL'))}`,
        result: `${mv('V')} = 5,4 mL`,
      },
    ],
  },

  2039: {
    steps: [
      {
        title: 'Volumen Magnesiumsulfat (1,5 g = 1500 mg)',
        formula: `${mv('V')} = ${frac(`${mv('D')}<sub>gesamt</sub>`, mv('c'))}`,
        plugged: `${mv('V')} = ${frac('1500 mg', qty('500', 'mg', 'mL'))}`,
        result: `${mv('V')} = 3 mL`,
      },
    ],
  },

  2040: {
    steps: [
      {
        title: 'Verdünnungsformel (Stammlösung → Endlösung)',
        formula: `${mv('V')}<sub>1</sub> = ${frac(`${mv('c')}<sub>2</sub> · ${mv('V')}<sub>2</sub>`, `${mv('c')}<sub>1</sub>`)}`,
        plugged: `${mv('V')}<sub>1</sub> = ${frac(`${qty('1', 'mg', 'mL')} · 5 mL`, qty('4', 'mg', 'mL'))}`,
        result: `${mv('V')}<sub>1</sub> = 1,25 mL Stammlösung`,
      },
    ],
    note: 'Die 1,25 mL Stammlösung werden mit 3,75 mL Lösungsmittel auf insgesamt 5 mL aufgefüllt.',
  },

  2041: {
    steps: [
      {
        title: '1. Gesamtkonzentration an Na⁺-Ionen (Na₃PO₄ liefert 3 Na⁺!)',
        formula: `${mv('c')}<sub>Na<sup>+</sup></sub> = ${mv('c')}<sub>NaCl</sub> + 3 · ${mv('c')}<sub>Na<sub>3</sub>PO<sub>4</sub></sub>`,
        plugged: `${mv('c')}<sub>Na<sup>+</sup></sub> = ${qty('40', 'mmol', 'L')} + 3 · ${qty('20', 'mmol', 'L')}`,
        result: `${mv('c')}<sub>Na<sup>+</sup></sub> = ${qty('100', 'mmol', 'L')}`,
      },
      {
        title: '2. Na⁺-Menge in 24 h (30 mL/h · 24 h = 720 mL = 0,72 L)',
        formula: `${mv('n')}<sub>Na<sup>+</sup></sub> = ${mv('c')}<sub>Na<sup>+</sup></sub> · ${mv('V')}<sub>24 h</sub>`,
        plugged: `${mv('n')}<sub>Na<sup>+</sup></sub> = ${qty('100', 'mmol', 'L')} · 0,72 L`,
        result: `${mv('n')}<sub>Na<sup>+</sup></sub> = 72 mmol`,
      },
    ],
  },

  2042: {
    steps: [
      {
        title: '1. Gesamtdosis Aminophyllin',
        formula: `${mv('D')}<sub>Amino</sub> = Dosis/kg · ${V.KG}`,
        plugged: `${mv('D')}<sub>Amino</sub> = ${qty('6', 'mg', 'kg')} · 5 kg`,
        result: `${mv('D')}<sub>Amino</sub> = 30 mg Aminophyllin`,
      },
      {
        title: '2. Reiner Theophyllin-Anteil (80 %)',
        formula: `${mv('D')}<sub>Theo</sub> = ${mv('D')}<sub>Amino</sub> · 0,8`,
        plugged: `${mv('D')}<sub>Theo</sub> = 30 mg · 0,8`,
        result: `${mv('D')}<sub>Theo</sub> = 24 mg Theophyllin`,
      },
    ],
  },
};

function splitEqAlign(html) {
  let inTag = false;
  let spanDepth = 0;
  for (let i = 0; i < html.length; i++) {
    const ch = html[i];
    if (ch === '<') {
      inTag = true;
      if (html.startsWith('<span', i) && (html[i + 5] === ' ' || html[i + 5] === '>')) {
        spanDepth++;
      } else if (html.startsWith('</span>', i) && spanDepth > 0) {
        spanDepth--;
      }
      continue;
    }
    if (ch === '>') {
      inTag = false;
      continue;
    }
    if (inTag || spanDepth > 0) continue;
    if (ch === '=' || ch === '≈') {
      const beforeOk = i === 0 || html[i - 1] === ' ';
      const afterOk = i + 1 < html.length && html[i + 1] === ' ';
      if (beforeOk && afterOk) {
        return {
          lhs: html.slice(0, i).trim(),
          op: ch,
          rhs: html.slice(i + 1).trim(),
        };
      }
    }
  }
  return null;
}

function spaceEqOps(html) {
  let out = '';
  let inTag = false;
  for (let i = 0; i < html.length; i++) {
    const ch = html[i];
    if (ch === '<') {
      inTag = true;
      out += ch;
      continue;
    }
    if (ch === '>') {
      inTag = false;
      out += ch;
      continue;
    }
    if (!inTag && (ch === '=' || ch === '≈')) {
      const hasBefore = i > 0 && html[i - 1] === ' ';
      const hasAfter = i + 1 < html.length && html[i + 1] === ' ';
      if (hasBefore && hasAfter) {
        out = out.slice(0, -1) + `<span class="pk-op">${ch}</span>`;
        i++;
        continue;
      }
    }
    out += ch;
  }
  return out;
}

export function renderSolutionFormula(def) {
  const isSingle = def.steps.length === 1;
  const noteInsideCard = isSingle && def.note;
  const stepsHtml = def.steps
    .map((s) => {
      const titleHtml = s.title ? `<div class="pk-title pk-primary">${formatPharmaHtml(s.title)}</div>` : '';
      const cardNoteHtml = noteInsideCard ? `<div class="pk-note">${formatPharmaHtml(def.note)}</div>` : '';
      const f = s.align === false ? null : splitEqAlign(s.formula);
      const p = s.align === false ? null : splitEqAlign(s.plugged);
      const r = s.align === false ? null : splitEqAlign(s.result);
      const linesHtml =
        f && p && r
          ? `<div class="sol-lines sol-align"><span class="sol-lhs">${f.lhs}</span><span class="sol-op">${f.op}</span><span class="sol-rhs">${spaceEqOps(f.rhs)}</span><span class="sol-lhs">${p.lhs}</span><span class="sol-op">${p.op}</span><span class="sol-rhs">${spaceEqOps(p.rhs)}</span><div class="sol-divider" aria-hidden="true"></div><span class="sol-lhs sol-eq-result">${r.lhs}</span><span class="sol-op sol-eq-result">${r.op}</span><span class="sol-rhs sol-eq-result">${spaceEqOps(r.rhs)}</span></div>`
          : `<div class="sol-lines"><div class="pk-eq sol-eq">${spaceEqOps(s.formula)}</div><div class="pk-eq sol-eq">${spaceEqOps(s.plugged)}</div><div class="sol-divider" aria-hidden="true"></div><div class="pk-eq sol-eq sol-eq-result">${spaceEqOps(s.result)}</div></div>`;
      return `<div class="pk-card sol-step">${titleHtml}${linesHtml}${cardNoteHtml}</div>`;
    })
    .join('');
  const gridClass = isSingle ? 'sol-steps' : 'sol-steps sol-steps-multi';
  const outerNoteHtml = !noteInsideCard && def.note ? `<div class="pk-note sol-note">${formatPharmaHtml(def.note)}</div>` : '';
  return `<div class="sol-calc"><div class="${gridClass}">${stepsHtml}</div>${outerNoteHtml}</div>`;
}

export function formatExplanationHtml(q) {
  const f = q && SOLUTION_FORMULAS[q.id];
  if (f) return renderSolutionFormula(f);
  return formatPharmaHtml(q?.explanation || 'Keine Erklärung hinterlegt.');
}
