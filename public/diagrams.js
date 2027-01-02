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
  ['AChE', 'Acetylcholinesterase (Enzym zum Abbau von Acetylcholin im synaptischen Spalt)'],
  ['CHE', 'Cholinesterase (Acetyl- bzw. Pseudocholinesterase)'],
  ['sGC', 'Lösliche Guanylylcyclase (soluble Guanylate Cyclase; Ziel von NO & Riociguat → cGMP ↑)'],
  ['RTK', 'Rezeptor-Tyrosinkinase (z. B. Insulinrezeptor, EGFR)'],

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
  ['GABA-T', 'GABA-Transaminase (Enzym zum Abbau von GABA; gehemmt durch Vigabatrin)'],
  ['GAT-1', 'GABA-Transporter 1 (Wiederaufnahme von GABA; gehemmt durch Tiagabin)'],
  ['GABA', 'Gamma-Aminobuttersäure (wichtigster inhibitorischer Neurotransmitter im ZNS)'],
  ['SV2A', 'Synaptisches Vesikelprotein 2A (Ziel von Levetiracetam & Brivaracetam)'],
  ['RYR1', 'Ryanodin-Rezeptor Typ 1 (Ca²⁺-Freisetzungskanal im sarkoplasmatischen Retikulum; Ziel von Dantrolen)'],
  ['CGRP-R', 'CGRP-Rezeptor (Calcitonin-Gene-Related-Peptide-Rezeptor; Ziel von Erenumab & Gepanten bei Migräne)'],
  ['CGRP', 'Calcitonin Gene-Related Peptide (vasodilatierendes Neuropeptid in der Migränepathogenese)'],
  ['NF-κB', 'Nuclear Factor kappa-light-chain-enhancer of activated B-cells (zentraler Transkriptionsfaktor für Entzündungsmediatoren; gehemmt durch Glucocorticoide)'],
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
  ['SGLT-2', 'Natrium-Glucose-Cotransporter 2 (Sodium-Glucose Linked Transporter 2 in der Niere)'],
  ['SGLT2', 'Natrium-Glucose-Cotransporter 2 (Sodium-Glucose Linked Transporter 2 in der Niere)'],
  ['DPP-4', 'Dipeptidylpeptidase 4 (baut Inkretine wie GLP-1 ab; Ziel der Gliptine)'],
  ['GLP-1-RA', 'GLP-1-Rezeptoragonist (Inkretinmimetikum, z. B. Semaglutid, Liraglutid)'],
  ['PPAR-α', 'Peroxisom-Proliferator-aktivierter Rezeptor Alpha (Ziel der Fibrate)'],
  ['PPARα', 'Peroxisom-Proliferator-aktivierter Rezeptor Alpha (Ziel der Fibrate)'],
  ['PPAR-γ', 'Peroxisom-Proliferator-aktivierter Rezeptor Gamma (Ziel der Glitazone)'],
  ['PPARγ', 'Peroxisom-Proliferator-aktivierter Rezeptor Gamma (Ziel der Glitazone)'],
  ['PPAR', 'Peroxisom-Proliferator-aktivierter Rezeptor (nukleärer Transkriptionsfaktor)'],
  ['GLP-1', 'Glucagon-like Peptide 1 (Inkretinhormon: Insulinfreisetzung ↑, Sättigung ↑)'],
  ['GLP1', 'Glucagon-like Peptide 1 (Inkretinhormon: Insulinfreisetzung ↑, Sättigung ↑)'],
  ['GIP', 'Glucose-dependent Insulinotropic Polypeptide (Inkretinhormon)'],
  ['PCSK9', 'Proproteinkonvertase Subtilisin/Kexin Typ 9 (reguliert Abbau von LDL-Rezeptoren)'],
  ['HMG-CoA', '3-Hydroxy-3-Methylglutaryl-Coenzym A (Substrat der Statin-gehemmten Reduktase)'],
  ['HMG', '3-Hydroxy-3-Methylglutaryl (HMG-CoA-Reduktase)'],
  ['PLA2', 'Phospholipase A₂ (setzt Arachidonsäure aus Membranphospholipiden frei)'],
  ['PDE-3', 'Phosphodiesterase Typ 3 (baut cAMP in Herz & Gefäßen ab; Ziel von Milrinon)'],
  ['PDE-4', 'Phosphodiesterase Typ 4 (baut cAMP in Entzündungszellen ab; Ziel von Roflumilast bei COPD)'],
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
  ['PAP', 'Pulmonalarterieller Druck (Pulmonary Arterial Pressure)'],
  ['APD', 'Aktionspotentialdauer (Action Potential Duration)'],
  ['Non-DHP', 'Nicht-Dihydropyridin (kardial wirksamer Ca²⁺-Kanalblocker: Verapamil, Diltiazem)'],
  ['DHP', 'Dihydropyridin (gefäßselektiver Ca²⁺-Kanalblocker, z. B. Amlodipin, Nifedipin)'],
  ['AV', 'Atrioventrikulär (Vorhof-Kammer-Überleitung / AV-Knoten)'],
  ['PR', 'PR-Intervall im EKG (Zeit von Vorhof- bis Kammererregung / AV-Überleitung)'],
  ['QRS', 'QRS-Komplex im EKG (ventrikuläre Depolarisation / Kammererregung)'],
  ['QT', 'QT-Intervall im EKG (ventrikuläre De- und Repolarisation)'],
  ['ST', 'ST-Strecke im EKG (vollständige Kammererregung / Ischämiezeichen)'],
  ['ISDN', 'Isosorbiddinitrat (organisches Nitrat)'],
  ['ISMN', 'Isosorbidmononitrat (organisches Nitrat)'],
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
  ['CTZ', 'Chemorezeptor-Triggerzone (Area postrema im Hirnstamm; löst Erbrechen aus)'],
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
  ['NIS', 'Natrium-Iodid-Symporter (Iodid-Aufnahme in die Schilddrüse; gehemmt durch Perchlorat)'],
  ['PTU', 'Propylthiouracil (Thyreostatikum, hemmt TPO und periphere T₄→T₃-Konversion)'],
  ['SIADH', 'Syndrom der inadäquaten ADH-Sekretion (Schwartz-Bartter-Syndrom)'],
  ['ADH', 'Antidiuretisches Hormon (Vasopressin / Arginin-Vasopressin)'],
  ['FSH', 'Follikelstimulierendes Hormon (Gonadotropin der Hypophyse)'],
  ['LH', 'Luteinisierendes Hormon (Gonadotropin der Hypophyse)'],
  ['DHT', 'Dihydrotestosteron (biologisch wirksamstes Androgen)'],
  ['NNR', 'Nebennierenrinde'],
  ['NNM', 'Nebennierenmark (synthetisiert und sezerniert Adrenalin & Noradrenalin)'],
  ['HHN', 'Hypothalamus-Hypophysen-Nebennierenrinden-Achse'],
  ['ER', 'Östrogenrezeptor (Estrogen Receptor)'],
  ['AR', 'Androgenrezeptor (Ziel von Antiandrogenen wie Flutamid, Bicalutamid)'],
  ['GnRH', 'Gonadotropin-Releasing-Hormon (Gonadoliberin aus dem Hypothalamus)'],
  ['SERM', 'Selektiver Estrogenrezeptor-Modulator (z. B. Tamoxifen, Raloxifen)'],
  ['SERD', 'Selektiver Estrogenrezeptor-Degrader (z. B. Fulvestrant)'],
  ['BPH', 'Benigne Prostatahyperplasie (gutartige Prostatavergrößerung)'],
  ['TG', 'Triglyceride (Neutralfette im Blut)'],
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
  ['TZA', 'Trizyklische Antidepressiva (z. B. Amitriptylin, Clomipramin, Imipramin)'],
  ['AD', 'Antidepressiva (Arzneimittel zur Behandlung von Depressionen)'],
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
  ['Met-Hb', 'Methämoglobin (oxidiertes Hämoglobin mit Fe³⁺; kein O₂-Transport, Antidot: Methylenblau)'],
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
  ['30S', 'Kleine Untereinheit (30S) bakterieller 70S-Ribosomen (Ziel von Aminoglykosiden & Tetracyclinen)'],
  ['50S', 'Große Untereinheit (50S) bakterieller 70S-Ribosomen (Ziel von Makroliden, Clindamycin, Linezolid)'],
  ['MRSA', 'Methicillin-resistenter Staphylococcus aureus'],
  ['MLSB', 'Makrolid-Lincosamid-Streptogramin-B-Resistenz (Modifikation der 23S-rRNA)'],
  ['INH', 'Isoniazid (Isonicotinsäurehydrazid; Standard-Antituberkulotikum)'],
  ['RIPE', 'Standard-Vierfachtherapie der Tuberkulose: Rifampicin, Isoniazid, Pyrazinamid, Ethambutol'],
  ['HIV', 'Humanes Immundefizienz-Virus'],
  ['ART', 'Antiretrovirale Therapie (kombinierte HIV-Therapie)'],
  ['NRTI', 'Nukleosidischer / Nukleotidischer Reverse-Transkriptase-Inhibitor (z. B. Tenofovir, Lamivudin, Zidovudin)'],
  ['NNRTI', 'Nicht-nukleosidischer Reverse-Transkriptase-Inhibitor (z. B. Efavirenz, Nevirapin)'],
  ['PI', 'Proteaseinhibitor (HIV-Proteasehemmer, z. B. Ritonavir, Darunavir)'],
  ['INSTI', 'Integrase-Strangtransfer-Inhibitor (HIV-Integrasehemmer, z. B. Dolutegravir, Raltegravir)'],
  ['CMV', 'Zytomegalievirus (Cytomegalovirus; Therapie: Ganciclovir, Foscarnet)'],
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
  ['Topo I', 'Topoisomerase I (Enzym der DNA-Entspiralisierung; Ziel von Irinotecan & Topotecan)'],
  ['Topo II', 'Topoisomerase II (Enzym der DNA-Entspiralisierung; Ziel von Etoposid & Anthrazyklinen)'],
  ['IMPDH', 'Inosinmonophosphat-Dehydrogenase (Schlüsselenzym der Purinsynthese in Lymphozyten; Ziel von Mycophenolat-Mofetil)'],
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
  ['CD20', 'Oberflächenantigen CD20 auf B-Lymphozyten (Ziel von Rituximab)'],
  ['CD25', 'α-Kette des IL-2-Rezeptors (CD25) auf aktivierten T-Zellen (Ziel von Basiliximab)'],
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
  ['IL-5', 'Interleukin 5 (Zytokin für eosinophile Granulozyten; Ziel von Mepolizumab, Benralizumab)'],
  ['IL-6R', 'Interleukin-6-Rezeptor (Ziel von Tocilizumab)'],
  ['IL-6', 'Interleukin 6 (proinflammatorisches Zytokin; Ziel von Tocilizumab)'],
  ['IgE', 'Immunglobulin E (Antikörper bei Typ-I-Allergie; Ziel von Omalizumab)'],
  ['IgG', 'Immunglobulin G (häufigste Antikörperklasse im Serum)'],
  ['bDMARDs', 'Biologische DMARDs (biologische Basistherapeutika, z. B. TNF-α-Blocker, monoklonale Antikörper)'],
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
  const targets = rootEl.querySelectorAll('.ov-list, .ov-matrix tbody th, .ov-matrix tbody td, .ov-note');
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
const sMath = (inner) => `<tspan class="svg-math">${inner}</tspan>`;
const sAbbr = (inner, full) => `<tspan class="ph-abbr" data-full="${escapeHtml(full)}">${inner}</tspan>`;
const sDrug = (name, aliases = '') => {
  const info = getDrugInfo(name);
  const dataDrug = aliases ? `${name}|${aliases}` : name;
  return info
    ? `<tspan class="ph-abbr ph-drug ov-drug" data-drug="${escapeHtml(dataDrug)}" data-kind="drug" data-full="${escapeHtml(info)}">${escapeHtml(name)}</tspan>`
    : `<tspan class="ov-drug" data-drug="${escapeHtml(dataDrug)}">${escapeHtml(name)}</tspan>`;
};
const sDrugAbbr = (label, full, aliases = '') => {
  const dataDrug = aliases ? `${label}|${aliases}` : label;
  return `<tspan class="ph-abbr ph-drug ov-drug" data-drug="${escapeHtml(dataDrug)}" data-kind="drug" data-full="${escapeHtml(full)}">${escapeHtml(label)}</tspan>`;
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
    title: 'Dosis-Wirkungs-Kurve',
    caption: '',
    defaultOpen: true,
    svg: `
<svg viewBox="0 0 680 328" class="ph-svg" role="img" aria-label="Vergleich der Dosis-Wirkungs-Kurve mit logarithmischer (sigmoidal) und linearer X-Achse (Hyperbel) für Vollagonist, kompetitiven Antagonist, partiellen Agonist und nicht-kompetitiven Antagonist">
  <!-- Panel 1: Logarithmic X-axis (sigmoidal) -->
  <rect x="8" y="8" width="326" height="248" rx="9" class="svg-card"/>
  <text x="171" y="29" text-anchor="middle" class="svg-lbl-bold">Logarithmische X-Achse (sigmoidal)</text>
  <text x="171" y="44" text-anchor="middle" class="svg-mini">Standard · Potenz (EC${sSub('50')}) &amp; Parallelverschiebung</text>

  <!-- Axes & guides (Panel 1) -->
  <line x1="60" y1="58" x2="60" y2="204" class="svg-axis"/>
  <line x1="60" y1="204" x2="318" y2="204" class="svg-axis"/>
  <line x1="60" y1="68" x2="314" y2="68" class="svg-grid"/>
  <line x1="60" y1="136" x2="314" y2="136" class="svg-grid-strong"/>
  <text x="53" y="71" text-anchor="end" class="svg-mini">100 %</text>
  <text x="53" y="139" text-anchor="end" class="svg-mini" font-weight="700">50 %</text>
  <text x="53" y="207" text-anchor="end" class="svg-mini">0 %</text>
  <text x="20" y="136" text-anchor="middle" transform="rotate(-90 20 136)" class="svg-axis-title">Effekt (% ${sMath(`${sVar('E')}${sSub('max')}`)})</text>
  <text x="189" y="244" text-anchor="middle" class="svg-axis-title">log [Konzentration / Dosis] →</text>
  <text x="314" y="63" text-anchor="end" class="svg-mini">${sMath(`${sVar('E')}${sSub('max')}`)}</text>

  <!-- Full agonist (Panel 1) -->
  <path d="M 66 202 C 96 202, 114 184, 134 136 C 154 88, 174 70, 212 68 L 314 68" class="svg-curve-text"/>
  <line x1="134" y1="136" x2="134" y2="204" class="svg-drop-muted"/>
  <circle cx="134" cy="136" r="3.2" class="svg-dot-text"/>
  <text x="134" y="221" text-anchor="middle" class="svg-lbl-bold">${sAbbr(`EC${sSub('50')}`, 'Halbmaximale effektive Konzentration (Potenzmaß)')}</text>

  <!-- Competitive antagonist (Panel 1) -->
  <path d="M 148 202 C 178 202, 196 184, 216 136 C 236 88, 256 70, 294 68 L 314 68" class="svg-curve-muted svg-dashed"/>
  <line x1="216" y1="136" x2="216" y2="204" class="svg-drop-muted"/>
  <circle cx="216" cy="136" r="3" class="svg-dot-muted"/>
  <text x="216" y="221" text-anchor="middle" class="svg-lbl">EC${sSub('50')} ↑</text>

  <!-- Right shift arrow (Panel 1) -->
  <line x1="150" y1="114" x2="212" y2="114" class="svg-arrow-muted"/>
  <polygon points="216,114 209,110.5 209,117.5" class="svg-fill-muted"/>
  <text x="184" y="106" text-anchor="middle" class="svg-mini">Rechtsversch.</text>

  <!-- Partial agonist (Panel 1, Emax = 62%) -->
  <path d="M 70 202 C 102 202, 122 190, 144 161 C 168 134, 190 122, 232 120 L 314 120" class="svg-curve-warn"/>
  <text x="314" y="113" text-anchor="end" class="svg-lbl-warn">${sMath(`${sVar('E')}${sSub('max')}`)} &lt; 100 %</text>

  <!-- Non-competitive antagonist (Panel 1, Emax = 40%) -->
  <path d="M 74 202 C 106 202, 128 194, 152 176 C 176 158, 198 152, 238 150 L 314 150" class="svg-curve-danger svg-dashed"/>

  <!-- Panel 2: Linear X-axis (hyperbolic) -->
  <rect x="346" y="8" width="326" height="248" rx="9" class="svg-card"/>
  <text x="509" y="29" text-anchor="middle" class="svg-lbl-bold">Lineare X-Achse (Hyperbel)</text>
  <text x="509" y="44" text-anchor="middle" class="svg-mini">Direkter Vergleich · steiler Anstieg &amp; Sättigung</text>

  <!-- Axes & guides (Panel 2) -->
  <line x1="398" y1="58" x2="398" y2="204" class="svg-axis"/>
  <line x1="398" y1="204" x2="656" y2="204" class="svg-axis"/>
  <line x1="398" y1="68" x2="654" y2="68" class="svg-grid"/>
  <line x1="398" y1="136" x2="654" y2="136" class="svg-grid-strong"/>
  <text x="391" y="71" text-anchor="end" class="svg-mini">100 %</text>
  <text x="391" y="139" text-anchor="end" class="svg-mini" font-weight="700">50 %</text>
  <text x="391" y="207" text-anchor="end" class="svg-mini">0 %</text>
  <text x="358" y="136" text-anchor="middle" transform="rotate(-90 358 136)" class="svg-axis-title">Effekt (% ${sMath(`${sVar('E')}${sSub('max')}`)})</text>
  <text x="527" y="244" text-anchor="middle" class="svg-axis-title">Konzentration / Dosis (linear) →</text>
  <text x="654" y="63" text-anchor="end" class="svg-mini">${sMath(`${sVar('E')}${sSub('max')}`)}</text>
  <text x="398" y="221" text-anchor="middle" class="svg-mini">0</text>

  <!-- Full agonist (Panel 2, hyperbola) -->
  <path d="M 398 204 L 401 187.7 L 404 174.9 L 408 161.5 L 414 148.9 L 422 136 L 430 125.5 L 441 116.3 L 454 108.4 L 469 102 L 489 96.2 L 513 91.4 L 541 87.4 L 573 84.3 L 611 81.6 L 654 79.5" class="svg-curve-text"/>
  <line x1="422" y1="136" x2="422" y2="204" class="svg-drop-muted"/>
  <circle cx="422" cy="136" r="3.2" class="svg-dot-text"/>
  <text x="422" y="221" text-anchor="middle" class="svg-lbl-bold">${sAbbr(`EC${sSub('50')}`, 'Halbmaximale effektive Konzentration (Potenzmaß)')}</text>

  <!-- Competitive antagonist (Panel 2, hyperbola) -->
  <path d="M 398 204 L 401 197.7 L 404 192 L 408 185.1 L 414 177.5 L 422 168.4 L 430 159.7 L 441 150.7 L 454 142 L 469 133.9 L 489 125.8 L 513 118.2 L 541 111.5 L 573 105.6 L 611 100.4 L 654 96.1" class="svg-curve-muted svg-dashed"/>
  <line x1="464" y1="136" x2="464" y2="204" class="svg-drop-muted"/>
  <circle cx="464" cy="136" r="3" class="svg-dot-muted"/>
  <text x="464" y="221" text-anchor="middle" class="svg-lbl">EC${sSub('50')} ↑</text>

  <!-- Right shift arrow (Panel 2) -->
  <line x1="444" y1="120" x2="494" y2="120" class="svg-arrow-muted"/>
  <polygon points="498,120 491,116.5 491,123.5" class="svg-fill-muted"/>
  <text x="498" y="112" text-anchor="middle" class="svg-mini">Rechtsversch.</text>

  <!-- Partial agonist (Panel 2, hyperbola, Emax = 62%) -->
  <path d="M 398 204 L 401 198.1 L 404 193 L 408 187.1 L 414 181 L 422 174.1 L 430 167.9 L 441 161.8 L 454 156.3 L 469 151.5 L 489 146.9 L 513 142.8 L 541 139.3 L 573 136.4 L 611 133.9 L 654 131.8" class="svg-curve-warn"/>
  <text x="654" y="124" text-anchor="end" class="svg-lbl-warn">${sMath(`${sVar('E')}${sSub('max')}`)} &lt; 100 %</text>

  <!-- Non-competitive antagonist (Panel 2, hyperbola, Emax = 40%) -->
  <path d="M 398 204 L 401 199.3 L 404 195.4 L 408 191 L 414 186.6 L 422 181.8 L 430 177.7 L 441 173.8 L 454 170.3 L 469 167.4 L 489 164.6 L 513 162.2 L 541 160.2 L 573 158.6 L 611 157.2 L 654 156" class="svg-curve-danger svg-dashed"/>

  <!-- Shared Legend Card -->
  <rect x="8" y="264" width="664" height="56" rx="9" class="svg-card"/>

  <line x1="24" y1="282" x2="54" y2="282" class="svg-curve-text"/>
  <text x="62" y="286" class="svg-lbl"><tspan class="svg-lbl-bold">Vollagonist</tspan> <tspan class="svg-mini">(${sMath(`${sVar('E')}${sSub('max')}`)} = 100 %)</tspan></text>

  <line x1="348" y1="282" x2="378" y2="282" class="svg-curve-muted svg-dashed"/>
  <text x="386" y="286" class="svg-lbl"><tspan class="svg-lbl-bold">+ kompetitiver Antagonist</tspan> <tspan class="svg-mini">(${sMath(`${sVar('E')}${sSub('max')}`)} =, EC${sSub('50')} ↑)</tspan></text>

  <line x1="24" y1="304" x2="54" y2="304" class="svg-curve-warn"/>
  <text x="62" y="308" class="svg-lbl"><tspan class="svg-lbl-bold">Partieller Agonist</tspan> <tspan class="svg-mini">(intrins. Aktivität &lt; 1)</tspan></text>

  <line x1="348" y1="304" x2="378" y2="304" class="svg-curve-danger svg-dashed"/>
  <text x="386" y="308" class="svg-lbl"><tspan class="svg-lbl-bold">+ nicht-kompet. Antagonist</tspan> <tspan class="svg-mini">(${sMath(`${sVar('E')}${sSub('max')}`)} ↓)</tspan></text>
</svg>`,
  },

  'steady-state': {
    title: 'Steady-State-Anflutung',
    caption: '',
    defaultOpen: true,
    svg: `
<svg viewBox="0 0 680 278" class="ph-svg" role="img" aria-label="Steady-State Anflutungskurve nach 1 bis 5 Halbwertszeiten">
  <rect x="8" y="8" width="664" height="262" rx="9" class="svg-card"/>

  <!-- Axes -->
  <line x1="78" y1="32" x2="78" y2="216" class="svg-axis"/>
  <line x1="78" y1="216" x2="646" y2="216" class="svg-axis"/>

  <!-- 100% Css target line -->
  <line x1="78" y1="46" x2="640" y2="46" class="svg-curve-success svg-dashed-thin"/>
  <text x="640" y="38" text-anchor="end" class="svg-lbl-success">${sAbbr(sMath(`${sVar('C')}${sSub('ss')}`), 'Steady-State-Konzentration (Fließgleichgewicht)')} = 100 % (Infusionsrate / ${sAbbr('CL', 'Clearance')})</text>

  <!-- Horizontal guide lines -->
  <line x1="78" y1="131" x2="186" y2="131" class="svg-grid"/>
  <line x1="78" y1="88.5" x2="294" y2="88.5" class="svg-grid"/>
  <line x1="78" y1="67.25" x2="402" y2="67.25" class="svg-grid"/>

  <!-- Y labels -->
  <text x="68" y="50" text-anchor="end" class="svg-mini">100 %</text>
  <text x="68" y="92" text-anchor="end" class="svg-mini">75 %</text>
  <text x="68" y="135" text-anchor="end" class="svg-mini">50 %</text>
  <text x="68" y="220" text-anchor="end" class="svg-mini">0 %</text>
  <text x="26" y="128" text-anchor="middle" transform="rotate(-90 26 128)" class="svg-axis-title">Plasmaspiegel (% ${sMath(`${sVar('C')}${sSub('ss')}`)})</text>

  <!-- X ticks (0..5 HWZ, step=108px) -->
  <text x="78" y="234" text-anchor="middle" class="svg-mini">0</text>
  <text x="186" y="234" text-anchor="middle" class="svg-lbl-bold">1 HWZ</text>
  <text x="294" y="234" text-anchor="middle" class="svg-lbl-bold">2 HWZ</text>
  <text x="402" y="234" text-anchor="middle" class="svg-lbl-bold">3 HWZ</text>
  <text x="510" y="234" text-anchor="middle" class="svg-lbl">4 HWZ</text>
  <text x="618" y="234" text-anchor="middle" class="svg-lbl">5 HWZ</text>
  <text x="362" y="256" text-anchor="middle" class="svg-axis-title">Zeit in Eliminationshalbwertszeiten (${sMath(`${sVar('t')}${sSub('1/2')}`)}) · unabhängig von der Dosis</text>

  <!-- Vertical drop lines -->
  <line x1="186" y1="131" x2="186" y2="216" class="svg-drop-muted"/>
  <line x1="294" y1="88.5" x2="294" y2="216" class="svg-drop-muted"/>
  <line x1="402" y1="67.25" x2="402" y2="216" class="svg-drop-muted"/>
  <line x1="510" y1="56.6" x2="510" y2="216" class="svg-drop-muted"/>
  <line x1="618" y1="51.3" x2="618" y2="216" class="svg-drop-muted"/>

  <!-- Exponential saturation curve: y = 216 - 170*(1 - 0.5^t) -->
  <path d="M 78 216 C 110 183, 146 153, 186 131 C 221 112, 256 98, 294 88.5 C 330 79.5, 366 72.5, 402 67.25 C 438 62, 474 58.5, 510 56.6 C 546 54.5, 582 52.5, 618 51.3" class="svg-curve-text"/>

  <!-- Data points & callouts -->
  <circle cx="186" cy="131" r="3.6" class="svg-dot-text"/>
  <text x="186" y="119" text-anchor="middle" class="svg-lbl-bold">50 %</text>

  <circle cx="294" cy="88.5" r="3.6" class="svg-dot-text"/>
  <text x="294" y="76" text-anchor="middle" class="svg-lbl-bold">75 %</text>

  <circle cx="402" cy="67.25" r="3.6" class="svg-dot-text"/>
  <text x="402" y="57" text-anchor="middle" class="svg-lbl-bold">87,5 %</text>

  <circle cx="510" cy="56.6" r="3.6" class="svg-dot-success"/>
  <text x="510" y="74" text-anchor="middle" class="svg-lbl-success">93,8 %</text>

  <circle cx="618" cy="51.3" r="3.6" class="svg-dot-success"/>
  <text x="618" y="69" text-anchor="middle" class="svg-lbl-success">96,9 %</text>

  <!-- Rechen-Tipp box -->
  <rect x="358" y="142" width="276" height="58" rx="8" class="svg-box"/>
  <text x="371" y="162" class="svg-lbl-bold">Rechen-Tipp (Klausurklassiker)</text>
  <text x="371" y="179" class="svg-mini">Spiegel nach 2 HWZ → ${sMath(`${sVar('C')}${sSub('ss')} = ${sVar('C')} / 0,75`)}</text>
  <text x="371" y="193" class="svg-mini">Abflutung: nach ${sMath(sVar('n'))} HWZ bleibt ${sMath(`(½)${sSup(sVar('n'))}`)} übrig</text>
</svg>`,
  },

  'kinetik-ordnung': {
    title: 'Eliminationskinetik (1. vs. 0. Ordnung)',
    caption: '',
    defaultOpen: true,
    svg: `
<svg viewBox="0 0 680 260" class="ph-svg" role="img" aria-label="Vergleich Kinetik 1. Ordnung exponentiell und Kinetik 0. Ordnung linear">
  <!-- Panel 1: First-order kinetics -->
  <rect x="8" y="8" width="326" height="244" rx="9" class="svg-card"/>
  <text x="171" y="30" text-anchor="middle" class="svg-lbl-bold">Kinetik 1. Ordnung (Normalfall)</text>
  <text x="171" y="45" text-anchor="middle" class="svg-mini">konstanter Anteil / Zeit · konstante HWZ</text>

  <line x1="56" y1="62" x2="56" y2="208" class="svg-axis"/>
  <line x1="56" y1="208" x2="314" y2="208" class="svg-axis"/>
  <text x="48" y="74" text-anchor="end" class="svg-mini">100 %</text>
  <text x="48" y="141" text-anchor="end" class="svg-mini">50 %</text>
  <text x="48" y="175" text-anchor="end" class="svg-mini">25 %</text>
  <text x="48" y="211" text-anchor="end" class="svg-mini">0</text>

  <!-- Exponential decay -->
  <path d="M 56 70 C 82 108, 108 128, 136 139 C 164 152, 190 164, 216 173.5 C 244 183, 272 188, 296 190.8" class="svg-curve-text"/>
  <line x1="136" y1="139" x2="136" y2="208" class="svg-drop-muted"/>
  <line x1="216" y1="173.5" x2="216" y2="208" class="svg-drop-muted"/>
  <line x1="296" y1="190.8" x2="296" y2="208" class="svg-drop-muted"/>

  <circle cx="56" cy="70" r="3.2" class="svg-dot-text"/>
  <circle cx="136" cy="139" r="3.2" class="svg-dot-text"/>
  <circle cx="216" cy="173.5" r="3.2" class="svg-dot-text"/>
  <circle cx="296" cy="190.8" r="3.2" class="svg-dot-text"/>

  <text x="136" y="129" text-anchor="middle" class="svg-lbl-bold">½</text>
  <text x="216" y="164" text-anchor="middle" class="svg-lbl-bold">¼</text>
  <text x="296" y="182" text-anchor="middle" class="svg-lbl-bold">⅛</text>

  <text x="136" y="223" text-anchor="middle" class="svg-mini">1 HWZ</text>
  <text x="216" y="223" text-anchor="middle" class="svg-mini">2 HWZ</text>
  <text x="296" y="223" text-anchor="middle" class="svg-mini">3 HWZ</text>
  <text x="184" y="241" text-anchor="middle" class="svg-mini">${sMath(`${sVar('t')}${sSub('1/2')} = 0,693 · ${sVar('V')}${sSub('d')} / CL`)}</text>

  <!-- Panel 2: Zero-order kinetics -->
  <rect x="346" y="8" width="326" height="244" rx="9" class="svg-card"/>
  <text x="509" y="30" text-anchor="middle" class="svg-lbl-bold">Kinetik 0. Ordnung (Sättigung)</text>
  <text x="509" y="45" text-anchor="middle" class="svg-mini">konstante Menge / Zeit (Ethanol, Phenytoin)</text>

  <line x1="394" y1="62" x2="394" y2="208" class="svg-axis"/>
  <line x1="394" y1="208" x2="652" y2="208" class="svg-axis"/>
  <text x="386" y="74" text-anchor="end" class="svg-mini">${sMath(`${sVar('C')}${sSub('0')}`)}</text>
  <text x="386" y="211" text-anchor="end" class="svg-mini">0</text>

  <!-- Linear decay -->
  <line x1="394" y1="70" x2="628" y2="208" class="svg-curve-warn"/>
  <circle cx="394" cy="70" r="3.2" class="svg-dot-warn"/>
  <circle cx="472" cy="116" r="3.2" class="svg-dot-warn"/>
  <circle cx="550" cy="162" r="3.2" class="svg-dot-warn"/>

  <!-- Step annotation -->
  <line x1="472" y1="116" x2="550" y2="116" class="svg-drop-muted"/>
  <line x1="550" y1="116" x2="550" y2="162" class="svg-drop-muted"/>
  <text x="511" y="110" text-anchor="middle" class="svg-mini">+1 h</text>
  <text x="580" y="142" text-anchor="middle" class="svg-lbl-warn">${sMath(`−${sVar('k')}`)} mg/L</text>

  <text x="394" y="223" text-anchor="middle" class="svg-mini">0 h</text>
  <text x="472" y="223" text-anchor="middle" class="svg-mini">1 h</text>
  <text x="550" y="223" text-anchor="middle" class="svg-mini">2 h</text>
  <text x="628" y="223" text-anchor="middle" class="svg-mini">Zeit</text>
  <text x="520" y="241" text-anchor="middle" class="svg-mini">${sMath(`${sVar('C')}(${sVar('t')}) = ${sVar('C')}${sSub('0')} − ${sVar('k')} · ${sVar('t')}`)} (keine konstante HWZ)</text>
</svg>`,
  },

  'auc-bioverfuegbarkeit': {
    title: 'Bioverfügbarkeit (AUC, Cmax & tmax)',
    caption: '',
    defaultOpen: true,
    svg: `
<svg viewBox="0 0 680 260" class="ph-svg" role="img" aria-label="AUC Bioverfügbarkeit i.v. gegen oral sowie Einfluss langsamerer Resorption auf Cmax und tmax">
  <!-- Panel 1: Bioavailability F = AUC oral / AUC iv -->
  <rect x="8" y="8" width="326" height="244" rx="9" class="svg-card"/>
  <text x="171" y="30" text-anchor="middle" class="svg-lbl-bold">Bioverfügbarkeit ${sMath(sVar('F'))}</text>
  <text x="171" y="45" text-anchor="middle" class="svg-mini">${sMath(`${sVar('F')} = AUC${sSub('oral')} / AUC${sSub('i.v.')}`)}</text>

  <line x1="52" y1="62" x2="52" y2="206" class="svg-axis"/>
  <line x1="52" y1="206" x2="316" y2="206" class="svg-axis"/>
  <text x="40" y="72" text-anchor="end" class="svg-mini">${sMath(sVar('C'))}</text>
  <text x="310" y="222" text-anchor="end" class="svg-mini">Zeit</text>

  <!-- i.v. curve + neutral shaded area -->
  <path d="M 52 70 C 96 120, 160 165, 306 196 L 306 206 L 52 206 Z" class="svg-area-muted"/>
  <path d="M 52 70 C 96 120, 160 165, 306 196" class="svg-curve-text"/>
  <text x="98" y="84" class="svg-lbl-bold">i.v. (${sMath(sVar('F'))} = 100 %)</text>

  <!-- oral curve + shaded area -->
  <path d="M 52 206 C 76 150, 102 128, 130 132 C 176 140, 234 178, 306 200 L 306 206 Z" class="svg-area-success"/>
  <path d="M 52 206 C 76 150, 102 128, 130 132 C 176 140, 234 178, 306 200" class="svg-curve-success"/>
  <text x="166" y="170" class="svg-lbl-success">AUC${sSub('oral')}</text>
  <text x="171" y="239" text-anchor="middle" class="svg-mini">First-Pass-Effekt verringert AUC${sSub('oral')}</text>

  <!-- Panel 2: Slower absorption, same AUC -->
  <rect x="346" y="8" width="326" height="244" rx="9" class="svg-card"/>
  <text x="509" y="30" text-anchor="middle" class="svg-lbl-bold">Langsamere Resorption (gleiches Ausmaß)</text>
  <text x="509" y="45" text-anchor="middle" class="svg-mini">${sMath(`${sVar('C')}${sSub('max')}`)} ↓ · ${sMath(`${sVar('t')}${sSub('max')}`)} ↑ (später) · AUC unverändert</text>

  <line x1="390" y1="62" x2="390" y2="206" class="svg-axis"/>
  <line x1="390" y1="206" x2="654" y2="206" class="svg-axis"/>
  <text x="380" y="72" text-anchor="end" class="svg-mini">${sMath(sVar('C'))}</text>
  <text x="648" y="222" text-anchor="end" class="svg-mini">Zeit</text>

  <!-- Fast oral absorption -->
  <path d="M 390 206 C 408 128, 430 82, 452 84 C 484 88, 530 168, 646 201" class="svg-curve-text"/>
  <circle cx="450" cy="84" r="3.2" class="svg-dot-text"/>
  <line x1="450" y1="84" x2="450" y2="206" class="svg-drop-muted"/>
  <text x="452" y="74" text-anchor="middle" class="svg-lbl-bold">${sMath(`${sVar('C')}${sSub('max')}`)} (nüchtern)</text>
  <text x="450" y="220" text-anchor="middle" class="svg-mini">${sMath(`${sVar('t')}${sSub('max,1')}`)}</text>

  <!-- Slow oral absorption -->
  <path d="M 390 206 C 424 176, 472 128, 520 128 C 570 128, 604 162, 650 190" class="svg-curve-warn"/>
  <circle cx="520" cy="128" r="3.2" class="svg-dot-warn"/>
  <line x1="520" y1="128" x2="520" y2="206" class="svg-drop-muted"/>
  <text x="568" y="118" text-anchor="middle" class="svg-lbl-warn">${sMath(`${sVar('C')}${sSub('max')}`)} ↓ (mit Nahrung)</text>
  <text x="520" y="220" text-anchor="middle" class="svg-mini">${sMath(`${sVar('t')}${sSub('max,2')}`)} ↑</text>
  <text x="515" y="239" text-anchor="middle" class="svg-mini">Gleiche Fläche unter der Kurve → ${sMath(sVar('F'))} konstant</text>
</svg>`,
  },

  'pk-formeln': {
    title: 'Pharmakokinetik',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="pk-grid" role="region" aria-label="Formelkarte Pharmakokinetik">
  <div class="pk-card">
    <div class="pk-title">Initialdosis (Loading Dose)</div>
    <div class="pk-eq">${V.DL}${eqOp}${V.Cziel} · ${V.Vd}</div>
    <div class="pk-note">bei oraler Gabe: ÷ <span class="math-inline">${V.F}</span><br><span class="math-inline">${V.Vd}</span> ≈ 3 L (Plasma) · 42 L (Gesamtwasser)</div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Erhaltungsdosis (Intervall <span class="math-inline">${V.tau}</span>)</div>
    <div class="pk-eq">${V.DE}${eqOp}${frac(`${V.CL} · ${V.Css} · ${V.tau}`, V.F)}</div>
    <div class="pk-note">bei ${abbrHtml('i.v.', 'intravenös (in die Vene)')}-Gabe: <span class="math-inline">${V.F} = 1</span><br>Infusionsrate = <span class="math-inline">${V.CL} · ${V.Css}</span></div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Halbwertszeit (1. Ordnung)</div>
    <div class="pk-eq">${V.t12}${eqOp}${frac(`0,693 · ${V.Vd}`, V.CL)}</div>
    <div class="pk-note">Merke: ${abbrHtml('ln(2)', 'Natürlicher Logarithmus von 2 ≈ 0,693')} ≈ 0,693 ≈ 0,7<br>Nach <span class="math-inline">${mv('n')}</span> ${V.HWZ} noch <span class="math-inline">${halfN}</span> im Plasma</div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Steady-State-Spiegel</div>
    <div class="pk-eq">${V.Css}${eqOp}${frac('Infusionsrate', V.CL)}</div>
    <div class="pk-note">nach 1 / 2 / 3 ${V.HWZ}: 50 / 75 / 87,5 %<br>nach 4–5 ${V.HWZ} ≈ Steady State</div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Bioverfügbarkeit <span class="math-inline">${V.F}</span></div>
    <div class="pk-eq">${V.F}${eqOp}${frac(V.AUCoral, V.AUCiv)}</div>
    <div class="pk-note">gleiche Dosis vorausgesetzt<br>${abbrHtml('i.v.', 'intravenös')} statt ${abbrHtml('p.o.', 'per os (oral)')} (<span class="math-inline">${V.F} = 50 %</span>): Dosis × 0,5</div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Niere &amp; Gewicht</div>
    <div class="pk-eq">${V.CL} ↓ 50 % → Dosis × 0,5</div>
    <div class="pk-note">bei rein renal eliminierten Stoffen<br>Kind: <span class="math-inline">${V.CL} / ${V.Vd}</span> × (${V.KG} / 70 kg)</div>
  </div>
</div>`,
  },

  'dosierung-formeln': {
    title: 'Dosierung, Verdünnung & Infusion',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="pk-grid" role="region" aria-label="Formelkarte Dosierung, Verdünnung und Infusionen">
  <div class="pk-card">
    <div class="pk-title">Prozentlösungen (% m/V)</div>
    <div class="pk-eq">${mv('x')} %${eqOp}${mv('x')} · ${qty('10', 'mg', 'mL')}</div>
    <div class="pk-note">1 % = 1 g / 100 mL = 10 mg/mL<br>0,01 % = 0,1 mg/mL = 100 µg/mL</div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Volumen aus Zieldosis</div>
    <div class="pk-eq">${mv('V')}${eqOp}${frac(`${mv('D')}<sub>gesamt</sub>`, mv('c'))}</div>
    <div class="pk-note">Einheiten angleichen (1 g = 1000 mg)<br>Kind: <span class="math-inline">${mv('D')}<sub>gesamt</sub></span> = Dosis/kg · ${V.KG}</div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Verdünnungsformel</div>
    <div class="pk-eq">${mv('c')}<sub>1</sub> · ${mv('V')}<sub>1</sub>${eqOp}${mv('c')}<sub>2</sub> · ${mv('V')}<sub>2</sub></div>
    <div class="pk-note">Stammlösung: <span class="math-inline">${mv('V')}<sub>1</sub> = (${mv('c')}<sub>2</sub> · ${mv('V')}<sub>2</sub>) / ${mv('c')}<sub>1</sub></span><br>Auffüllen mit Lösungsmittel auf <span class="math-inline">${mv('V')}<sub>2</sub></span></div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Perfusor / Infusionsrate</div>
    <div class="pk-eq">Rate${eqOp}${frac(`${mv('c')} · Fluss (mL/h)`, `60 min/h · ${V.KG}`)}</div>
    <div class="pk-note">Ergebnis z. B. in µg/(kg·min)<br>Tagesmenge = Fluss · 24 h · <span class="math-inline">${mv('c')}</span></div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Elektrolyte &amp; Wirkstoffanteil</div>
    <div class="pk-eq">${mv('n')}${eqOp}${mv('c')} · ${mv('V')} · Wertigkeit</div>
    <div class="pk-note">Na<sub>3</sub>PO<sub>4</sub> liefert <strong>3 Na<sup>+</sup></strong> pro Molekül!<br>Salz/Komplex: Dosis × Wirkstoffanteil</div>
  </div>

  <div class="pk-card">
    <div class="pk-title">Henderson-Hasselbalch (Base)</div>
    <div class="pk-eq">${frac('[BH<sup>+</sup>]', '[B]')}${eqOp}10<sup>${V.pKa} − ${V.pH}</sup></div>
    <div class="pk-note">Ungeladen <span class="math-inline">[B] = 1 / (1 + 10<sup>${V.pKa} − ${V.pH}</sup>)</span><br>Saures Gewebe → LA stärker ionisiert → wirkt schlechter</div>
  </div>
</div>`,
  },

  'raas-schema': {
    title: 'RAAS-Kaskade',
    caption: '',
    defaultOpen: false,
    svg: `
<svg viewBox="0 0 680 358" class="ph-svg" role="img" aria-label="RAAS-Kaskade mit Angriffspunkten von Betablockern, Aliskiren, ACE-Hemmern, Sartanen, ARNI und Aldosteron-Antagonisten">
  <!-- Column headers -->
  <text x="119" y="14" text-anchor="middle" class="svg-col-head">RAAS-Kaskade</text>
  <text x="256" y="14" text-anchor="start" class="svg-col-head">Pharmakologische Hemmung</text>
  <text x="480" y="14" text-anchor="start" class="svg-col-head">Wirkstoffe</text>

  <!-- Main vertical cascade (left column: x=12..226, center=119) -->
  <rect x="12" y="24" width="214" height="28" rx="7" class="svg-box"/>
  <text x="119" y="42" text-anchor="middle" class="svg-lbl-bold">Angiotensinogen <tspan class="svg-mini" font-weight="400">(Leber)</tspan></text>

  <!-- Arrow 1 + Renin pill -->
  <line x1="119" y1="52" x2="119" y2="83" class="svg-axis"/>
  <polygon points="119,88 115,81 123,81" class="svg-fill-muted"/>
  <rect x="85" y="58" width="68" height="20" rx="10" class="svg-pill"/>
  <text x="119" y="72" text-anchor="middle" class="svg-lbl-bold">Renin</text>

  <rect x="12" y="89" width="214" height="28" rx="7" class="svg-box"/>
  <text x="119" y="107" text-anchor="middle" class="svg-lbl-bold">Angiotensin I</text>

  <!-- Arrow 2 + ACE pill -->
  <line x1="119" y1="117" x2="119" y2="148" class="svg-axis"/>
  <polygon points="119,153 115,146 123,146" class="svg-fill-muted"/>
  <rect x="89" y="123" width="60" height="20" rx="10" class="svg-pill"/>
  <text x="119" y="137" text-anchor="middle" class="svg-lbl-bold">${sAbbr('ACE', 'Angiotensin-Converting Enzyme')}</text>

  <rect x="12" y="154" width="214" height="29" rx="7" class="svg-box-key"/>
  <text x="119" y="173" text-anchor="middle" class="svg-lbl-bold">Angiotensin II</text>

  <!-- Arrow 3 to AT1 -->
  <line x1="119" y1="183" x2="119" y2="196" class="svg-axis"/>
  <polygon points="119,201 115,194 123,194" class="svg-fill-muted"/>

  <rect x="12" y="202" width="214" height="38" rx="7" class="svg-box"/>
  <text x="119" y="218" text-anchor="middle" class="svg-lbl-bold">${sAbbr(`AT${sSub('1')}`, 'Angiotensin-II-Rezeptor Subtyp 1')}-Rezeptor</text>
  <text x="119" y="232" text-anchor="middle" class="svg-mini">Vasokonstriktion · ${sAbbr('RR', 'Blutdruck nach Riva-Rocci')} ↑</text>

  <!-- Arrow 4 to Aldosterone -->
  <line x1="119" y1="240" x2="119" y2="298" class="svg-axis"/>
  <polygon points="119,303 115,296 123,296" class="svg-fill-muted"/>

  <rect x="12" y="304" width="214" height="40" rx="7" class="svg-box"/>
  <text x="119" y="321" text-anchor="middle" class="svg-lbl-bold">Aldosteron (${sAbbr('NNR', 'Nebennierenrinde')})</text>
  <text x="119" y="335" text-anchor="middle" class="svg-mini">Na${sSup('+')}/H${sSub('2')}O-Retention ↑ · K${sSup('+')}-Verlust ↑</text>

  <!-- Right blocker cards (x=256..668, divider at x=468) -->
  <!-- 1. Beta1-Blocker & Reninhemmer -->
  <g class="svg-row">
    <line x1="256" y1="68" x2="159" y2="68" class="svg-conn"/>
    <line x1="159" y1="63" x2="159" y2="73" class="svg-tbar-danger"/>
    <rect x="256" y="48" width="412" height="40" rx="7" class="svg-card"/>
    <rect x="256" y="48" width="3.5" height="40" rx="1.5" class="svg-row-accent svg-accent-danger"/>
    <line x1="468" y1="48" x2="468" y2="88" class="svg-divider"/>
    <text x="268" y="64" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-danger">⊖</tspan> β${sSub('1')}-Blocker · Reninhemmer</text>
    <text x="268" y="79" text-anchor="start" class="svg-mini">Renin-Freisetzung / -Aktivität ↓</text>
    <text x="480" y="64" text-anchor="start" class="svg-drug-lbl">${sDrug('Metoprolol')}, ${sDrug('Bisoprolol')}</text>
    <text x="480" y="79" text-anchor="start" class="svg-drug-lbl">${sDrug('Aliskiren')}</text>
  </g>

  <!-- 2. ACE-Hemmer -->
  <g class="svg-row">
    <line x1="256" y1="133" x2="155" y2="133" class="svg-conn"/>
    <line x1="155" y1="128" x2="155" y2="138" class="svg-tbar-danger"/>
    <rect x="256" y="113" width="412" height="40" rx="7" class="svg-card"/>
    <rect x="256" y="113" width="3.5" height="40" rx="1.5" class="svg-row-accent svg-accent-danger"/>
    <line x1="468" y1="113" x2="468" y2="153" class="svg-divider"/>
    <text x="268" y="129" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-danger">⊖</tspan> ACE-Hemmer (-pril)</text>
    <text x="268" y="144" text-anchor="start" class="svg-mini">Ang II ↓ · Bradykinin-Abbau ↓</text>
    <text x="480" y="129" text-anchor="start" class="svg-drug-lbl">${sDrug('Ramipril')}, ${sDrug('Enalapril')}</text>
    <text x="480" y="144" text-anchor="start" class="svg-drug-lbl">${sDrug('Lisinopril')}, ${sDrug('Captopril')}</text>
  </g>

  <!-- 3. Sartane -->
  <g class="svg-row">
    <line x1="256" y1="212" x2="232" y2="212" class="svg-conn"/>
    <line x1="232" y1="207" x2="232" y2="217" class="svg-tbar-danger"/>
    <rect x="256" y="192" width="412" height="40" rx="7" class="svg-card"/>
    <rect x="256" y="192" width="3.5" height="40" rx="1.5" class="svg-row-accent svg-accent-danger"/>
    <line x1="468" y1="192" x2="468" y2="232" class="svg-divider"/>
    <text x="268" y="208" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-danger">⊖</tspan> Sartane (-sartan)</text>
    <text x="268" y="223" text-anchor="start" class="svg-mini">kompetitive AT${sSub('1')}-Blockade</text>
    <text x="480" y="208" text-anchor="start" class="svg-drug-lbl">${sDrug('Candesartan')}, ${sDrug('Losartan')}</text>
    <text x="480" y="223" text-anchor="start" class="svg-drug-lbl">${sDrug('Valsartan')}</text>
  </g>

  <!-- 4. ARNI (Dellas Kap. 3.6 & 27) -->
  <g class="svg-row">
    <path d="M 256 264 L 243 264 L 243 231 L 232 231" class="svg-conn"/>
    <line x1="232" y1="226" x2="232" y2="236" class="svg-tbar-danger"/>
    <rect x="256" y="242" width="412" height="44" rx="7" class="svg-card"/>
    <rect x="256" y="242" width="3.5" height="44" rx="1.5" class="svg-row-accent svg-accent-success"/>
    <line x1="468" y1="242" x2="468" y2="286" class="svg-divider"/>
    <text x="268" y="259" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-success">⊕</tspan> ${sAbbr('ARNI', 'Angiotensin-Rezeptor-Neprilysin-Inhibitor')} (AT${sSub('1')}↓ + NEP↓)</text>
    <text x="268" y="275" text-anchor="start" class="svg-mini">Neprilysin↓ → ANP/BNP ↑ · HFrEF</text>
    <text x="480" y="260" text-anchor="start" class="svg-drug-lbl">${sDrug('Sacubitril')} / ${sDrug('Valsartan')}</text>
    <text x="480" y="275" text-anchor="start" class="svg-mini">KI: ACE-Hemmer (36 h Abstand)</text>
  </g>

  <!-- 5. MRA -->
  <g class="svg-row">
    <line x1="256" y1="324" x2="232" y2="324" class="svg-conn"/>
    <line x1="232" y1="319" x2="232" y2="329" class="svg-tbar-danger"/>
    <rect x="256" y="300" width="412" height="48" rx="7" class="svg-card"/>
    <rect x="256" y="300" width="3.5" height="48" rx="1.5" class="svg-row-accent svg-accent-danger"/>
    <line x1="468" y1="300" x2="468" y2="348" class="svg-divider"/>
    <text x="268" y="319" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-danger">⊖</tspan> ${sAbbr('MRA', 'Mineralokortikoidrezeptor-Antagonist')} (Sammelrohr)</text>
    <text x="268" y="335" text-anchor="start" class="svg-mini">steroidale &amp; nicht-steroidale MRA</text>
    <text x="480" y="319" text-anchor="start" class="svg-drug-lbl">${sDrug('Spironolacton')}, ${sDrug('Eplerenon')}</text>
    <text x="480" y="335" text-anchor="start" class="svg-drug-lbl">${sDrug('Finerenon')} <tspan class="svg-mini">(nsMRA, CKD/HF)</tspan></text>
  </g>
</svg>`,
  },

  'gerinnung-schema': {
    title: 'Gerinnung & Antikoagulanzien',
    caption: '',
    defaultOpen: false,
    svg: `
<svg viewBox="0 0 680 398" class="ph-svg" role="img" aria-label="Gerinnungskaskade mit Angriffspunkten von Thrombozytenfunktionshemmern, Vitamin-K-Antagonisten, Heparin, NMH, Fondaparinux, DOAKs und Fibrinolytika">
  <!-- Column headers -->
  <text x="119" y="14" text-anchor="middle" class="svg-col-head">Gerinnungskaskade</text>
  <text x="256" y="14" text-anchor="start" class="svg-col-head">Pharmakologische Hemmung</text>
  <text x="480" y="14" text-anchor="start" class="svg-col-head">Wirkstoffe</text>

  <!-- Primary hemostasis banner: Antiplatelets (Dellas Kap. 6 IMPP-Hit #1) -->
  <g class="svg-row">
    <rect x="12" y="23" width="656" height="54" rx="7" class="svg-card"/>
    <rect x="12" y="23" width="3.5" height="54" rx="1.5" class="svg-row-accent svg-accent-danger"/>
    <line x1="468" y1="23" x2="468" y2="77" class="svg-divider"/>
    <text x="26" y="39" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-danger">⊖</tspan> Thrombozytenfunktionshemmer (primäre Hämostase)</text>
    <text x="26" y="54" text-anchor="start" class="svg-mini">COX-1↓ (TXA${sSub('2')}↓) · P2Y${sSub('12')}-Rezeptor-Blockade (ADP↓)</text>
    <text x="26" y="69" text-anchor="start" class="svg-mini">GP-IIb/IIIa-Antagonisten (Fibrinogen-Quervernetzung↓)</text>
    <text x="480" y="39" text-anchor="start" class="svg-drug-lbl">${sDrug('Acetylsalicylsäure', 'ASS')} · ${sDrug('Clopidogrel')}, ${sDrug('Prasugrel')}</text>
    <text x="480" y="54" text-anchor="start" class="svg-drug-lbl">${sDrug('Ticagrelor')}, ${sDrug('Cangrelor')}</text>
    <text x="480" y="69" text-anchor="start" class="svg-drug-lbl">${sDrug('Tirofiban')}, ${sDrug('Eptifibatid')}, ${sDrug('Abciximab')} <tspan class="svg-mini">(a. H.)</tspan></text>
  </g>

  <!-- Pre-cascade hepatic synthesis banner (VKA) -->
  <g class="svg-row">
    <rect x="12" y="85" width="656" height="40" rx="7" class="svg-card"/>
    <rect x="12" y="85" width="3.5" height="40" rx="1.5" class="svg-row-accent svg-accent-warn"/>
    <line x1="468" y1="85" x2="468" y2="125" class="svg-divider"/>
    <text x="26" y="101" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-warn">⊖</tspan> Vit.-K-Antagonisten (Leber-Synthesehemmung)</text>
    <text x="26" y="116" text-anchor="start" class="svg-mini">Faktoren II, VII, IX, X ↓ · Kontrolle: Quick / ${sAbbr('INR', 'International Normalized Ratio')}</text>
    <text x="480" y="109" text-anchor="start" class="svg-drug-lbl">${sDrug('Phenprocoumon')}, ${sDrug('Warfarin')}</text>
  </g>

  <!-- Left column: Coagulation cascade (x=12..226, center=119) -->
  <rect x="12" y="138" width="102" height="40" rx="7" class="svg-box"/>
  <text x="63" y="155" text-anchor="middle" class="svg-lbl-bold">Intrinsisch</text>
  <text x="63" y="169" text-anchor="middle" class="svg-mini">XII→XI→IX · ${sAbbr('aPTT', 'Aktivierte partielle Thromboplastinzeit')}</text>

  <rect x="124" y="138" width="102" height="40" rx="7" class="svg-box"/>
  <text x="175" y="155" text-anchor="middle" class="svg-lbl-bold">Extrinsisch</text>
  <text x="175" y="169" text-anchor="middle" class="svg-mini">${sAbbr('TF', 'Tissue Factor (Gewebefaktor)')} + VIIa · ${sAbbr('INR', 'International Normalized Ratio')}</text>

  <!-- Orthogonal convergence to Xa -->
  <path d="M 63 178 L 63 190 L 175 190 L 175 178" class="svg-axis"/>
  <line x1="119" y1="190" x2="119" y2="204" class="svg-axis"/>
  <polygon points="119,209 115,202 123,202" class="svg-fill-muted"/>

  <rect x="34" y="210" width="170" height="36" rx="7" class="svg-box-key"/>
  <text x="119" y="232" text-anchor="middle" class="svg-lbl-bold">Faktor Xa</text>

  <line x1="119" y1="246" x2="119" y2="268" class="svg-axis"/>
  <polygon points="119,273 115,266 123,266" class="svg-fill-muted"/>

  <rect x="34" y="274" width="170" height="36" rx="7" class="svg-box-key"/>
  <text x="119" y="296" text-anchor="middle" class="svg-lbl-bold">Thrombin (IIa)</text>

  <line x1="119" y1="310" x2="119" y2="332" class="svg-axis"/>
  <polygon points="119,337 115,330 123,330" class="svg-fill-muted"/>

  <rect x="16" y="338" width="206" height="44" rx="7" class="svg-box"/>
  <text x="119" y="356" text-anchor="middle" class="svg-lbl-bold">Fibrinogen → Fibrin</text>
  <text x="119" y="372" text-anchor="middle" class="svg-mini">stabiles Fibrin-Gerinnsel</text>

  <!-- Right column: Drug targets (x=256..668, divider at x=468) -->
  <!-- 1. Xa-Hemmer -->
  <g class="svg-row">
    <line x1="256" y1="228" x2="210" y2="228" class="svg-conn"/>
    <line x1="210" y1="223" x2="210" y2="233" class="svg-tbar-danger"/>
    <rect x="256" y="200" width="412" height="56" rx="7" class="svg-card"/>
    <rect x="256" y="200" width="3.5" height="56" rx="1.5" class="svg-row-accent svg-accent-danger"/>
    <line x1="468" y1="200" x2="468" y2="256" class="svg-divider"/>
    <text x="268" y="217" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-danger">⊖</tspan> Faktor-Xa-Hemmer</text>
    <text x="268" y="233" text-anchor="start" class="svg-mini">Direkt (-xaban)</text>
    <text x="268" y="247" text-anchor="start" class="svg-mini">Indirekt (über ${sAbbr('AT', 'Antithrombin (früher Antithrombin III)')})</text>
    <text x="480" y="219" text-anchor="start" class="svg-drug-lbl">${sDrug('Rivaroxaban')}, ${sDrug('Apixaban')},</text>
    <text x="480" y="233" text-anchor="start" class="svg-drug-lbl">${sDrug('Edoxaban')}</text>
    <text x="480" y="248" text-anchor="start" class="svg-drug-lbl">${sDrugAbbr('NMH', 'Niedermolekulares Heparin', 'Enoxaparin|Dalteparin|Tinzaparin')}, ${sDrug('Fondaparinux')}, ${sDrugAbbr('UFH', 'Unfraktioniertes Heparin', 'Heparin')}</text>
  </g>

  <!-- 2. Thrombin-Hemmer -->
  <g class="svg-row">
    <line x1="256" y1="292" x2="210" y2="292" class="svg-conn"/>
    <line x1="210" y1="287" x2="210" y2="297" class="svg-tbar-danger"/>
    <rect x="256" y="264" width="412" height="56" rx="7" class="svg-card"/>
    <rect x="256" y="264" width="3.5" height="56" rx="1.5" class="svg-row-accent svg-accent-danger"/>
    <line x1="468" y1="264" x2="468" y2="320" class="svg-divider"/>
    <text x="268" y="281" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-danger">⊖</tspan> Thrombin-Hemmer (IIa)</text>
    <text x="268" y="297" text-anchor="start" class="svg-mini">Direkt</text>
    <text x="268" y="311" text-anchor="start" class="svg-mini">Indirekt (${sAbbr('AT', 'Antithrombin (früher Antithrombin III)')} · ${sAbbr('aPTT', 'Aktivierte partielle Thromboplastinzeit')})</text>
    <text x="480" y="283" text-anchor="start" class="svg-drug-lbl">${sDrug('Dabigatran')}, ${sDrug('Argatroban')},</text>
    <text x="480" y="297" text-anchor="start" class="svg-drug-lbl">${sDrug('Bivalirudin')}, ${sDrug('Hirudin')} <tspan class="svg-mini">(a. H.)</tspan></text>
    <text x="480" y="312" text-anchor="start" class="svg-drug-lbl">${sDrugAbbr('UFH', 'Unfraktioniertes Heparin', 'Heparin')}</text>
  </g>

  <!-- 3. Fibrinolyse -->
  <g class="svg-row">
    <line x1="256" y1="358" x2="233" y2="358" class="svg-conn"/>
    <polygon points="227,358 234,354 234,362" class="svg-fill-success"/>
    <rect x="256" y="334" width="412" height="50" rx="7" class="svg-card"/>
    <rect x="256" y="334" width="3.5" height="50" rx="1.5" class="svg-row-accent svg-accent-success"/>
    <line x1="468" y1="334" x2="468" y2="384" class="svg-divider"/>
    <text x="268" y="354" text-anchor="start" class="svg-lbl-bold"><tspan class="svg-sym-success">+</tspan> Fibrinolyse (→ Plasmin)</text>
    <text x="268" y="371" text-anchor="start" class="svg-mini">⊖ Antifibrinolytikum</text>
    <text x="480" y="354" text-anchor="start" class="svg-drug-lbl">${sDrug('Alteplase', 'rt-PA')}, ${sDrug('Tenecteplase')}</text>
    <text x="480" y="371" text-anchor="start" class="svg-drug-lbl">${sDrug('Tranexamsäure')}</text>
  </g>
</svg>`,
  },

  'nephron-diuretika': {
    title: 'Diuretika am Nephron',
    caption: '',
    defaultOpen: false,
    svg: `
<svg viewBox="0 0 680 362" class="ph-svg" role="img" aria-label="Nephron-Schema mit Angriffspunkten von osmotischen Diuretika, Carboanhydrasehemmern, Schleifendiuretika, Thiaziden, kaliumsparenden Diuretika und Vaptanen">
  <!-- Column headers -->
  <text x="119" y="14" text-anchor="middle" class="svg-col-head">Nephron-Abschnitte</text>
  <text x="256" y="14" text-anchor="start" class="svg-col-head">Diuretika &amp; Mechanismus</text>
  <text x="480" y="14" text-anchor="start" class="svg-col-head">Wirkstoffe</text>

  <!-- Stylized nephron (left column: x=12..226) -->
  <circle cx="38" cy="70" r="19" class="svg-box"/>
  <text x="38" y="74" text-anchor="middle" class="svg-mini">Glom.</text>

  <!-- Tubule path -->
  <path d="M 57 70 L 112 70 L 112 276 C 112 296, 154 296, 154 276 L 154 70 L 206 70 L 206 314" class="svg-tubule-outer"/>
  <path d="M 57 70 L 112 70 L 112 276 C 112 296, 154 296, 154 276 L 154 70 L 206 70 L 206 314" class="svg-tubule-inner"/>

  <!-- Segment labels -->
  <text x="86" y="47" text-anchor="middle" class="svg-mini">Prox. Tubulus</text>
  <text x="133" y="310" text-anchor="middle" class="svg-mini">Henle-Schleife</text>
  <text x="180" y="47" text-anchor="middle" class="svg-mini">Dist. Tubulus</text>
  <text x="206" y="334" text-anchor="middle" class="svg-mini">Sammelrohr</text>

  <!-- Neutral numbered markers on nephron -->
  <g class="svg-site" data-site="1">
    <circle cx="112" cy="144" r="9" class="svg-num-ring"/>
    <text x="112" y="147.5" text-anchor="middle" class="svg-num-txt">1</text>
  </g>
  <g class="svg-site" data-site="2">
    <circle cx="86" cy="70" r="9" class="svg-num-ring"/>
    <text x="86" y="73.5" text-anchor="middle" class="svg-num-txt">2</text>
  </g>
  <g class="svg-site" data-site="3">
    <circle cx="154" cy="176" r="9" class="svg-num-ring"/>
    <text x="154" y="179.5" text-anchor="middle" class="svg-num-txt">3</text>
  </g>
  <g class="svg-site" data-site="4">
    <circle cx="180" cy="70" r="9" class="svg-num-ring"/>
    <text x="180" y="73.5" text-anchor="middle" class="svg-num-txt">4</text>
  </g>
  <g class="svg-site" data-site="5">
    <circle cx="206" cy="188" r="9" class="svg-num-ring"/>
    <text x="206" y="191.5" text-anchor="middle" class="svg-num-txt">5</text>
  </g>
  <g class="svg-site" data-site="6">
    <circle cx="206" cy="256" r="9" class="svg-num-ring"/>
    <text x="206" y="259.5" text-anchor="middle" class="svg-num-txt">6</text>
  </g>

  <!-- Right unified table card (x=256..668, vertical divider at x=468) -->
  <rect x="256" y="24" width="412" height="326" rx="8" class="svg-card"/>

  <!-- Row 1: Osmotische Diuretika (Dellas Kap. 7.2) -->
  <g class="svg-row" data-site="1">
    <rect x="257" y="25" width="410" height="51" rx="7" class="svg-row-bg"/>
    <rect x="256" y="25" width="3.5" height="51" rx="1.5" class="svg-row-matchbar"/>
    <circle cx="275" cy="50" r="9" class="svg-num-ring"/>
    <text x="275" y="53.5" text-anchor="middle" class="svg-num-txt">1</text>
    <text x="293" y="45" text-anchor="start" class="svg-lbl-bold">Osmotische Diuretika</text>
    <text x="293" y="61" text-anchor="start" class="svg-mini">H${sSub('2')}O-Bindung · prox. Tub./Henle</text>
    <text x="480" y="54" text-anchor="start" class="svg-drug-lbl">${sDrug('Mannitol')}</text>
  </g>

  <!-- Row 2: Carboanhydrasehemmer -->
  <g class="svg-row" data-site="2">
    <rect x="257" y="76" width="410" height="51" class="svg-row-bg"/>
    <rect x="256" y="76" width="3.5" height="51" rx="1.5" class="svg-row-matchbar"/>
    <circle cx="275" cy="101" r="9" class="svg-num-ring"/>
    <text x="275" y="104.5" text-anchor="middle" class="svg-num-txt">2</text>
    <text x="293" y="96" text-anchor="start" class="svg-lbl-bold">Carboanhydrasehemmer</text>
    <text x="293" y="112" text-anchor="start" class="svg-mini">⊖ CA (HCO${sSub('3')}${sSup('−')} ↓) · prox. Tubulus</text>
    <text x="480" y="105" text-anchor="start" class="svg-drug-lbl">${sDrug('Acetazolamid')}</text>
  </g>

  <!-- Row 3: Schleifendiuretika -->
  <g class="svg-row" data-site="3">
    <rect x="257" y="127" width="410" height="51" class="svg-row-bg"/>
    <rect x="256" y="127" width="3.5" height="51" class="svg-row-matchbar"/>
    <circle cx="275" cy="152" r="9" class="svg-num-ring"/>
    <text x="275" y="155.5" text-anchor="middle" class="svg-num-txt">3</text>
    <text x="293" y="147" text-anchor="start" class="svg-lbl-bold">Schleifendiuretika</text>
    <text x="293" y="163" text-anchor="start" class="svg-mini">⊖ ${sAbbr('NKCC2', 'Na⁺-K⁺-2Cl⁻-Cotransporter Typ 2')} · Henle-Schleife</text>
    <text x="480" y="156" text-anchor="start" class="svg-drug-lbl">${sDrug('Furosemid')}, ${sDrug('Torasemid')}</text>
  </g>

  <!-- Row 4: Thiazide -->
  <g class="svg-row" data-site="4">
    <rect x="257" y="178" width="410" height="54" class="svg-row-bg"/>
    <rect x="256" y="178" width="3.5" height="54" class="svg-row-matchbar"/>
    <circle cx="275" cy="205" r="9" class="svg-num-ring"/>
    <text x="275" y="208.5" text-anchor="middle" class="svg-num-txt">4</text>
    <text x="293" y="200" text-anchor="start" class="svg-lbl-bold">Thiazide</text>
    <text x="293" y="216" text-anchor="start" class="svg-mini">⊖ ${sAbbr('NCC', 'Na⁺-Cl⁻-Cotransporter')} · frühdist. Tubulus</text>
    <text x="480" y="200" text-anchor="start" class="svg-drug-lbl">${sDrugAbbr('HCT', 'Hydrochlorothiazid', 'Hydrochlorothiazid')}, ${sDrug('Chlortalidon')}</text>
    <text x="480" y="216" text-anchor="start" class="svg-drug-lbl">${sDrug('Xipamid')}, ${sDrug('Indapamid')}</text>
  </g>

  <!-- Row 5: K+-Sparer -->
  <g class="svg-row" data-site="5">
    <rect x="257" y="232" width="410" height="64" class="svg-row-bg"/>
    <rect x="256" y="232" width="3.5" height="64" class="svg-row-matchbar"/>
    <circle cx="275" cy="264" r="9" class="svg-num-ring"/>
    <text x="275" y="267.5" text-anchor="middle" class="svg-num-txt">5</text>
    <text x="293" y="250" text-anchor="start" class="svg-lbl-bold">K${sSup('+')}-Sparer (Sammelrohr)</text>
    <text x="293" y="266" text-anchor="start" class="svg-mini">⊖ ${sAbbr('ENaC', 'Epithelialer Natriumkanal')}</text>
    <text x="293" y="282" text-anchor="start" class="svg-mini">Aldosteron-Antagonisten</text>
    <text x="480" y="266" text-anchor="start" class="svg-drug-lbl">${sDrug('Amilorid')}, ${sDrug('Triamteren')}</text>
    <text x="480" y="282" text-anchor="start" class="svg-drug-lbl">${sDrug('Spironolacton')}, ${sDrug('Eplerenon')}</text>
  </g>

  <!-- Row 6: Vaptane -->
  <g class="svg-row" data-site="6">
    <rect x="257" y="296" width="410" height="53" rx="7" class="svg-row-bg"/>
    <rect x="256" y="296" width="3.5" height="53" rx="1.5" class="svg-row-matchbar"/>
    <circle cx="275" cy="323" r="9" class="svg-num-ring"/>
    <text x="275" y="326.5" text-anchor="middle" class="svg-num-txt">6</text>
    <text x="293" y="318" text-anchor="start" class="svg-lbl-bold">Vaptane</text>
    <text x="293" y="334" text-anchor="start" class="svg-mini">⊖ ${sAbbr(`V${sSub('2')}`, 'Vasopressin-V₂-Rezeptor')}-Rezeptor (${sAbbr('AQP2', 'Aquaporin 2')})</text>
    <text x="480" y="327" text-anchor="start" class="svg-drug-lbl">${sDrug('Tolvaptan')}</text>
  </g>

  <!-- Table hairlines on top of row fills -->
  <line x1="468" y1="24" x2="468" y2="350" class="svg-divider"/>
  <line x1="256" y1="76" x2="668" y2="76" class="svg-divider"/>
  <line x1="256" y1="127" x2="668" y2="127" class="svg-divider"/>
  <line x1="256" y1="178" x2="668" y2="178" class="svg-divider"/>
  <line x1="256" y1="232" x2="668" y2="232" class="svg-divider"/>
  <line x1="256" y1="296" x2="668" y2="296" class="svg-divider"/>
  <rect x="256" y="24" width="412" height="326" rx="8" class="svg-card-outline"/>
</svg>`,
  },

  'betablocker-schema': {
    title: 'Betablocker',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Betablocker-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Selektivität · Prinzip</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>β<sub>1</sub>-selektiv</span><span class="ov-badge">kardioselektiv</span></div>
            <div class="ov-sub">Herz (β<sub>1</sub>) &gt; Bronchien (β<sub>2</sub>)</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Metoprolol">Metoprolol</span>, <span class="ov-drug" data-drug="Bisoprolol">Bisoprolol</span>, <span class="ov-drug" data-drug="Atenolol">Atenolol</span>, <span class="ov-drug" data-drug="Esmolol">Esmolol</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>β<sub>1</sub> + NO</span><span class="ov-badge">vasodilatierend</span></div>
            <div class="ov-sub">β<sub>1</sub>-Block + endothel. NO↑</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Nebivolol">Nebivolol</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>β<sub>1</sub> + β<sub>2</sub></span><span class="ov-badge">nicht-selektiv</span></div>
            <div class="ov-sub">Herz, Bronchien, Gefäße &amp; ZNS</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Propranolol">Propranolol</span>, <span class="ov-drug" data-drug="Timolol">Timolol</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Zusatzwirkung</span><span class="ov-badge">α<sub>1</sub> / Kl. III</span></div>
            <div class="ov-sub">α<sub>1</sub>-Block bzw. K<sup>+</sup>-Kanal-Block</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>+ α<sub>1</sub>-Block: <span class="ov-drug" data-drug="Carvedilol">Carvedilol</span>, <span class="ov-drug" data-drug="Labetalol">Labetalol</span></li>
            <li>+ Kl. III (K<sup>+</sup>↓): <span class="ov-drug" data-drug="Sotalol">Sotalol</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Mit ISA</span><span class="ov-badge">Partialagonist</span></div>
            <div class="ov-sub">intrins. sympathomimet. Aktivität · kein Prognosevorteil bei KHK/HI</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Pindolol">Pindolol</span>, <span class="ov-drug" data-drug="Oxprenolol">Oxprenolol</span>, <span class="ov-drug" data-drug="Celiprolol">Celiprolol</span> <span class="ov-flag ov-flag-old">klinisch obsolet</span></td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'adrenozeptor-schema': {
    title: 'Adrenozeptoren (α & β)',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Adrenozeptor-Kurzübersicht">
  <table class="ov-matrix">
    <thead>
      <tr>
        <th scope="col">Rezeptor · Selektivität · Ziel</th>
        <th scope="col">Agonisten (+) · Sympathomimetika</th>
        <th scope="col">Antagonisten (−) · Sympatholytika</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>α<sub>1</sub></span><span class="ov-badge">selektiv</span></div>
            <div class="ov-sub">G<sub>q</sub> · Gefäße · Auge · Prostata</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Phenylephrin">Phenylephrin</span>, <span class="ov-drug" data-drug="Xylometazolin">Xylometazolin</span>, <span class="ov-drug" data-drug="Oxymetazolin">Oxymetazolin</span>, <span class="ov-drug" data-drug="Etilefrin">Etilefrin</span></td>
        <td>
          <ul class="ov-cell-list">
            <li><span class="ov-drug" data-drug="Prazosin">Prazosin</span>, <span class="ov-drug" data-drug="Doxazosin">Doxazosin</span>, <span class="ov-drug" data-drug="Urapidil">Urapidil</span></li>
            <li>α<sub>1A</sub>: <span class="ov-drug" data-drug="Tamsulosin">Tamsulosin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>α<sub>2</sub> / I<sub>1</sub></span><span class="ov-badge">zentral / Auge</span></div>
            <div class="ov-sub">G<sub>i</sub> · präsynapt. Autorezeptor → NA↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Zentral α<sub>2</sub> (NA↓): <span class="ov-drug" data-drug="Clonidin">Clonidin</span>, <span class="ov-drug" data-drug="Methyldopa">Methyldopa</span></li>
            <li>Imidazolin-I<sub>1</sub> (geringe α<sub>2</sub>-Affinität): <span class="ov-drug" data-drug="Moxonidin">Moxonidin</span></li>
            <li>Auge (α<sub>2</sub>): <span class="ov-drug" data-drug="Brimonidin">Brimonidin</span></li>
          </ul>
        </td>
        <td><span class="ov-drug" data-drug="Mirtazapin">Mirtazapin</span>, <span class="ov-drug" data-drug="Yohimbin">Yohimbin</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>α<sub>1</sub> + α<sub>2</sub></span><span class="ov-badge">unselektiv</span></div>
            <div class="ov-sub">alle α-Rezeptoren</div>
          </div>
        </th>
        <td class="ov-muted">—</td>
        <td><span class="ov-drug" data-drug="Phentolamin">Phentolamin</span>, <span class="ov-drug" data-drug="Phenoxybenzamin">Phenoxybenzamin</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>β<sub>1</sub></span><span class="ov-badge">selektiv</span></div>
            <div class="ov-sub">G<sub>s</sub> · Herz · Niere (Renin)</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Dobutamin">Dobutamin</span></td>
        <td><span class="ov-drug" data-drug="Metoprolol">Metoprolol</span>, <span class="ov-drug" data-drug="Bisoprolol">Bisoprolol</span>, <span class="ov-drug" data-drug="Nebivolol">Nebivolol</span>, <span class="ov-drug" data-drug="Atenolol">Atenolol</span>, <span class="ov-drug" data-drug="Esmolol">Esmolol</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>β<sub>2</sub></span><span class="ov-badge">selektiv</span></div>
            <div class="ov-sub">G<sub>s</sub> · Bronchien · Uterus</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Kurz: <span class="ov-drug" data-drug="Salbutamol">Salbutamol</span>, <span class="ov-drug" data-drug="Fenoterol">Fenoterol</span> <span class="ov-flag ov-flag-old">Asthma nicht empf.</span>, <span class="ov-drug" data-drug="Terbutalin">Terbutalin</span></li>
            <li>Lang: <span class="ov-drug" data-drug="Formoterol">Formoterol</span>, <span class="ov-drug" data-drug="Salmeterol">Salmeterol</span></li>
          </ul>
        </td>
        <td class="ov-muted">—</td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>β<sub>1</sub> + β<sub>2</sub></span><span class="ov-badge">unselektiv</span></div>
            <div class="ov-sub">alle β-Rezeptoren</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Isoprenalin">Isoprenalin</span></td>
        <td><span class="ov-drug" data-drug="Propranolol">Propranolol</span>, <span class="ov-drug" data-drug="Sotalol">Sotalol</span>, <span class="ov-drug" data-drug="Timolol">Timolol</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>α + β</span><span class="ov-badge">gemischt</span></div>
            <div class="ov-sub">Katecholamine · Indirekte · α<sub>1</sub> + β<sub>1</sub>/β<sub>2</sub>-Blocker</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Direkt (α + β): <span class="ov-drug" data-drug="Noradrenalin">Noradrenalin</span>, <span class="ov-drug" data-drug="Adrenalin">Adrenalin</span>, <span class="ov-drug" data-drug="Dopamin">Dopamin</span></li>
            <li>Indirekt (NA↑): <span class="ov-drug" data-drug="Ephedrin">Ephedrin</span>, <span class="ov-drug" data-drug="Amphetamin">Amphetamin</span>, <span class="ov-drug" data-drug="Tyramin">Tyramin</span>, <span class="ov-drug" data-drug="Kokain">Kokain</span></li>
          </ul>
        </td>
        <td>α<sub>1</sub> + β<sub>1</sub>/β<sub>2</sub> (kein α<sub>2</sub>-Block): <span class="ov-drug" data-drug="Carvedilol">Carvedilol</span>, <span class="ov-drug" data-drug="Labetalol">Labetalol</span></td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'parasympathikus-schema': {
    title: 'Parasympathikus (M & N)',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Parasympathikus-Kurzübersicht">
  <table class="ov-matrix">
    <thead>
      <tr>
        <th scope="col">Rezeptor · Selektivität · Ziel</th>
        <th scope="col">Agonisten (+) · Cholinergika</th>
        <th scope="col">Antagonisten (−) · Blocker</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>M</span><span class="ov-badge">selektiv</span></div>
            <div class="ov-sub">M<sub>1</sub> ZNS · M<sub>2</sub> Herz (G<sub>i</sub>) · M<sub>3</sub> Drüsen/Musk. (G<sub>q</sub>)</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Pilocarpin">Pilocarpin</span>, <span class="ov-drug" data-drug="Bethanechol">Bethanechol</span></td>
        <td>
          <ul class="ov-cell-list">
            <li>Tertiär (ZNS): <span class="ov-drug" data-drug="Atropin">Atropin</span>, <span class="ov-drug" data-drug="Scopolamin">Scopolamin</span>, <span class="ov-drug" data-drug="Biperiden">Biperiden</span></li>
            <li>Quartär (peripher): <span class="ov-drug" data-drug="Butylscopolamin">Butylscopolamin</span>, <span class="ov-drug" data-drug="Trospium">Trospium</span></li>
            <li>Lunge / Auge / Blase: <span class="ov-drug" data-drug="Ipratropium">Ipratropium</span>, <span class="ov-drug" data-drug="Tiotropium">Tiotropium</span>, <span class="ov-drug" data-drug="Tropicamid">Tropicamid</span>, <span class="ov-drug" data-drug="Oxybutynin">Oxybutynin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>M + N</span><span class="ov-badge">direkt</span></div>
            <div class="ov-sub">unselektive ACh-Ester</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Acetylcholin">Acetylcholin</span>, <span class="ov-drug" data-drug="Carbachol">Carbachol</span></td>
        <td class="ov-muted">—</td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>M + N</span><span class="ov-badge">indirekt</span></div>
            <div class="ov-sub">Synaptischer Spalt · AChE↓ / Exozytose↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Quartär (peripher): <span class="ov-drug" data-drug="Neostigmin">Neostigmin</span>, <span class="ov-drug" data-drug="Pyridostigmin">Pyridostigmin</span>, <span class="ov-drug" data-drug="Edrophonium">Edrophonium</span> <span class="ov-flag ov-flag-old">historisch</span></li>
            <li>Tertiär (ZNS): <span class="ov-drug" data-drug="Physostigmin">Physostigmin</span>, <span class="ov-drug" data-drug="Donepezil">Donepezil</span>, <span class="ov-drug" data-drug="Rivastigmin">Rivastigmin</span>, <span class="ov-drug" data-drug="Galantamin">Galantamin</span></li>
            <li>Irreversibel: Organophosphate</li>
          </ul>
        </td>
        <td><span class="ov-drug" data-drug="Botulinumtoxin">Botulinumtoxin</span> (ACh-Freisetzung↓)</td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>N<sub>M</sub></span><span class="ov-badge">selektiv</span></div>
            <div class="ov-sub">Motorische Endplatte · Skelettmuskel (Dellas Kap. 02 / 45)</div>
          </div>
        </th>
        <td>Depolarisierend: <span class="ov-drug" data-drug="Suxamethonium">Suxamethonium</span> / <span class="ov-drug" data-drug="Succinylcholin">Succinylcholin</span></td>
        <td>
          <ul class="ov-cell-list">
            <li>Nicht-depol.: <span class="ov-drug" data-drug="Rocuronium">Rocuronium</span>, <span class="ov-drug" data-drug="Vecuronium">Vecuronium</span>, <span class="ov-drug" data-drug="Pancuronium">Pancuronium</span> <span class="ov-flag ov-flag-old">a. H.</span>, <span class="ov-drug" data-drug="Atracurium">Atracurium</span></li>
            <li>Reversierung (Rocuronium/Vecuronium): <span class="ov-drug" data-drug="Sugammadex">Sugammadex</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>N<sub>N</sub></span><span class="ov-badge">selektiv</span></div>
            <div class="ov-sub">Veg. Ganglien · NNM · ZNS</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Nikotin">Nikotin</span>, <span class="ov-drug" data-drug="Vareniclin">Vareniclin</span></td>
        <td class="ov-muted">—</td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'antibiotika-schema': {
    title: 'Antibiotika & Tuberkulostatika',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Antibiotika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Angriffspunkt · Typ · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>β-Lactame</span><span class="ov-badge">bakterizid</span></div>
            <div class="ov-sub">Zellwand · PBP-Hemmung</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Penicilline: <span class="ov-drug" data-drug="Penicillin">Penicillin</span>, <span class="ov-drug" data-drug="Flucloxacillin">Flucloxacillin</span>, <span class="ov-drug" data-drug="Amoxicillin">Amoxicillin</span>, <span class="ov-drug" data-drug="Ampicillin">Ampicillin</span>, <span class="ov-drug" data-drug="Piperacillin">Piperacillin</span></li>
            <li>Cephalosporine: <span class="ov-drug" data-drug="Cefazolin">Cefazolin</span> (1.), <span class="ov-drug" data-drug="Cefuroxim">Cefuroxim</span> (2.), <span class="ov-drug" data-drug="Ceftriaxon">Ceftriaxon</span> (3a), <span class="ov-drug" data-drug="Ceftazidim">Ceftazidim</span> (3b)</li>
            <li>Carbapeneme: <span class="ov-drug" data-drug="Imipenem">Imipenem</span>, <span class="ov-drug" data-drug="Meropenem">Meropenem</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Glykopeptide &amp; Fosfomycin</span><span class="ov-badge">bakterizid</span></div>
            <div class="ov-sub">Zellwandsynthese</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Vancomycin">Vancomycin</span>, <span class="ov-drug" data-drug="Teicoplanin">Teicoplanin</span> · <span class="ov-drug" data-drug="Fosfomycin">Fosfomycin</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>30S-Ribosom</span><span class="ov-badge">zidal / statisch</span></div>
            <div class="ov-sub">Proteinsynthese (30S)</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Aminoglykoside (zidal): <span class="ov-drug" data-drug="Gentamicin">Gentamicin</span>, <span class="ov-drug" data-drug="Amikacin">Amikacin</span>, <span class="ov-drug" data-drug="Streptomycin">Streptomycin</span> <span class="ov-flag ov-flag-old">Reserve / TB</span></li>
            <li>Tetracycline (statisch): <span class="ov-drug" data-drug="Doxycyclin">Doxycyclin</span>, <span class="ov-drug" data-drug="Tetracyclin">Tetracyclin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>50S-Ribosom</span><span class="ov-badge">statisch</span></div>
            <div class="ov-sub">Proteinsynthese (50S)</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Makrolide: <span class="ov-drug" data-drug="Erythromycin">Erythromycin</span>, <span class="ov-drug" data-drug="Clarithromycin">Clarithromycin</span>, <span class="ov-drug" data-drug="Azithromycin">Azithromycin</span></li>
            <li>Lincosamide / Oxazolidinone: <span class="ov-drug" data-drug="Clindamycin">Clindamycin</span>, <span class="ov-drug" data-drug="Linezolid">Linezolid</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>DNA, RNA &amp; Folsäure</span><span class="ov-badge">zidal / statisch</span></div>
            <div class="ov-sub">Gyrase · RNA-Pol. · DHFR</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Fluorchinolone (zidal; <span class="ov-flag ov-flag-old">RHB: keine Erstlinie</span>): <span class="ov-drug" data-drug="Ciprofloxacin">Ciprofloxacin</span>, <span class="ov-drug" data-drug="Levofloxacin">Levofloxacin</span>, <span class="ov-drug" data-drug="Moxifloxacin">Moxifloxacin</span></li>
            <li>DNA / RNA: <span class="ov-drug" data-drug="Metronidazol">Metronidazol</span> (zidal), <span class="ov-drug" data-drug="Rifampicin">Rifampicin</span> (zidal), <span class="ov-drug" data-drug="Nitrofurantoin">Nitrofurantoin</span> (statisch, Dellas S. 255)</li>
            <li>Folsäure (Einzelstoffe statisch, Kombi teils zidal): <span class="ov-drug" data-drug="Trimethoprim">Trimethoprim</span> + <span class="ov-drug" data-drug="Sulfamethoxazol">Sulfamethoxazol</span> (<span class="ov-drug" data-drug="Cotrimoxazol">Cotrimoxazol</span>)</li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Tuberkulose</span><span class="ov-badge">RIPE</span></div>
            <div class="ov-sub">Mykobakterien-Kombination</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Rifampicin">Rifampicin</span>, <span class="ov-drug" data-drug="Isoniazid">Isoniazid</span>, <span class="ov-drug" data-drug="Pyrazinamid">Pyrazinamid</span>, <span class="ov-drug" data-drug="Ethambutol">Ethambutol</span></td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'antiarrhythmika-schema': {
    title: 'Antiarrhythmika (Vaughan-Williams)',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Antiarrhythmika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Kanal · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Klasse Ia</span><span class="ov-badge">Na<sup>+</sup> · APD↑</span></div>
            <div class="ov-sub">Na<sup>+</sup>-Block · Repolarisation↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Chinidin">Chinidin</span> <span class="ov-flag ov-flag-old">Reserve</span>, <span class="ov-drug" data-drug="Ajmalin">Ajmalin</span>, <span class="ov-drug" data-drug="Procainamid">Procainamid</span> <span class="ov-flag ov-flag-old">a. H.</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Klasse Ib</span><span class="ov-badge">Na<sup>+</sup> · APD↓</span></div>
            <div class="ov-sub">Na<sup>+</sup>-Block · ischäm. Ventrikel</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Lidocain">Lidocain</span>, <span class="ov-drug" data-drug="Phenytoin">Phenytoin</span> (Dellas), <span class="ov-drug" data-drug="Mexiletin">Mexiletin</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Klasse Ic</span><span class="ov-badge">Na<sup>+</sup> · Leitung↓↓</span></div>
            <div class="ov-sub">starke Leitungsverzögerung</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Flecainid">Flecainid</span>, <span class="ov-drug" data-drug="Propafenon">Propafenon</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Klasse II</span><span class="ov-badge">β-Blocker · AV-Knoten</span></div>
            <div class="ov-sub">β<sub>1</sub>-Block · Frequenz &amp; Überleitung↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Metoprolol">Metoprolol</span>, <span class="ov-drug" data-drug="Bisoprolol">Bisoprolol</span>, <span class="ov-drug" data-drug="Esmolol">Esmolol</span>, <span class="ov-drug" data-drug="Propranolol">Propranolol</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Klasse III</span><span class="ov-badge">K<sup>+</sup> · APD↑</span></div>
            <div class="ov-sub">K<sup>+</sup>-Block · Refraktärzeit↑</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Amiodaron">Amiodaron</span>, <span class="ov-drug" data-drug="Dronedaron">Dronedaron</span> <span class="ov-flag ov-flag-old">KI: HI / perm. VHF</span>, <span class="ov-drug" data-drug="Sotalol">Sotalol</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Klasse IV</span><span class="ov-badge">Ca<sup>2+</sup> · AV-Knoten</span></div>
            <div class="ov-sub">Non-DHP-Ca<sup>2+</sup>-Kanalblocker</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Verapamil">Verapamil</span>, <span class="ov-drug" data-drug="Diltiazem">Diltiazem</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Sonderformen</span><span class="ov-badge">außerhalb I–IV</span></div>
            <div class="ov-sub">A<sub>1</sub> · I<sub>f</sub> · Na<sup>+</sup>/K<sup>+</sup>-ATPase</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>AV- / Sinusknoten: <span class="ov-drug" data-drug="Adenosin">Adenosin</span> (A<sub>1</sub>), <span class="ov-drug" data-drug="Ivabradin">Ivabradin</span> (I<sub>f</sub>)</li>
            <li>Herzglykoside: <span class="ov-drug" data-drug="Digoxin">Digoxin</span>, <span class="ov-drug" data-drug="Digitoxin">Digitoxin</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'asthma-copd-schema': {
    title: 'Asthma & COPD',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Asthma- und COPD-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Ziel · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>β<sub>2</sub>-Agonisten</span><span class="ov-badge">Bronchodilatation</span></div>
            <div class="ov-sub">G<sub>s</sub> → cAMP↑ · glatte Muskulatur↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>SABA (kurz): <span class="ov-drug" data-drug="Salbutamol">Salbutamol</span>, <span class="ov-drug" data-drug="Fenoterol">Fenoterol</span> <span class="ov-flag ov-flag-old">Asthma nicht empf.</span>, <span class="ov-drug" data-drug="Terbutalin">Terbutalin</span></li>
            <li>LABA (12 h): <span class="ov-drug" data-drug="Formoterol">Formoterol</span>, <span class="ov-drug" data-drug="Salmeterol">Salmeterol</span> · ULABA (24 h): <span class="ov-drug" data-drug="Indacaterol">Indacaterol</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Anticholinergika</span><span class="ov-badge">M<sub>3</sub>-Block</span></div>
            <div class="ov-sub">Bronchodilatation · Mukus↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>SAMA (kurz): <span class="ov-drug" data-drug="Ipratropium">Ipratropium</span></li>
            <li>LAMA (lang): <span class="ov-drug" data-drug="Tiotropium">Tiotropium</span>, <span class="ov-drug" data-drug="Aclidinium">Aclidinium</span>, <span class="ov-drug" data-drug="Glycopyrronium">Glycopyrronium</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Antientzündlich</span><span class="ov-badge">Entzündung↓</span></div>
            <div class="ov-sub">ICS · ${abbrHtml('CysLT<sub>1</sub>', 'Cysteinyl-Leukotrien-Rezeptor Typ 1 (Ziel von Montelukast)')}↓ · Anti-IgE / IL-5 / IL-4Rα / TSLP</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>ICS: <span class="ov-drug" data-drug="Budesonid">Budesonid</span>, <span class="ov-drug" data-drug="Fluticason">Fluticason</span>, <span class="ov-drug" data-drug="Beclometason">Beclometason</span> · LTRA: <span class="ov-drug" data-drug="Montelukast">Montelukast</span></li>
            <li>Biologika: <span class="ov-drug" data-drug="Omalizumab">Omalizumab</span> (IgE), <span class="ov-drug" data-drug="Mepolizumab">Mepolizumab</span> (IL-5), <span class="ov-drug" data-drug="Dupilumab">Dupilumab</span> (IL-4Rα, auch COPD), <span class="ov-drug" data-drug="Tezepelumab">Tezepelumab</span> (TSLP)</li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>PDE &amp; Systemisch</span><span class="ov-badge">Reserve / Akut</span></div>
            <div class="ov-sub">PDE-Hemmung · system. Steroid</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>PDE↓: <span class="ov-drug" data-drug="Theophyllin">Theophyllin</span> <span class="ov-flag ov-flag-old">obsolet / Reserve</span>, <span class="ov-drug" data-drug="Roflumilast">Roflumilast</span> (PDE-4)</li>
            <li>System. Steroid: <span class="ov-drug" data-drug="Prednisolon">Prednisolon</span>, <span class="ov-drug" data-drug="Prednison">Prednison</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
  <div class="ov-note"><strong>GINA-Leitlinie (aktuell):</strong> Reine SABA-Monotherapie bei Asthma ist obsolet. Bevorzugter Reliever ab Stufe 1 ist niedrig dosiertes <strong>ICS + Formoterol</strong> (AIR/MART-Konzept).</div>
</div>`,
  },

  'antidiabetika-schema': {
    title: 'Insuline & Antidiabetika',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Antidiabetika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Ort · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Biguanid &amp; Glitazon</span><span class="ov-badge">Leber / Muskel</span></div>
            <div class="ov-sub">Gluconeogenese↓ · PPARγ (Sensitizer)</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Metformin">Metformin</span> · <span class="ov-drug" data-drug="Pioglitazon">Pioglitazon</span> <span class="ov-flag ov-flag-old">GKV-Ausschluss / HI-KI</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>SGLT-2-Hemmer</span><span class="ov-badge">Prox. Tubulus</span></div>
            <div class="ov-sub">Glucosurie (SGLT-2↓) · Kardio-/Nephroprotektion</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Empagliflozin">Empagliflozin</span>, <span class="ov-drug" data-drug="Dapagliflozin">Dapagliflozin</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Inkretin-Achse</span><span class="ov-badge">Pankreas / Darm</span></div>
            <div class="ov-sub">glukoseabh. Insulin↑ (GLP-1 / GIP / DPP-4↓)</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>GLP-1-RA / dual GIP-GLP-1: <span class="ov-drug" data-drug="Semaglutid">Semaglutid</span>, <span class="ov-drug" data-drug="Liraglutid">Liraglutid</span>, <span class="ov-drug" data-drug="Exenatid">Exenatid</span> <span class="ov-flag ov-flag-old">kaum genutzt</span> · <span class="ov-drug" data-drug="Tirzepatid">Tirzepatid</span> (GIP/GLP-1)</li>
            <li>DPP-4↓: <span class="ov-drug" data-drug="Sitagliptin">Sitagliptin</span>, <span class="ov-drug" data-drug="Vildagliptin">Vildagliptin</span>, <span class="ov-drug" data-drug="Saxagliptin">Saxagliptin</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Insulinotrop &amp; Darm</span><span class="ov-badge">β-Zelle / Darm</span></div>
            <div class="ov-sub">${abbrHtml('K<sub>ATP</sub>', 'ATP-abhängiger Kaliumkanal (z. B. in pankreatischen β-Zellen und Gefäßmuskulatur)')}-Block · α-Glucosidase↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>SH / Glinide <span class="ov-flag ov-flag-old">Reserve / Hypoglykämie</span>: <span class="ov-drug" data-drug="Glibenclamid">Glibenclamid</span>, <span class="ov-drug" data-drug="Glimepirid">Glimepirid</span>, <span class="ov-drug" data-drug="Repaglinid">Repaglinid</span></li>
            <li>α-Glucosidase↓: <span class="ov-drug" data-drug="Acarbose">Acarbose</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span class="ov-drug" data-drug="Insulin">Insulin</span><span class="ov-badge">Substitution</span></div>
            <div class="ov-sub">Insulinrezeptor (RTK) · GLUT4↑</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Kurz: <span class="ov-drug" data-drug="Lispro">Lispro</span>, <span class="ov-drug" data-drug="Aspart">Aspart</span>, <span class="ov-drug" data-drug="Glulisin">Glulisin</span> · Normalinsulin · NPH</li>
            <li>Basal: <span class="ov-drug" data-drug="Glargin">Glargin</span>, <span class="ov-drug" data-drug="Degludec">Degludec</span>, <span class="ov-drug" data-drug="Detemir">Detemir</span> <span class="ov-flag ov-flag-old">a. H. seit 2025</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
  <div class="ov-note"><strong>NVL Typ-2-Diabetes / ADA-EASD:</strong> Bei kardiovaskulärem Risiko, Herzinsuffizienz oder CKD stehen <strong>SGLT-2-Hemmer</strong> und <strong>GLP-1-RA</strong> direkt neben Metformin in der Erstlinie (Sulfonylharnstoffe nur noch Reserve).</div>
</div>`,
  },

  'analgetika-schema': {
    title: 'Analgetika (NSAR & Opioide)',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Analgetika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Gruppe · Typ · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Saure NSAR</span><span class="ov-badge">COX-1 + 2</span></div>
            <div class="ov-sub">peripher · Prostaglandinsynthese↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Ibuprofen">Ibuprofen</span>, <span class="ov-drug" data-drug="Diclofenac">Diclofenac</span>, <span class="ov-drug" data-drug="Naproxen">Naproxen</span>, <span class="ov-drug" data-drug="Indometacin">Indometacin</span>, <span class="ov-drug" data-drug="Acetylsalicylsäure">Acetylsalicylsäure</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Coxibe</span><span class="ov-badge">COX-2 selektiv</span></div>
            <div class="ov-sub">selektive COX-2-Hemmung</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Celecoxib">Celecoxib</span>, <span class="ov-drug" data-drug="Etoricoxib">Etoricoxib</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Nicht-sauer</span><span class="ov-badge">ZNS</span></div>
            <div class="ov-sub">zentral analgetisch · antipyretisch</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Paracetamol">Paracetamol</span>, <span class="ov-drug" data-drug="Metamizol">Metamizol</span> <span class="ov-flag ov-flag-old">RHB: Agranulozytose</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Opioide</span><span class="ov-badge">μ-Rezeptor (G<sub>i</sub>)</span></div>
            <div class="ov-sub">ZNS &amp; Rückenmark · Schmerzleitung↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Schwach (II): <span class="ov-drug" data-drug="Tramadol">Tramadol</span>, <span class="ov-drug" data-drug="Tilidin">Tilidin</span>, <span class="ov-drug" data-drug="Codein">Codein</span> <span class="ov-flag ov-flag-old">KI &lt; 12 J.</span></li>
            <li>Stark (III): <span class="ov-drug" data-drug="Morphin">Morphin</span>, <span class="ov-drug" data-drug="Hydromorphon">Hydromorphon</span>, <span class="ov-drug" data-drug="Oxycodon">Oxycodon</span>, <span class="ov-drug" data-drug="Fentanyl">Fentanyl</span>, <span class="ov-drug" data-drug="Buprenorphin">Buprenorphin</span> (Partialag.), <span class="ov-drug" data-drug="Methadon">Methadon</span>, <span class="ov-drug" data-drug="Levomethadon">Levomethadon</span>, <span class="ov-drug" data-drug="Pethidin">Pethidin</span> <span class="ov-flag ov-flag-old">obsolet (Norpethidin)</span></li>
            <li>Antagonist: <span class="ov-drug" data-drug="Naloxon">Naloxon</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'vasodilatatoren-schema': {
    title: 'Calciumkanalblocker & Vasodilatatoren',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Calciumkanalblocker- und Vasodilatatoren-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Ort · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Ca<sup>2+</sup>-Blocker (DHP)</span><span class="ov-badge">Arteriole</span></div>
            <div class="ov-sub">L-Typ-Ca<sup>2+</sup>↓ · Nachlast↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Amlodipin">Amlodipin</span>, <span class="ov-drug" data-drug="Felodipin">Felodipin</span>, <span class="ov-drug" data-drug="Lercanidipin">Lercanidipin</span>, <span class="ov-drug" data-drug="Nifedipin">Nifedipin</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Ca<sup>2+</sup>-Blocker (Non-DHP)</span><span class="ov-badge">Herz + Arteriole</span></div>
            <div class="ov-sub">AV-Leitung↓ · neg. ino-/chrono-/dromotrop</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Verapamil">Verapamil</span>, <span class="ov-drug" data-drug="Diltiazem">Diltiazem</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Nitrate &amp; Molsidomin</span><span class="ov-badge">Vene &gt; Arteriole</span></div>
            <div class="ov-sub">NO → sGC → cGMP↑ · Vorlast↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Nitrate: <span class="ov-drug" data-drug="Nitroglycerin">Nitroglycerin</span> (GTN), <span class="ov-drug" data-drug="Isosorbiddinitrat">ISDN</span>, <span class="ov-drug" data-drug="Isosorbidmononitrat">ISMN</span></li>
            <li>Sydnonimin (Prodrug → SIN-1, direkte NO-Freisetzung, keine Toleranz): <span class="ov-drug" data-drug="Molsidomin">Molsidomin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Nitroprussid</span><span class="ov-badge">Art. + Vene</span></div>
            <div class="ov-sub">direkter NO-Donator · Vor- &amp; Nachlast↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Nitroprussid">Nitroprussid</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>${abbrHtml('K<sub>ATP</sub>', 'ATP-abhängiger Kaliumkanal (z. B. in pankreatischen β-Zellen und Gefäßmuskulatur)')}-Öffner &amp; Hydralazin</span><span class="ov-badge">Arteriole</span></div>
            <div class="ov-sub">glattmuskuläre Relaxation · Nachlast↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>${abbrHtml('K<sub>ATP</sub>', 'ATP-abhängiger Kaliumkanal (z. B. in pankreatischen β-Zellen und Gefäßmuskulatur)')}-Öffner: <span class="ov-drug" data-drug="Minoxidil">Minoxidil</span>, <span class="ov-drug" data-drug="Diazoxid">Diazoxid</span> <span class="ov-flag ov-flag-old">Hypertonie obsolet (Insulinom)</span></li>
            <li>Direkt: <span class="ov-drug" data-drug="Hydralazin">Hydralazin</span> / <span class="ov-drug" data-drug="Dihydralazin">Dihydralazin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>PAH-Vasodilatatoren</span><span class="ov-badge">Pulmonal</span></div>
            <div class="ov-sub">PDE-5↓ · Endothelin-Block · sGC↑ · PGI<sub>2</sub></div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Sildenafil">Sildenafil</span>, <span class="ov-drug" data-drug="Bosentan">Bosentan</span>, <span class="ov-drug" data-drug="Riociguat">Riociguat</span> (sGC↑), <span class="ov-drug" data-drug="Iloprost">Iloprost</span> (PGI<sub>2</sub>)</td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'zytostatika-schema': {
    title: 'Zytostatika & Immuntherapie',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Zytostatika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Phase · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Alkylanzien &amp; Platin</span><span class="ov-badge">phasenunabhängig</span></div>
            <div class="ov-sub">DNA-Quervernetzung</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Alkylanzien: <span class="ov-drug" data-drug="Cyclophosphamid">Cyclophosphamid</span>, <span class="ov-drug" data-drug="Ifosfamid">Ifosfamid</span>, <span class="ov-drug" data-drug="Busulfan">Busulfan</span></li>
            <li>Platin: <span class="ov-drug" data-drug="Cisplatin">Cisplatin</span>, <span class="ov-drug" data-drug="Carboplatin">Carboplatin</span>, <span class="ov-drug" data-drug="Oxaliplatin">Oxaliplatin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Antimetabolite</span><span class="ov-badge">S-Phase</span></div>
            <div class="ov-sub">Folsäure · Pyrimidin · Purin</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Methotrexat">Methotrexat</span>, <span class="ov-drug" data-drug="Fluorouracil">5-Fluorouracil</span> (<span class="ov-drug" data-drug="5-FU">5-FU</span>), <span class="ov-drug" data-drug="Mercaptopurin">6-Mercaptopurin</span>, <span class="ov-drug" data-drug="Cytarabin">Cytarabin</span>, <span class="ov-drug" data-drug="Gemcitabin">Gemcitabin</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Spindelgifte</span><span class="ov-badge">M-Phase</span></div>
            <div class="ov-sub">Mikrotubuli-Hemmung</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Vinca (Polymerisation↓): <span class="ov-drug" data-drug="Vincristin">Vincristin</span>, <span class="ov-drug" data-drug="Vinblastin">Vinblastin</span></li>
            <li>Taxane (Depolymerisation↓): <span class="ov-drug" data-drug="Paclitaxel">Paclitaxel</span>, <span class="ov-drug" data-drug="Docetaxel">Docetaxel</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Topoisomerase-Hemmer</span><span class="ov-badge">DNA-Brüche</span></div>
            <div class="ov-sub">Topo I bzw. Topo II↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Irinotecan">Irinotecan</span> (Topo I), <span class="ov-drug" data-drug="Etoposid">Etoposid</span> (Topo II)</td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Antibiotika &amp; Enzyme</span><span class="ov-badge">DNA / Asparagin</span></div>
            <div class="ov-sub">Interkalation · Radikale · Asparagin↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Anthrazykline: <span class="ov-drug" data-drug="Doxorubicin">Doxorubicin</span>, <span class="ov-drug" data-drug="Daunorubicin">Daunorubicin</span></li>
            <li>Spezial: <span class="ov-drug" data-drug="Bleomycin">Bleomycin</span>, <span class="ov-drug" data-drug="Asparaginase">L-Asparaginase</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Targeted Therapy</span><span class="ov-badge">zielgerichtet</span></div>
            <div class="ov-sub">BCR-ABL · HER2 · Proteasom</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Imatinib">Imatinib</span>, <span class="ov-drug" data-drug="Trastuzumab">Trastuzumab</span>, <span class="ov-drug" data-drug="Bortezomib">Bortezomib</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Checkpoint-Inhibitoren</span><span class="ov-badge">Immuntherapie</span></div>
            <div class="ov-sub">PD-1 / CTLA-4↓ → T-Zell-Aktivierung↑</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Pembrolizumab">Pembrolizumab</span> (PD-1), <span class="ov-drug" data-drug="Nivolumab">Nivolumab</span> (PD-1), <span class="ov-drug" data-drug="Ipilimumab">Ipilimumab</span> (CTLA-4)</td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'gi-trakt-schema': {
    title: 'GI-Trakt & Antiemetika',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Magen-Darm- und Antiemetika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Bereich · Ort · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Säurehemmung &amp; Ulkus</span><span class="ov-badge">Magen</span></div>
            <div class="ov-sub">H<sup>+</sup>/K<sup>+</sup>-ATPase · H<sub>2</sub> · Mukosa</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>PPI: <span class="ov-drug" data-drug="Omeprazol">Omeprazol</span>, <span class="ov-drug" data-drug="Pantoprazol">Pantoprazol</span>, <span class="ov-drug" data-drug="Esomeprazol">Esomeprazol</span></li>
            <li>H<sub>2</sub>-Blocker: <span class="ov-drug" data-drug="Famotidin">Famotidin</span>, <span class="ov-drug" data-drug="Ranitidin">Ranitidin</span> <span class="ov-flag ov-flag-old">a. H. (NDMA)</span>, <span class="ov-drug" data-drug="Cimetidin">Cimetidin</span> <span class="ov-flag ov-flag-old">obsolet (CYP↓)</span></li>
            <li>Mukosaschutz: <span class="ov-drug" data-drug="Sucralfat">Sucralfat</span>, <span class="ov-drug" data-drug="Misoprostol">Misoprostol</span> (PGE<sub>1</sub>)</li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Antiemetika</span><span class="ov-badge">Brechzentrum / CTZ</span></div>
            <div class="ov-sub">5-HT<sub>3</sub> · NK<sub>1</sub> · D<sub>2</sub> · H<sub>1</sub> / M</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>5-HT<sub>3</sub> / NK<sub>1</sub> / Steroid: <span class="ov-drug" data-drug="Ondansetron">Ondansetron</span>, <span class="ov-drug" data-drug="Aprepitant">Aprepitant</span>, <span class="ov-drug" data-drug="Dexamethason">Dexamethason</span></li>
            <li>D<sub>2</sub>-Antag.: <span class="ov-drug" data-drug="Metoclopramid">Metoclopramid</span> (ZNS, max. 5 d), <span class="ov-drug" data-drug="Domperidon">Domperidon</span> (peripher, QT↑)</li>
            <li>H<sub>1</sub> / M: <span class="ov-drug" data-drug="Dimenhydrinat">Dimenhydrinat</span>, <span class="ov-drug" data-drug="Diphenhydramin">Diphenhydramin</span>, <span class="ov-drug" data-drug="Scopolamin">Scopolamin</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Laxanzien &amp; Prokinetika</span><span class="ov-badge">Motilität↑</span></div>
            <div class="ov-sub">osmotisch · stimulierend · D<sub>2</sub> / Motilin</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Osmotisch: <span class="ov-drug" data-drug="Macrogol">Macrogol</span>, <span class="ov-drug" data-drug="Lactulose">Lactulose</span></li>
            <li>Stimulierend: <span class="ov-drug" data-drug="Bisacodyl">Bisacodyl</span>, <span class="ov-drug" data-drug="Natriumpicosulfat">Natriumpicosulfat</span></li>
            <li>Prokinetika: <span class="ov-drug" data-drug="Metoclopramid">Metoclopramid</span>, <span class="ov-drug" data-drug="Erythromycin">Erythromycin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Diarrhö, Spasmus &amp; CED</span><span class="ov-badge">Darm</span></div>
            <div class="ov-sub">μ peripher · M quartär · 5-ASA / Steroid</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Motilität↓: <span class="ov-drug" data-drug="Loperamid">Loperamid</span> (μ), <span class="ov-drug" data-drug="Butylscopolamin">Butylscopolamin</span> (M)</li>
            <li>CED: <span class="ov-drug" data-drug="Mesalazin">Mesalazin</span> (5-ASA), <span class="ov-drug" data-drug="Budesonid">Budesonid</span> (topisch)</li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'antimykotika-virostatika-schema': {
    title: 'Antimykotika, Virustatika & Antiparasitika',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Antimykotika-, Virostatika- und Antiparasitika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Erreger · Ziel · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Antimykotika</span><span class="ov-badge">Pilze</span></div>
            <div class="ov-sub">Ergosterol · Zellwand · DNA</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Polyene (Poren): <span class="ov-drug" data-drug="Amphotericin B">Amphotericin B</span>, <span class="ov-drug" data-drug="Nystatin">Nystatin</span></li>
            <li>Azole (CYP51↓): <span class="ov-drug" data-drug="Fluconazol">Fluconazol</span>, <span class="ov-drug" data-drug="Itraconazol">Itraconazol</span>, <span class="ov-drug" data-drug="Voriconazol">Voriconazol</span>, <span class="ov-drug" data-drug="Ketoconazol">Ketoconazol</span> <span class="ov-flag ov-flag-old">nur topisch / Cushing</span></li>
            <li>Zellwand / DNA / Spezial: <span class="ov-drug" data-drug="Caspofungin">Caspofungin</span>, <span class="ov-drug" data-drug="Flucytosin">Flucytosin</span>, <span class="ov-drug" data-drug="Terbinafin">Terbinafin</span>, <span class="ov-drug" data-drug="Griseofulvin">Griseofulvin</span> <span class="ov-flag ov-flag-old">a. H.</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Herpes &amp; Influenza</span><span class="ov-badge">Viren</span></div>
            <div class="ov-sub">DNA-Polymerase · Neuraminidase · ${abbrHtml('M2', 'Virales M2-Membranprotein / Protonenkanal von Influenza A (Ziel von Amantadin)')}</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Herpes / CMV: <span class="ov-drug" data-drug="Aciclovir">Aciclovir</span>, <span class="ov-drug" data-drug="Ganciclovir">Ganciclovir</span>, <span class="ov-drug" data-drug="Foscarnet">Foscarnet</span></li>
            <li>Influenza: <span class="ov-drug" data-drug="Oseltamivir">Oseltamivir</span>, <span class="ov-drug" data-drug="Amantadin">Amantadin</span> <span class="ov-flag ov-flag-old">Influenza obsolet</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>HIV-Therapie (ART)</span><span class="ov-badge">Retroviren</span></div>
            <div class="ov-sub">NRTI · NNRTI · PI · INSTI (Standard: INSTI + 2 NRTI)</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>NRTI / NNRTI: <span class="ov-drug" data-drug="Tenofovir">Tenofovir</span>, <span class="ov-drug" data-drug="Emtricitabin">Emtricitabin</span>, <span class="ov-drug" data-drug="Lamivudin">Lamivudin</span>, <span class="ov-drug" data-drug="Zidovudin">Zidovudin</span> <span class="ov-flag ov-flag-old">Reserve</span>, <span class="ov-drug" data-drug="Didanosin">Didanosin</span> <span class="ov-flag ov-flag-old">a. H.</span> · <span class="ov-drug" data-drug="Efavirenz">Efavirenz</span></li>
            <li>PI / INSTI: <span class="ov-drug" data-drug="Ritonavir">Ritonavir</span> · <span class="ov-drug" data-drug="Dolutegravir">Dolutegravir</span>, <span class="ov-drug" data-drug="Bictegravir">Bictegravir</span>, <span class="ov-drug" data-drug="Raltegravir">Raltegravir</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Helminthen &amp; Malaria</span><span class="ov-badge">Parasiten</span></div>
            <div class="ov-sub">Würmer · Ektoparasiten · Plasmodien</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Würmer / Skabies: <span class="ov-drug" data-drug="Praziquantel">Praziquantel</span>, <span class="ov-drug" data-drug="Niclosamid">Niclosamid</span> <span class="ov-flag ov-flag-old">Reserve</span>, <span class="ov-drug" data-drug="Albendazol">Albendazol</span>, <span class="ov-drug" data-drug="Mebendazol">Mebendazol</span>, <span class="ov-drug" data-drug="Pyrantel">Pyrantel</span>, <span class="ov-drug" data-drug="Ivermectin">Ivermectin</span></li>
            <li>Malaria: <span class="ov-drug" data-drug="Artemether">Artemether</span>/<span class="ov-drug" data-drug="Lumefantrin">Lumefantrin</span> (ACT, 1. Wahl), <span class="ov-drug" data-drug="Atovaquon">Atovaquon</span>/<span class="ov-drug" data-drug="Proguanil">Proguanil</span> · <span class="ov-drug" data-drug="Chloroquin">Chloroquin</span> <span class="ov-flag ov-flag-old">P. falc. resistent</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'antidote-schema': {
    title: 'Vergiftungen & Antidote',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Antidote- und Vergiftungen-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Intoxikation · Ziel · Mechanismus</th>
        <th scope="col">Antidot</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Paracetamol &amp; Opioide</span><span class="ov-badge">Analgetika</span></div>
            <div class="ov-sub">NAPQI · μ-Rezeptor</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Paracetamol → <span class="ov-drug" data-drug="Acetylcystein">N-Acetylcystein</span></li>
            <li>Opioide → <span class="ov-drug" data-drug="Naloxon">Naloxon</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>BZD &amp; Trizyklika</span><span class="ov-badge">ZNS</span></div>
            <div class="ov-sub">GABA<sub>A</sub> · Na<sup>+</sup>-Kanal-Block / M-Block</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Benzodiazepine → <span class="ov-drug" data-drug="Flumazenil">Flumazenil</span></li>
            <li>Trizyklika (<span class="ov-drug" data-drug="Amitriptylin">Amitriptylin</span>) → Na-Hydrogencarbonat (QRS↑) · <span class="ov-drug" data-drug="Physostigmin">Physostigmin</span> (anticholinerg, Dellas)</li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Cholinerg / Anticholinerg</span><span class="ov-badge">Vegetativum</span></div>
            <div class="ov-sub">AChE-Block · M-Block</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Organophosphate → <span class="ov-drug" data-drug="Atropin">Atropin</span> + <span class="ov-drug" data-drug="Obidoxim">Obidoxim</span> / <span class="ov-drug" data-drug="Pralidoxim">Pralidoxim</span></li>
            <li>Anticholinerg → <span class="ov-drug" data-drug="Physostigmin">Physostigmin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Kardio &amp; Gerinnung</span><span class="ov-badge">Herz / Blut</span></div>
            <div class="ov-sub">Digitalis · β-Blocker · Heparin · VKA · DOAK</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li><span class="ov-drug" data-drug="Digoxin">Digoxin</span> → Digoxin-Fab · β-Blocker → <span class="ov-drug" data-drug="Glucagon">Glucagon</span></li>
            <li>Heparin → <span class="ov-drug" data-drug="Protamin">Protamin</span> · VKA → <span class="ov-drug" data-drug="Vitamin K">Vitamin K</span> (akute Blutung: <span class="ov-drug" data-drug="PPSB">PPSB</span>)</li>
            <li>DOAK: <span class="ov-drug" data-drug="Dabigatran">Dabigatran</span> → <span class="ov-drug" data-drug="Idarucizumab">Idarucizumab</span> · Xa-Hemmer → <span class="ov-drug" data-drug="Andexanet alfa">Andexanet alfa</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Alkohole, Gase, Pilze &amp; MH</span><span class="ov-badge">Notfall</span></div>
            <div class="ov-sub">${abbrHtml('ADH', 'Alkoholdehydrogenase (wandelt Methanol/Ethylenglykol in toxische Metaboliten um; Ziel von Fomepizol)')} · Atmungskette · CO · Met-Hb · Amatoxin · RYR1</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Methanol / Glykol → <span class="ov-drug" data-drug="Fomepizol">Fomepizol</span> / <span class="ov-drug" data-drug="Ethanol">Ethanol</span> · CO → 100 % O<sub>2</sub> (ggf. hyperbar)</li>
            <li>Cyanid → <span class="ov-drug" data-drug="Hydroxocobalamin">Hydroxocobalamin</span> (1. Wahl) · <span class="ov-drug" data-drug="4-DMAP">4-DMAP</span> <span class="ov-flag ov-flag-old">2. Wahl</span> + <span class="ov-drug" data-drug="Natriumthiosulfat">Natriumthiosulfat</span></li>
            <li>Met-Hb → <span class="ov-drug" data-drug="Toluidinblau">Toluidinblau</span> / <span class="ov-drug" data-drug="Methylenblau">Methylenblau</span> · MH → <span class="ov-drug" data-drug="Dantrolen">Dantrolen</span> · Knollenblätterpilz → <span class="ov-drug" data-drug="Silymarin">Silibinin</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Schwermetalle</span><span class="ov-badge">Chelatoren</span></div>
            <div class="ov-sub">Komplexbildung · Fe · Pb · Hg/As · Cu</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Fe → <span class="ov-drug" data-drug="Deferoxamin">Deferoxamin</span> · Pb → <span class="ov-drug" data-drug="EDTA">Ca-Na<sub>2</sub>-EDTA</span> / <span class="ov-drug" data-drug="DMSA">DMSA</span> / <span class="ov-drug" data-drug="DMPS">DMPS</span></li>
            <li>Hg / As → <span class="ov-drug" data-drug="DMPS">DMPS</span>, <span class="ov-drug" data-drug="Dimercaprol">Dimercaprol</span> <span class="ov-flag ov-flag-old">obsolet / Reserve</span> · Cu → <span class="ov-drug" data-drug="Penicillamin">Penicillamin</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'antiepileptika-schema': {
    title: 'Antiepileptika',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Antikonvulsiva- und Anfallssuppressiva-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Ziel · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Na<sup>+</sup>-Kanalblocker</span><span class="ov-badge">fokal</span></div>
            <div class="ov-sub">spannungsabh. Na<sup>+</sup>-Kanäle↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Phenytoin">Phenytoin</span> <span class="ov-flag ov-flag-old">Reserve / 0. Ord.</span>, <span class="ov-drug" data-drug="Carbamazepin">Carbamazepin</span>, <span class="ov-drug" data-drug="Oxcarbazepin">Oxcarbazepin</span>, <span class="ov-drug" data-drug="Lacosamid">Lacosamid</span>, <span class="ov-drug" data-drug="Lamotrigin">Lamotrigin</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Breitband &amp; SV2A</span><span class="ov-badge">gen. + fokal</span></div>
            <div class="ov-sub">multi-target · Vesikelprotein SV2A</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Valproat">Valproat</span> (<span class="ov-drug" data-drug="Valproinsäure">Valproinsäure</span>), <span class="ov-drug" data-drug="Levetiracetam">Levetiracetam</span>, <span class="ov-drug" data-drug="Topiramat">Topiramat</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Ca<sup>2+</sup>-Kanäle</span><span class="ov-badge">T-Typ / α<sub>2</sub>δ</span></div>
            <div class="ov-sub">Thalamus-Ca<sup>2+</sup>↓ · präsynapt. Ca<sup>2+</sup>↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>T-Typ (Absencen): <span class="ov-drug" data-drug="Ethosuximid">Ethosuximid</span></li>
            <li>α<sub>2</sub>δ: <span class="ov-drug" data-drug="Gabapentin">Gabapentin</span>, <span class="ov-drug" data-drug="Pregabalin">Pregabalin</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>GABAerg</span><span class="ov-badge">GABA<sub>A</sub> / Abbau↓</span></div>
            <div class="ov-sub">Cl<sup>−</sup>-Einstrom↑ · GABA-T↓ · GAT-1↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>BZD: <span class="ov-drug" data-drug="Lorazepam">Lorazepam</span>, <span class="ov-drug" data-drug="Diazepam">Diazepam</span>, <span class="ov-drug" data-drug="Midazolam">Midazolam</span>, <span class="ov-drug" data-drug="Clonazepam">Clonazepam</span></li>
            <li>Weitere: <span class="ov-drug" data-drug="Phenobarbital">Phenobarbital</span>, <span class="ov-drug" data-drug="Vigabatrin">Vigabatrin</span> <span class="ov-flag ov-flag-old">Reserve: West-Syndr.</span>, <span class="ov-drug" data-drug="Tiagabin">Tiagabin</span> <span class="ov-flag ov-flag-old">a. H. seit 2013</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
  <div class="ov-note"><strong>DGN-Leitlinie &amp; Sicherheit:</strong> Moderne Bezeichnung „Anfallssuppressiva“ (ASM). <strong>Valproat</strong> ist streng teratogen (Verhütungsprogramm bei Frauen) und unterliegt seit 2024 einem <strong>Rote-Hand-Brief auch für Männer</strong> (potenzielles Risiko für Entwicklungsstörungen bei Zeugung unter Therapie + 3 Monate danach).</div>
</div>`,
  },

  'immunsuppressiva-schema': {
    title: 'Immunsuppressiva & DMARDs',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Immunsuppressiva- und DMARD-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Ziel · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>CNI &amp; mTOR</span><span class="ov-badge">T-Zellen</span></div>
            <div class="ov-sub">IL-2-Transkription / -Signal↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>CNI: <span class="ov-drug" data-drug="Ciclosporin">Ciclosporin</span>, <span class="ov-drug" data-drug="Tacrolimus">Tacrolimus</span></li>
            <li>mTOR↓: <span class="ov-drug" data-drug="Sirolimus">Sirolimus</span>, <span class="ov-drug" data-drug="Everolimus">Everolimus</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Antimetabolite / csDMARDs</span><span class="ov-badge">Proliferation↓</span></div>
            <div class="ov-sub">DHFR · Purin · Pyrimidin · IMPDH</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Methotrexat">Methotrexat</span>, <span class="ov-drug" data-drug="Azathioprin">Azathioprin</span> (<span class="ov-drug" data-drug="Mercaptopurin">Mercaptopurin</span>), <span class="ov-drug" data-drug="Mycophenolat">Mycophenolat</span>, <span class="ov-drug" data-drug="Leflunomid">Leflunomid</span>, <span class="ov-drug" data-drug="Sulfasalazin">Sulfasalazin</span>, <span class="ov-drug" data-drug="Hydroxychloroquin">Hydroxychloroquin</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Biologika (bDMARDs)</span><span class="ov-badge">AK &amp; Fusionsprotein</span></div>
            <div class="ov-sub">TNF-α · CD20 · IL-6R · CD25</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>TNF-α↓: <span class="ov-drug" data-drug="Infliximab">Infliximab</span> (AK), <span class="ov-drug" data-drug="Adalimumab">Adalimumab</span> (AK), <span class="ov-drug" data-drug="Etanercept">Etanercept</span> (TNF-R-Fc-Fusionsprotein)</li>
            <li>Weitere AK: <span class="ov-drug" data-drug="Rituximab">Rituximab</span> (CD20), <span class="ov-drug" data-drug="Tocilizumab">Tocilizumab</span> (IL-6R), <span class="ov-drug" data-drug="Basiliximab">Basiliximab</span> (CD25)</li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>JAK-Inhibitoren (tsDMARDs)</span><span class="ov-badge">oral</span></div>
            <div class="ov-sub">JAK-STAT-Signalweg↓ (Zytokin-Signal↓)</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Baricitinib">Baricitinib</span>, <span class="ov-drug" data-drug="Upadacitinib">Upadacitinib</span>, <span class="ov-drug" data-drug="Tofacitinib">Tofacitinib</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Glucocorticoide</span><span class="ov-badge">Zytokine↓</span></div>
            <div class="ov-sub">zytosol. Rezeptor → NF-κB↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Prednisolon">Prednisolon</span>, <span class="ov-drug" data-drug="Prednison">Prednison</span></td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'lipide-gicht-schema': {
    title: 'Lipid- & Harnsäuresenker',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Lipidsenker- und Gicht-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Ziel · Ort · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>LDL-Senker</span><span class="ov-badge">Leber / Darm</span></div>
            <div class="ov-sub">HMG-CoA↓ · ACL↓ · NPC1L1↓ · PCSK9↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Statine: <span class="ov-drug" data-drug="Atorvastatin">Atorvastatin</span>, <span class="ov-drug" data-drug="Simvastatin">Simvastatin</span>, <span class="ov-drug" data-drug="Rosuvastatin">Rosuvastatin</span>, <span class="ov-drug" data-drug="Pravastatin">Pravastatin</span>, <span class="ov-drug" data-drug="Lovastatin">Lovastatin</span></li>
            <li>NPC1L1↓ / ACL↓: <span class="ov-drug" data-drug="Ezetimib">Ezetimib</span> · <span class="ov-drug" data-drug="Bempedoinsäure">Bempedoinsäure</span> (Prodrug, keine Myopathie)</li>
            <li>PCSK9↓: <span class="ov-drug" data-drug="Alirocumab">Alirocumab</span>, <span class="ov-drug" data-drug="Evolocumab">Evolocumab</span> (AK) · <span class="ov-drug" data-drug="Inclisiran">Inclisiran</span> (siRNA)</li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>TG, Gallensäuren &amp; HDL</span><span class="ov-badge">Lipoproteine</span></div>
            <div class="ov-sub">PPARα · Anionenaustauscher · Lipolyse↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Fibrate: <span class="ov-drug" data-drug="Fenofibrat">Fenofibrat</span>, <span class="ov-drug" data-drug="Gemfibrozil">Gemfibrozil</span> <span class="ov-flag ov-flag-old">KI mit Statin</span></li>
            <li>Weitere: <span class="ov-drug" data-drug="Colestyramin">Colestyramin</span>, <span class="ov-drug" data-drug="Niacin">Niacin</span> <span class="ov-flag ov-flag-old">a. H. seit 2013</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Gicht – Akuter Anfall</span><span class="ov-badge">Entzündung↓</span></div>
            <div class="ov-sub">COX↓ · NF-κB↓ · Tubulin↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Indometacin">Indometacin</span>, <span class="ov-drug" data-drug="Ibuprofen">Ibuprofen</span> · <span class="ov-drug" data-drug="Prednisolon">Prednisolon</span> · <span class="ov-drug" data-drug="Colchicin">Colchicin</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Gicht – Dauertherapie</span><span class="ov-badge">Harnsäure↓</span></div>
            <div class="ov-sub">Xanthinoxidase↓ · URAT1↓ · Uratoxidase</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Urikostatika: <span class="ov-drug" data-drug="Allopurinol">Allopurinol</span>, <span class="ov-drug" data-drug="Febuxostat">Febuxostat</span></li>
            <li>Urikosurika / Enzym: <span class="ov-drug" data-drug="Probenecid">Probenecid</span>, <span class="ov-drug" data-drug="Benzbromaron">Benzbromaron</span> <span class="ov-flag ov-flag-old">Reserve / Lebertox.</span> · <span class="ov-drug" data-drug="Rasburicase">Rasburicase</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'schilddruese-schema': {
    title: 'Schilddrüsenhormone & Thyreostatika',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Schilddrüsenpharmaka-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Ziel · Ort · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Hypothyreose</span><span class="ov-badge">Substitution</span></div>
            <div class="ov-sub">nukleärer T<sub>3</sub>-Rezeptor</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Levothyroxin">Levothyroxin</span> (L-T<sub>4</sub>), <span class="ov-drug" data-drug="Liothyronin">Liothyronin</span> (T<sub>3</sub>)</td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Thyreostatika</span><span class="ov-badge">Synthese↓</span></div>
            <div class="ov-sub">TPO-Hemmung · NIS-Block · Freisetzung↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Thionamide (TPO↓): <span class="ov-drug" data-drug="Thiamazol">Thiamazol</span> (<span class="ov-drug" data-drug="Methimazol">Methimazol</span>), <span class="ov-drug" data-drug="Carbimazol">Carbimazol</span>, <span class="ov-drug" data-drug="Propylthiouracil">Propylthiouracil</span> (PTU: + T<sub>4</sub>→T<sub>3</sub>↓)</li>
            <li>NIS-Block / Freisetzung↓: <span class="ov-drug" data-drug="Perchlorat">Perchlorat</span> <span class="ov-flag ov-flag-old">KM-Prophylaxe / Reserve</span> · <span class="ov-drug" data-drug="Lithium">Lithium</span> (Dellas 12.3.5)</li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Iodid &amp; Radioiod</span><span class="ov-badge">Freisetzung / Ablation</span></div>
            <div class="ov-sub">Wolff-Chaikoff · β-Strahler (<sup>131</sup>I)</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Kaliumiodid">Kaliumiodid</span> · Radioiod (<sup>131</sup>I)</td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Symptomatik &amp; Konversion↓</span><span class="ov-badge">Peripherie</span></div>
            <div class="ov-sub">β-Block · Deiodinase↓ (thyreotox. Krise)</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Propranolol">Propranolol</span>, <span class="ov-drug" data-drug="Esmolol">Esmolol</span> · <span class="ov-drug" data-drug="Prednisolon">Prednisolon</span> / <span class="ov-drug" data-drug="Dexamethason">Dexamethason</span></td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'neuroleptika-schema': {
    title: 'Neuroleptika (Antipsychotika)',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Antipsychotika- und Neuroleptika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Rezeptor · Profil</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>1. Gen. hochpotent</span><span class="ov-badge">typisch · D<sub>2</sub>↓↓</span></div>
            <div class="ov-sub">antipsychotisch · kaum sedierend · EPMS↑</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Haloperidol">Haloperidol</span>, <span class="ov-drug" data-drug="Benperidol">Benperidol</span>, <span class="ov-drug" data-drug="Fluphenazin">Fluphenazin</span> <span class="ov-flag ov-flag-old">a. H.</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>1. Gen. niederpotent</span><span class="ov-badge">H<sub>1</sub> / α<sub>1</sub> / M<sub>1</sub></span></div>
            <div class="ov-sub">sedierend · schwacher D<sub>2</sub>-Block</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Melperon">Melperon</span>, <span class="ov-drug" data-drug="Pipamperon">Pipamperon</span>, <span class="ov-drug" data-drug="Promethazin">Promethazin</span>, <span class="ov-drug" data-drug="Chlorpromazin">Chlorpromazin</span> <span class="ov-flag ov-flag-old">a. H. / historisch</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>2. Gen. (Atypika)</span><span class="ov-badge">5-HT<sub>2A</sub> + D<sub>2</sub></span></div>
            <div class="ov-sub">D<sub>2</sub>-Block / Partialagonismus · weniger EPMS</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>5-HT<sub>2A</sub> + D<sub>2</sub>: <span class="ov-drug" data-drug="Clozapin">Clozapin</span>, <span class="ov-drug" data-drug="Olanzapin">Olanzapin</span>, <span class="ov-drug" data-drug="Quetiapin">Quetiapin</span>, <span class="ov-drug" data-drug="Risperidon">Risperidon</span></li>
            <li>D<sub>2</sub>-Partialagonisten: <span class="ov-drug" data-drug="Aripiprazol">Aripiprazol</span>, <span class="ov-drug" data-drug="Cariprazin">Cariprazin</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'antidepressiva-schema': {
    title: 'Antidepressiva & Phasenprophylaxe',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Antidepressiva- und Phasenprophylaktika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Ziel · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>SSRI &amp; SNRI</span><span class="ov-badge">Reuptake↓</span></div>
            <div class="ov-sub">5-HT↑ bzw. 5-HT + NA↑</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>SSRI: <span class="ov-drug" data-drug="Fluoxetin">Fluoxetin</span>, <span class="ov-drug" data-drug="Sertralin">Sertralin</span>, <span class="ov-drug" data-drug="Citalopram">Citalopram</span>, <span class="ov-drug" data-drug="Escitalopram">Escitalopram</span>, <span class="ov-drug" data-drug="Paroxetin">Paroxetin</span></li>
            <li>SNRI: <span class="ov-drug" data-drug="Venlafaxin">Venlafaxin</span>, <span class="ov-drug" data-drug="Duloxetin">Duloxetin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Trizyklika (TZA)</span><span class="ov-badge">unselektiv</span></div>
            <div class="ov-sub">5-HT / NA↑ + M<sub>1</sub> / α<sub>1</sub> / H<sub>1</sub>↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Amitriptylin">Amitriptylin</span>, <span class="ov-drug" data-drug="Imipramin">Imipramin</span> <span class="ov-flag ov-flag-old">in DE a. H.</span>, <span class="ov-drug" data-drug="Clomipramin">Clomipramin</span>, <span class="ov-drug" data-drug="Doxepin">Doxepin</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Atypische AD</span><span class="ov-badge">α<sub>2</sub> / NDRI / SARI / NMDA</span></div>
            <div class="ov-sub">α<sub>2</sub>-Block · NA/DA↑ · 5-HT<sub>2A</sub>↓ · NMDA↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li><span class="ov-drug" data-drug="Mirtazapin">Mirtazapin</span> (α<sub>2</sub>↓), <span class="ov-drug" data-drug="Bupropion">Bupropion</span> (NDRI), <span class="ov-drug" data-drug="Trazodon">Trazodon</span> (SARI; Dellas: bei SSRI)</li>
            <li>Therapieresistent: <span class="ov-drug" data-drug="Esketamin">Esketamin</span> (NMDA↓, intranasal)</li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>MAO-Hemmer &amp; Phyto</span><span class="ov-badge">Abbau↓</span></div>
            <div class="ov-sub">MAO-A/B↓ · Reuptake↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Tranylcypromin">Tranylcypromin</span> (irrevers. <span class="ov-flag ov-flag-old">Reserve / Tyramin</span>), <span class="ov-drug" data-drug="Moclobemid">Moclobemid</span> (MAO-A revers.) · <span class="ov-drug" data-drug="Johanniskraut">Johanniskraut</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Phasenprophylaxe</span><span class="ov-badge">Bipolar</span></div>
            <div class="ov-sub">Second-Messenger · Ionenkanäle (Dellas Kap. 19.5 &amp; 43)</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Lithium">Lithium</span> · <span class="ov-drug" data-drug="Valproat">Valproat</span>, <span class="ov-drug" data-drug="Lamotrigin">Lamotrigin</span>, <span class="ov-drug" data-drug="Carbamazepin">Carbamazepin</span></td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'glucocorticoide-schema': {
    title: 'Glukokortikoide & Mineralokortikoide',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Glucocorticoide-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Gruppe · Typ · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Systemisch</span><span class="ov-badge">1× → 30×</span></div>
            <div class="ov-sub">zytosol. Rezeptor → GRE · NF-κB↓ · ${abbrHtml('PLA<sub>2</sub>', 'Phospholipase A₂ (setzt Arachidonsäure aus Membranphospholipiden frei)')}↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Kurz / mittel: <span class="ov-drug" data-drug="Hydrocortison">Hydrocortison</span> (<span class="ov-drug" data-drug="Cortisol">Cortisol</span>, 1×), <span class="ov-drug" data-drug="Prednisolon">Prednisolon</span> / <span class="ov-drug" data-drug="Prednison">Prednison</span> (4×), <span class="ov-drug" data-drug="Methylprednisolon">Methylprednisolon</span> (5×)</li>
            <li>Lang / Mineralo: <span class="ov-drug" data-drug="Dexamethason">Dexamethason</span> (30×), <span class="ov-drug" data-drug="Fludrocortison">Fludrocortison</span> (Mineralo 100×, Dellas Tab. 9.2)</li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Topisch &amp; Inhalativ</span><span class="ov-badge">lokal</span></div>
            <div class="ov-sub">hoher First-Pass · lokale Entzündung↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Budesonid">Budesonid</span>, <span class="ov-drug" data-drug="Fluticason">Fluticason</span>, <span class="ov-drug" data-drug="Beclometason">Beclometason</span>, <span class="ov-drug" data-drug="Mometason">Mometason</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Synthesehemmer</span><span class="ov-badge">NNR↓</span></div>
            <div class="ov-sub">Steroidsynthese-Enzyme↓ (Cushing)</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Metyrapon">Metyrapon</span>, <span class="ov-drug" data-drug="Osilodrostat">Osilodrostat</span> (11β-Hydroxylase↓), <span class="ov-drug" data-drug="Ketoconazol">Ketoconazol</span> (Cushing)</td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'sexualhormone-schema': {
    title: 'Sexualhormone',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Sexualhormone-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Gruppe · Ziel · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Östrogene &amp; Gestagene</span><span class="ov-badge">Zyklus / Kontrazeption</span></div>
            <div class="ov-sub">ER / ${abbrHtml('PR', 'Progesteronrezeptor (Gestagenrezeptor)')} · Ovulation↓ · Antigestagen</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Östrogene: <span class="ov-drug" data-drug="Estradiol">Estradiol</span>, <span class="ov-drug" data-drug="Ethinylestradiol">Ethinylestradiol</span></li>
            <li>Gestagene: <span class="ov-drug" data-drug="Levonorgestrel">Levonorgestrel</span>, <span class="ov-drug" data-drug="Desogestrel">Desogestrel</span>, <span class="ov-drug" data-drug="Drospirenon">Drospirenon</span></li>
            <li>Modulatoren: <span class="ov-drug" data-drug="Mifepriston">Mifepriston</span> (${abbrHtml('PR', 'Progesteronrezeptor (Gestagenrezeptor)')}↓), <span class="ov-drug" data-drug="Ulipristalacetat">Ulipristalacetat</span> (SPRM), <span class="ov-drug" data-drug="Clomifen">Clomifen</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Antiöstrogene</span><span class="ov-badge">Mammakarzinom</span></div>
            <div class="ov-sub">SERM · Aromatase↓ · SERD</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>SERM / SERD: <span class="ov-drug" data-drug="Tamoxifen">Tamoxifen</span>, <span class="ov-drug" data-drug="Raloxifen">Raloxifen</span> · <span class="ov-drug" data-drug="Fulvestrant">Fulvestrant</span></li>
            <li>Aromatase↓: <span class="ov-drug" data-drug="Anastrozol">Anastrozol</span>, <span class="ov-drug" data-drug="Letrozol">Letrozol</span>, <span class="ov-drug" data-drug="Exemestan">Exemestan</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Antiandrogene</span><span class="ov-badge">Prostata / BPH</span></div>
            <div class="ov-sub">AR-Block · CYP17↓ · GnRH · 5α-Reduktase↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>AR-Blocker (1. Gen.): <span class="ov-drug" data-drug="Bicalutamid">Bicalutamid</span>, <span class="ov-drug" data-drug="Flutamid">Flutamid</span> <span class="ov-flag ov-flag-old">obsolet (Lebertox.)</span>, <span class="ov-drug" data-drug="Cyproteronacetat">Cyproteronacetat</span> <span class="ov-flag ov-flag-old">Meningeom-Risiko</span></li>
            <li>ARPI (2. Gen.) &amp; CYP17↓: <span class="ov-drug" data-drug="Enzalutamid">Enzalutamid</span>, <span class="ov-drug" data-drug="Apalutamid">Apalutamid</span>, <span class="ov-drug" data-drug="Darolutamid">Darolutamid</span> · <span class="ov-drug" data-drug="Abirateron">Abirateron</span> (CYP17↓)</li>
            <li>GnRH: Agonisten (<span class="ov-drug" data-drug="Leuprorelin">Leuprorelin</span>, <span class="ov-drug" data-drug="Goserelin">Goserelin</span>) · Antagonisten (<span class="ov-drug" data-drug="Degarelix">Degarelix</span>, <span class="ov-drug" data-drug="Relugolix">Relugolix</span>)</li>
            <li>5α-Reduktase↓: <span class="ov-drug" data-drug="Finasterid">Finasterid</span>, <span class="ov-drug" data-drug="Dutasterid">Dutasterid</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'histamin-migraene-schema': {
    title: 'Histamin, Anaphylaxie & Migräne',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Histamin-, Anaphylaxie- und Migräne-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Bereich · Rezeptor · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>H<sub>1</sub>-Blocker</span><span class="ov-badge">Allergie</span></div>
            <div class="ov-sub">H<sub>1</sub> (G<sub>q</sub>) · ZNS vs. peripher</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>1. Gen. (ZNS): <span class="ov-drug" data-drug="Diphenhydramin">Diphenhydramin</span>, <span class="ov-drug" data-drug="Dimenhydrinat">Dimenhydrinat</span>, <span class="ov-drug" data-drug="Doxylamin">Doxylamin</span>, <span class="ov-drug" data-drug="Clemastin">Clemastin</span>, <span class="ov-drug" data-drug="Promethazin">Promethazin</span></li>
            <li>2. Gen. (peripher): <span class="ov-drug" data-drug="Cetirizin">Cetirizin</span>, <span class="ov-drug" data-drug="Levocetirizin">Levocetirizin</span>, <span class="ov-drug" data-drug="Loratadin">Loratadin</span>, <span class="ov-drug" data-drug="Desloratadin">Desloratadin</span>, <span class="ov-drug" data-drug="Bilastin">Bilastin</span>, <span class="ov-drug" data-drug="Fexofenadin">Fexofenadin</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Anaphylaxie</span><span class="ov-badge">Notfall</span></div>
            <div class="ov-sub">α<sub>1</sub> / β<sub>2</sub> (1. Wahl) · H<sub>1</sub>↓ · NF-κB↓ (sekundär)</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>1. Wahl sofort: <span class="ov-drug" data-drug="Adrenalin">Adrenalin</span> (i.m.) · Bronchospasmus: <span class="ov-drug" data-drug="Salbutamol">Salbutamol</span></li>
            <li>Sekundär (nach Stabilisierung): <span class="ov-drug" data-drug="Clemastin">Clemastin</span>, <span class="ov-drug" data-drug="Dimetinden">Dimetinden</span>, <span class="ov-drug" data-drug="Prednisolon">Prednisolon</span>, <span class="ov-drug" data-drug="Dexamethason">Dexamethason</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Migräne – Akut</span><span class="ov-badge">5-HT<sub>1B/1D</sub> / CGRP</span></div>
            <div class="ov-sub">COX↓ · Vasokonstriktion &amp; CGRP↓ (Dellas Kap. 39.3)</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>NSAR / Analgetika: <span class="ov-drug" data-drug="Ibuprofen">Ibuprofen</span>, <span class="ov-drug" data-drug="Acetylsalicylsäure">ASS</span>, <span class="ov-drug" data-drug="Naproxen">Naproxen</span>, <span class="ov-drug" data-drug="Paracetamol">Paracetamol</span> (+ <span class="ov-drug" data-drug="Metoclopramid">MCP</span>)</li>
            <li>Triptane / Gepante: <span class="ov-drug" data-drug="Sumatriptan">Sumatriptan</span>, <span class="ov-drug" data-drug="Rizatriptan">Rizatriptan</span>, <span class="ov-drug" data-drug="Zolmitriptan">Zolmitriptan</span>, <span class="ov-drug" data-drug="Naratriptan">Naratriptan</span> · <span class="ov-drug" data-drug="Rimegepant">Rimegepant</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Migräne – Prophylaxe</span><span class="ov-badge">Dauer</span></div>
            <div class="ov-sub">β-Block · Antikonvulsiva · CGRP-AK / Gepante</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Klassisch: <span class="ov-drug" data-drug="Metoprolol">Metoprolol</span>, <span class="ov-drug" data-drug="Propranolol">Propranolol</span>, <span class="ov-drug" data-drug="Topiramat">Topiramat</span>, <span class="ov-drug" data-drug="Amitriptylin">Amitriptylin</span>, <span class="ov-drug" data-drug="Flunarizin">Flunarizin</span> <span class="ov-flag ov-flag-old">Reserve</span></li>
            <li>CGRP-AK / Gepante: <span class="ov-drug" data-drug="Erenumab">Erenumab</span> (R), <span class="ov-drug" data-drug="Fremanezumab">Fremanezumab</span>, <span class="ov-drug" data-drug="Galcanezumab">Galcanezumab</span> · <span class="ov-drug" data-drug="Atogepant">Atogepant</span>, <span class="ov-drug" data-drug="Rimegepant">Rimegepant</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'anaesthetika-schema': {
    title: 'Anästhetika & Muskelrelaxanzien',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Anästhetika- und Muskelrelaxanzien-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Ort · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Lokalanästhetika</span><span class="ov-badge">Na<sup>+</sup>-Block</span></div>
            <div class="ov-sub">spannungsabh. Na<sup>+</sup>-Kanal (intrazell.)</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Säureamide: <span class="ov-drug" data-drug="Lidocain">Lidocain</span>, <span class="ov-drug" data-drug="Bupivacain">Bupivacain</span>, <span class="ov-drug" data-drug="Ropivacain">Ropivacain</span>, <span class="ov-drug" data-drug="Mepivacain">Mepivacain</span>, <span class="ov-drug" data-drug="Articain">Articain</span>, <span class="ov-drug" data-drug="Prilocain">Prilocain</span></li>
            <li>Ester: <span class="ov-drug" data-drug="Procain">Procain</span>, <span class="ov-drug" data-drug="Tetracain">Tetracain</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Injektionsnarkotika</span><span class="ov-badge">i.v.</span></div>
            <div class="ov-sub">GABA<sub>A</sub>↑ · NMDA↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>GABA<sub>A</sub>: <span class="ov-drug" data-drug="Propofol">Propofol</span>, <span class="ov-drug" data-drug="Thiopental">Thiopental</span> <span class="ov-flag ov-flag-old">kaum genutzt</span>, <span class="ov-drug" data-drug="Etomidat">Etomidat</span></li>
            <li>NMDA↓: <span class="ov-drug" data-drug="Ketamin">Ketamin</span>, <span class="ov-drug" data-drug="Esketamin">Esketamin</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Inhalationsnarkotika</span><span class="ov-badge">volatil / Gas</span></div>
            <div class="ov-sub">ZNS · GABA<sub>A</sub>↑ / NMDA↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Volatil: <span class="ov-drug" data-drug="Sevofluran">Sevofluran</span>, <span class="ov-drug" data-drug="Isofluran">Isofluran</span>, <span class="ov-drug" data-drug="Desfluran">Desfluran</span> <span class="ov-flag ov-flag-old">EU-Verbot 2026</span></li>
            <li>Gas: <span class="ov-drug" data-drug="Lachgas">Lachgas</span> (N<sub>2</sub>O) <span class="ov-flag ov-flag-old">rückläufig</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Muskelrelaxanzien</span><span class="ov-badge">N<sub>M</sub>-Rezeptor</span></div>
            <div class="ov-sub">Endplatte · depolarisierend vs. kompetitiv (Dellas Kap. 02 / 45)</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Depolarisierend: <span class="ov-drug" data-drug="Succinylcholin">Succinylcholin</span> (<span class="ov-drug" data-drug="Suxamethonium">Suxamethonium</span>)</li>
            <li>Nicht-depolarisierend: <span class="ov-drug" data-drug="Rocuronium">Rocuronium</span>, <span class="ov-drug" data-drug="Vecuronium">Vecuronium</span>, <span class="ov-drug" data-drug="Atracurium">Atracurium</span>, <span class="ov-drug" data-drug="Cisatracurium">Cisatracurium</span></li>
            <li>Reversierung (Rocuronium/Vecuronium): <span class="ov-drug" data-drug="Sugammadex">Sugammadex</span></li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'sedativa-hypnotika-schema': {
    title: 'Benzodiazepine & Hypnotika',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Benzodiazepine- und Hypnotika-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Rezeptor · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Benzodiazepine</span><span class="ov-badge">GABA<sub>A</sub> · Frequenz↑</span></div>
            <div class="ov-sub">allosterisch · nur mit GABA</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Kurz: <span class="ov-drug" data-drug="Midazolam">Midazolam</span></li>
            <li>Mittel (6–24 h): <span class="ov-drug" data-drug="Lorazepam">Lorazepam</span>, <span class="ov-drug" data-drug="Oxazepam">Oxazepam</span>, <span class="ov-drug" data-drug="Temazepam">Temazepam</span>, <span class="ov-drug" data-drug="Flunitrazepam">Flunitrazepam</span> <span class="ov-flag ov-flag-old">BtM / selten</span>, <span class="ov-drug" data-drug="Alprazolam">Alprazolam</span></li>
            <li>Lang (&gt; 24 h): <span class="ov-drug" data-drug="Diazepam">Diazepam</span>, <span class="ov-drug" data-drug="Clonazepam">Clonazepam</span> · Antagonist: <span class="ov-drug" data-drug="Flumazenil">Flumazenil</span></li>
          </ul>
        </td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Z-Drugs &amp; Anxiolyse</span><span class="ov-badge">α<sub>1</sub> / 5-HT<sub>1A</sub></span></div>
            <div class="ov-sub">GABA<sub>A</sub>-α<sub>1</sub> · 5-HT<sub>1A</sub>-Partialagonist</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Zolpidem">Zolpidem</span>, <span class="ov-drug" data-drug="Zopiclon">Zopiclon</span> · <span class="ov-drug" data-drug="Buspiron">Buspiron</span></td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Barbiturate</span><span class="ov-badge">GABA<sub>A</sub> · Dauer↑</span></div>
            <div class="ov-sub">auch ohne GABA direkt öffnend · als Hypnotika obsolet</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Phenobarbital">Phenobarbital</span>, <span class="ov-drug" data-drug="Thiopental">Thiopental</span> <span class="ov-flag ov-flag-old">Hypnotika obsolet</span></td>
      </tr>
    </tbody>
  </table>
</div>`,
  },

  'parkinson-schema': {
    title: 'Antiparkinsonmittel',
    caption: '',
    defaultOpen: true,
    svg: `
<div class="ov-matrix-wrap" role="region" aria-label="Antiparkinsonmittel-Kurzübersicht">
  <table class="ov-matrix is-group">
    <thead>
      <tr>
        <th scope="col">Klasse · Ort · Mechanismus</th>
        <th scope="col">Wirkstoffe</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>L-DOPA + DDC↓</span><span class="ov-badge">Striatum</span></div>
            <div class="ov-sub">Dopamin-Vorstufe + periph. DDC-Block</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Levodopa">Levodopa</span> + <span class="ov-drug" data-drug="Carbidopa">Carbidopa</span> / <span class="ov-drug" data-drug="Benserazid">Benserazid</span></td>
      </tr>
      <tr>
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Dopaminagonisten</span><span class="ov-badge">D<sub>2</sub> / D<sub>3</sub></span></div>
            <div class="ov-sub">direkte Rezeptorstimulation</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>Nicht-ergolin: <span class="ov-drug" data-drug="Ropinirol">Ropinirol</span>, <span class="ov-drug" data-drug="Pramipexol">Pramipexol</span>, <span class="ov-drug" data-drug="Rotigotin">Rotigotin</span>, <span class="ov-drug" data-drug="Apomorphin">Apomorphin</span></li>
            <li>Ergolin: <span class="ov-drug" data-drug="Bromocriptin">Bromocriptin</span>, <span class="ov-drug" data-drug="Cabergolin">Cabergolin</span> <span class="ov-flag ov-flag-old">obsolet (Klappenfibrose)</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>Abbauhemmer</span><span class="ov-badge">MAO-B / COMT</span></div>
            <div class="ov-sub">Dopamin- / L-DOPA-Abbau↓</div>
          </div>
        </th>
        <td>
          <ul class="ov-cell-list">
            <li>MAO-B↓ (ZNS): <span class="ov-drug" data-drug="Selegilin">Selegilin</span>, <span class="ov-drug" data-drug="Rasagilin">Rasagilin</span>, <span class="ov-drug" data-drug="Safinamid">Safinamid</span></li>
            <li>COMT↓: <span class="ov-drug" data-drug="Entacapon">Entacapon</span>, <span class="ov-drug" data-drug="Opicapon">Opicapon</span>, <span class="ov-drug" data-drug="Tolcapon">Tolcapon</span> <span class="ov-flag ov-flag-old">Reserve / Lebertox.</span></li>
          </ul>
        </td>
      </tr>
      <tr class="ov-row-group">
        <th scope="row">
          <div class="ov-stack">
            <div class="ov-stack-head"><span>NMDA- &amp; M-Block</span><span class="ov-badge">Striatum</span></div>
            <div class="ov-sub">Glutamat↓ · zentrales ACh↓</div>
          </div>
        </th>
        <td><span class="ov-drug" data-drug="Amantadin">Amantadin</span> (NMDA↓) · <span class="ov-drug" data-drug="Biperiden">Biperiden</span> (M↓ <span class="ov-flag ov-flag-old">im Alter obsolet</span>)</td>
      </tr>
    </tbody>
  </table>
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
  'pk-formeln': { category: 'formula', kind: 'Formeln', shortTitle: 'Pharmakokinetik', chapters: 'Kap. 01' },
  'dosierung-formeln': { category: 'formula', kind: 'Formeln', shortTitle: 'Dosierung, Verdünnung & Infusion', chapters: 'Kap. 01 · Dosierungen' },
  'dosis-wirkung': { category: 'formula', kind: 'Diagramm', shortTitle: 'Dosis-Wirkungs-Kurve', chapters: 'Kap. 01' },
  'steady-state': { category: 'formula', kind: 'Diagramm', shortTitle: 'Steady-State-Anflutung', chapters: 'Kap. 01' },
  'kinetik-ordnung': { category: 'formula', kind: 'Diagramm', shortTitle: 'Eliminationskinetik (1. vs. 0. Ordnung)', chapters: 'Kap. 01' },
  'auc-bioverfuegbarkeit': { category: 'formula', kind: 'Diagramm', shortTitle: 'Bioverfügbarkeit (AUC, Cmax & tmax)', chapters: 'Kap. 01' },
  'raas-schema': { category: 'mechanism', kind: 'Schema', shortTitle: 'RAAS-Kaskade', chapters: 'Kap. 03 · 26 · 27' },
  'gerinnung-schema': { category: 'mechanism', kind: 'Schema', shortTitle: 'Gerinnung & Antikoagulanzien', chapters: 'Kap. 06 · 29' },
  'nephron-diuretika': { category: 'mechanism', kind: 'Schema', shortTitle: 'Diuretika am Nephron', chapters: 'Kap. 07 · 31' },
  'adrenozeptor-schema': { category: 'mechanism', kind: 'Tabelle', shortTitle: 'Adrenozeptoren (α & β)', chapters: 'Kap. 02' },
  'betablocker-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Betablocker', chapters: 'Kap. 02 · 05 · 26 · 27' },
  'parasympathikus-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Parasympathikus (M & N)', chapters: 'Kap. 02 · 45' },
  'vasodilatatoren-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Calciumkanalblocker & Vasodilatatoren', chapters: 'Kap. 04 · 26 · 28' },
  'antiarrhythmika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Antiarrhythmika (Vaughan-Williams)', chapters: 'Kap. 05 · 30' },
  'asthma-copd-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Asthma & COPD', chapters: 'Kap. 14 · 33' },
  'gi-trakt-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'GI-Trakt & Antiemetika', chapters: 'Kap. 15 · 34' },
  'antidiabetika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Insuline & Antidiabetika', chapters: 'Kap. 11 · 37' },
  'schilddruese-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Schilddrüsenhormone & Thyreostatika', chapters: 'Kap. 12.2 · 12.3 · 35' },
  'glucocorticoide-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Glukokortikoide & Mineralokortikoide', chapters: 'Kap. 09.2' },
  'sexualhormone-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Sexualhormone', chapters: 'Kap. 09.4' },
  'lipide-gicht-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Lipid- & Harnsäuresenker', chapters: 'Kap. 13 · 38' },
  'histamin-migraene-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Histamin, Anaphylaxie & Migräne', chapters: 'Kap. 10 · 39' },
  'analgetika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Analgetika (NSAR & Opioide)', chapters: 'Kap. 16 · 39' },
  'anaesthetika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Anästhetika & Muskelrelaxanzien', chapters: 'Kap. 17 · 02 · 45' },
  'sedativa-hypnotika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Benzodiazepine & Hypnotika', chapters: 'Kap. 18 · 43' },
  'neuroleptika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Neuroleptika (Antipsychotika)', chapters: 'Kap. 19 · 43' },
  'antidepressiva-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Antidepressiva & Phasenprophylaxe', chapters: 'Kap. 20 · 19 · 43' },
  'antiepileptika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Antiepileptika', chapters: 'Kap. 21 · 42' },
  'parkinson-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Antiparkinsonmittel', chapters: 'Kap. 22 · 42' },
  'antibiotika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Antibiotika & Tuberkulostatika', chapters: 'Kap. 23 · 41' },
  'antimykotika-virostatika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Antimykotika, Virustatika & Antiparasitika', chapters: 'Kap. 23' },
  'zytostatika-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Zytostatika & Immuntherapie', chapters: 'Kap. 24' },
  'immunsuppressiva-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Immunsuppressiva & DMARDs', chapters: 'Kap. 25 · 40' },
  'antidote-schema': { category: 'drugs', kind: 'Tabelle', shortTitle: 'Vergiftungen & Antidote', chapters: 'Kap. 46' },
};

export function getAllDiagramEntries() {
  return Object.keys(DIAGRAM_META)
    .filter((id) => Boolean(DIAGRAMS[id]))
    .map((id) => ({
      id,
      ...DIAGRAMS[id],
      ...(DIAGRAM_META[id] || { category: 'drugs', kind: 'Tabelle', shortTitle: DIAGRAMS[id].title, chapters: '' }),
    }));
}

export function getDiagram(id) {
  const def = DIAGRAMS[id];
  if (!def) return null;
  return {
    ...def,
    kind: DIAGRAM_META[id]?.kind || 'Tabelle',
  };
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

export function applyGermanTypography(html) {
  if (!html) return '';
  const str = String(html);
  // Skip pure SVG diagrams (SVG <text> uses fixed coordinates)
  if (/^\s*<svg\b/i.test(str)) return str;
  // Bind drug + inline status/warning flags + trailing punctuation (, ) .) together cleanly
  const bound = str.replace(
    /(<span\s+class="ov-drug\b[^>]*>[^<]*<\/span>)\s+(<span\s+class="ov-flag\b[^>]*>[^<]*<\/span>)([,.)]*)|(<span\s+class="ov-flag\b[^>]*>[^<]*<\/span>)([,.)]+)/gi,
    (m, drug, flag1, punct1, flag2, punct2) =>
      drug
        ? `<span style="white-space:nowrap">${drug}\u00A0${flag1}${punct1}</span>`
        : `<span style="white-space:nowrap">${flag2}${punct2}</span>`
  );
  return bound.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, text) => {
    if (tag) return tag;
    return text
      // Keep German reference prefixes with their numbers (Kap. 02, Tab. 9.2, S. 255, Kl. III, Stufe 1)
      .replace(/\b(Kap\.|Tab\.|Abb\.|S\.|Kl\.|Stufe)\s+(\d|[IVX])/g, '$1\u00A0$2')
      // Keep ordinals with their noun (1. Gen., 2. Gen., 1. Wahl, 0. Ord.)
      .replace(/\b(\d+\.)\s+(Gen\.|Wahl|Ord\.)/g, '$1\u00A0$2')
      // Keep numbers with units (6–24 h, 36 h, 12 J., 5 d, 50 %, 70 kg, 10 mg, 3 Monate)
      .replace(/(\d+(?:[.,–-]\d+)?)\s+(h|d|min|s|J\.|%|mg|µg|g|mL|L|kg|HWZ|Monate)\b/g, '$1\u00A0$2')
      // Keep short German multi-part abbreviations together (a. H., i. v., p. o., i. m., z. B., u. a.)
      .replace(/\b(a\.|i\.|p\.|z\.|u\.)\s+([A-Za-z]\.)/g, '$1\u00A0$2')
      // Keep trailing chapter ranges like "19.5 & 43)" or "02 / 45)" together
      .replace(/(\d)\s+(&amp;|&|\/)\s+(\d)/g, '$1\u00A0$2\u00A0$3')
      // Keep leading plus sign before short targets (+ T4, + MCP) together
      .replace(/(\+)\s+(T\b|MCP\b|α|β|Kl\.)/g, '$1\u00A0$2');
  });
}

export function formatExplanationHtml(q) {
  const f = q && SOLUTION_FORMULAS[q.id];
  if (f) return renderSolutionFormula(f);
  return formatPharmaHtml(q?.explanation || 'Keine Erklärung hinterlegt.');
}
