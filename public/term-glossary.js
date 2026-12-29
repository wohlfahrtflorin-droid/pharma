// Comprehensive medical & pharmacological term glossary (hover tooltips)
// Explains complex clinical, pathophysiological & pharmacokinetic terms in solutions and overview tiles.
// Format: [canonicalTerm, "Kurze, prüfungsrelevante Erklärung", optionalAliases?]

const TERM_ENTRIES = [
  // =========================================================================
  // 1. Hämatologie & Knochenmark
  // =========================================================================
  ['Agranulozytose', 'Akuter, lebensbedrohlicher Abfall der neutrophilen Granulozyten (< 500/µL) → schwere Infekte/Angina/Fieber (klassisch z. B. Metamizol, Clozapin, Thyreostatika)'],
  ['Neutropenie', 'Verminderung der neutrophilen Granulozyten im Blut → erhöhtes Infektionsrisiko'],
  ['Leukopenie', 'Verminderung der weißen Blutkörperchen (Leukozyten) im Blut'],
  ['Thrombozytopenie', 'Verminderung der Blutplättchen (Thrombozyten) → erhöhte Blutungsneigung (Petechien, Hämatome)'],
  ['Panzytopenie', 'Gleichzeitige Verminderung aller drei Blutzellreihen (Erythrozyten, Leukozyten, Thrombozyten)'],
  ['Myelosuppression', 'Hemmung der Blutbildung im Knochenmark → Leukopenie, Thrombozytopenie, Anämie', ['Knochenmarksuppression', 'Knochenmarkdepression']],
  ['Aplastische Anämie', 'Schwere Knochenmarkschädigung mit Ausfall aller Blutzellreihen (Panzytopenie)'],
  ['Hämolyse', 'Vorzeitiger Zerfall roter Blutkörperchen (Erythrozyten) → hämolytische Anämie, Ikterus', ['hämolytische Anämie', 'hämolytisch']],
  ['Methämoglobinämie', 'Oxidation von Fe²⁺ zu Fe³⁺ im Hämoglobin → kein O₂-Transport mehr, Zyanose (z. B. Prilocain, Nitrite)'],
  ['Coombs-Test', 'Nachweis von Antikörpern auf Erythrozyten (z. B. positiv unter Methyldopa)'],

  // =========================================================================
  // 2. Herz, Kreislauf & Elektrophysiologie
  // =========================================================================
  ['Torsades de pointes', 'Lebensbedrohliche polymorphe ventrikuläre Tachykardie („Spitzenumkehr“) bei verlängerter QT-Zeit', ['Torsades', 'Torsade de pointes']],
  ['QT-Verlängerung', 'Verzögerte ventrikuläre Repolarisation im EKG → Risiko für Torsades-de-pointes-Tachykardien'],
  ['Proarrhythmogen', 'Fähigkeit eines Medikaments (v. a. Antiarrhythmika), selbst neue Herzrhythmusstörungen auszulösen', ['proarrhythmogen', 'proarrhythmogene']],
  ['AV-Block', 'Verzögerung oder Unterbrechung der Erregungsleitung zwischen Vorhof und Kammer im AV-Knoten (Grad I–III)'],
  ['Asystolie', 'Vollständiger elektrischer und mechanischer Herzstillstand (Nulllinie im EKG)'],
  ['Extrasystolen', 'Vorzeitige, zusätzliche Herzschläge außerhalb des normalen Sinusrhythmus'],
  ['Bradykardie', 'Verlangsamter Herzschlag (< 60 Schläge/min)'],
  ['Tachykardie', 'Beschleunigter Herzschlag (> 100 Schläge/min)'],
  ['Reflextachykardie', 'Kompensatorischer Herzfrequenzanstieg über Barorezeptoren nach raschem Blutdruckabfall (z. B. Vasodilatatoren)'],
  ['Reflexbradykardie', 'Kompensatorischer Herzfrequenzabfall über Barorezeptoren/Vagus nach starkem Blutdruckanstieg (z. B. Noradrenalin, Phenylephrin)'],
  ['Orthostase', 'Blutdruckabfall beim Aufrichten/Aufstehen (orthostatische Hypotonie) → Schwindel, Schwarzwerden, Synkope', ['orthostatische Hypotonie', 'orthostatischer Blutdruckabfall', 'orthostatisch', 'orthostatische']],
  ['Rebound-Hypertonie', 'Überschießender Blutdruckanstieg nach abruptem Absetzen eines Antihypertensivums (klassisch Clonidin)', ['Rebound-Tachykardie', 'Rebound-Phänomen', 'Rebound']],
  ['Synkope', 'Kurzzeitiger, spontan reversibler Bewusstseinsverlust durch vorübergehende zerebrale Minderdurchblutung'],
  ['Hypotonie', 'Zu niedriger arterieller Blutdruck', ['Hypotension']],
  ['Hypertonie', 'Erhöhter arterieller Blutdruck (Bluthochdruck)', ['Hypertension']],
  ['Vasokonstriktion', 'Engstellung (Kontraktion) der Blutgefäße → peripherer Widerstand & Blutdruck steigen'],
  ['Vasodilatation', 'Weitstellung (Erschlaffung) der Blutgefäße → peripherer Widerstand & Blutdruck sinken'],
  ['Inotropie', 'Beeinflussung der Kontraktionskraft des Herzmuskels (positiv inotrop = Kraft ↑, negativ inotrop = Kraft ↓)', ['inotrop', 'inotrope']],
  ['Chronotropie', 'Beeinflussung der Herzfrequenz am Sinusknoten (positiv = HF ↑, negativ = HF ↓)', ['chronotrop', 'chronotrope']],
  ['Dromotropie', 'Beeinflussung der Erregungsleitungsgeschwindigkeit im AV-Knoten (negativ = Überleitung ↓)', ['dromotrop', 'dromotrope']],
  ['Bathmotropie', 'Beeinflussung der Erregbarkeit des Herzmuskels (Reizschwelle)', ['bathmotrop']],
  ['Lusitropie', 'Beeinflussung der Erschlaffungsgeschwindigkeit (Relaxation) des Herzmuskels in der Diastole', ['lusitrop']],
  ['Vagoton', 'Den Parasympathikus (N. vagus) verstärkend → Herzfrequenz & AV-Überleitung sinken', ['vagoton', 'vagotone']],
  ['Kardiomyopathie', 'Erkrankung des Herzmuskels mit eingeschränkter Pump- oder Füllungsfunktion'],
  ['Ischämie', 'Verminderte oder fehlende Durchblutung eines Gewebes → Sauerstoffmangel'],
  ['Thrombose', 'Bildung eines Blutgerinnsels (Thrombus) innerhalb eines Blutgefäßes'],
  ['Embolie', 'Verschleppung eines Blutgerinnsels oder Fremdkörpers mit akutem Gefäßverschluss'],
  ['Thromboembolie', 'Gefäßverschluss durch ein verschlepptes Blutgerinnsel (z. B. Lungenembolie nach TVT)'],
  ['Vaskulitis', 'Entzündung der Blutgefäßwände'],

  // =========================================================================
  // 3. Auge, Vegetatives Nervensystem & Neurologie
  // =========================================================================
  ['Mydriasis', 'Pupillenerweiterung (durch α₁-Stimulation oder M₃-Blockade wie bei Atropin/Tropicamid)'],
  ['Miosis', 'Pupillenverengung (durch M₃-Stimulation wie Pilocarpin oder zentral durch Opioide)'],
  ['Zykloplegie', 'Lähmung des Ziliarmuskels → Verlust der Nahakkommodation (unscharfes Nahsehen, z. B. Atropin)'],
  ['Akkommodation', 'Anpassung der Augenlinse an Nah- und Fernsicht durch den Ziliarmuskel (parasympathisch M₃)'],
  ['Glaukom', 'Grüner Star – Schädigung des Sehnervs, meist durch erhöhten Augeninnendruck'],
  ['Engwinkelglaukom', 'Akuter Glaukomanfall durch Verlegung des Kammerwinkels (Kontraindikation für Anticholinergika/Mydriatika!)'],
  ['Katarakt', 'Grauer Star – Eintrübung der Augenlinse (z. B. unter Langzeit-Glukokortikoiden)'],
  ['Phosphene', 'Lichtwahrnehmungen/Lichtblitze ohne äußeren Lichtreiz (typische UAW von Ivabradin durch I_h-Hemmung in der Retina)'],
  ['Optikusneuritis', 'Entzündung des Sehnervs mit Visusminderung & Rot-Grün-Sehstörung (klassische UAW von Ethambutol)'],
  ['Kornea-Einlagerungen', 'Mikroablagerungen in der Hornhaut des Auges (Cornea verticillata, typisch unter Amiodaron, meist reversibel)'],
  ['Xerostomie', 'Ausgeprägte Mundtrockenheit (z. B. durch Anticholinergika oder Sjögren-Syndrom)'],
  ['Kinetose', 'Reise-/Bewegungskrankheit mit Übelkeit und Schwindel (Therapie z. B. Scopolamin, Dimenhydrinat)'],
  ['Faszikulationen', 'Unwillkürliche, sichtbare Zuckungen einzelner Muskelfaserbündel (z. B. initial nach Suxamethonium)'],
  ['Maligne Hyperthermie', 'Lebensbedrohliche Stoffwechselentgleisung mit extremem Fieber, Muskelrigidität & Hyperkaliämie (Trigger: volatile Anästhetika, Suxamethonium; Antidot: Dantrolen)'],
  ['Myasthenia gravis', 'Autoimmunerkrankung mit Antikörpern gegen nikotinische ACh-Rezeptoren der motorischen Endplatte → belastungsabhängige Muskelschwäche'],
  ['Phäochromozytom', 'Katecholamin-produzierender Tumor des Nebennierenmarks → anfallsweise schwere Blutdruckkrisen'],
  ['Parkinsonoid', 'Medikamenteninduziertes Parkinson-Syndrom (Rigor, Tremor, Akinese) durch Dopamin-D₂-Blockade (z. B. Antipsychotika, Metoclopramid)'],
  ['Akathisie', 'Quälende motorische Sitz- und Bewegungsunruhe (extrapyramidale UAW von Antipsychotika)'],
  ['Dyskinesie', 'Unwillkürliche, fehlregulierte Bewegungsabläufe (z. B. Spätdyskinesien unter Langzeit-Antipsychotika oder L-DOPA)'],
  ['Dystonie', 'Unwillkürliche, anhaltende Muskelverkrampfungen mit abnormer Haltung (z. B. Blickkrampf / Frühdyskinesie unter Haloperidol)'],
  ['Serotoninsyndrom', 'Lebensbedrohlicher Serotonin-Überschuss: Fieber, Agitation, Hyperreflexie, Klonus, Tachykardie (z. B. SSRI + MAO-Hemmer/Linezolid/Tramadol)'],
  ['Anticholinerg', 'Hemmung von Acetylcholin an Muskarinrezeptoren → Mundtrockenheit, Mydriasis, Tachykardie, Harnverhalt, Obstipation, Verwirrtheit', ['anticholinerg', 'anticholinerge', 'anticholinergen', 'anticholinerges Syndrom']],
  ['Cholinerg', 'Über Acetylcholin vermittelt bzw. parasympathisch wirkend (Speichelfluss, Miosis, Bradykardie, Bronchokonstriktion)', ['cholinerg', 'cholinerge', 'cholinergen']],
  ['Polyneuropathie', 'Schädigung mehrerer peripherer Nerven (Taubheit, Kribbeln, Schwäche – z. B. durch Isoniazid, Vincristin, Cisplatin)'],
  ['Parästhesien', 'Missempfindungen wie Kribbeln, Ameisenlaufen oder Taubheitsgefühl', ['Parästhesie']],
  ['Ataxie', 'Störung der Bewegungskoordination und des Gleichgewichts (z. B. Phenytoin-/Lithium-Überdosierung)'],
  ['Nystagmus', 'Unwillkürliche, rhythmische Augenbewegungen (Augenzittern – z. B. bei Phenytoin-Toxizität)'],
  ['Tinnitus', 'Ohrgeräusche (Pfeifen/Rauschen) ohne äußere Schallquelle (z. B. Salicylat-Intoxikation, Aminoglykoside)'],
  ['Vertigo', 'Schwindelgefühl (Dreh- oder Schwankschwindel)'],

  // =========================================================================
  // 4. Stoffwechsel, Niere & Elektrolyte
  // =========================================================================
  ['Laktatazidose', 'Lebensbedrohliche Übersäuerung des Blutes durch Milchsäure-Anreicherung (seltene, gefürchtete UAW von Metformin bei Niereninsuffizienz/Hypoxie)'],
  ['Ketoazidose', 'Übersäuerung des Blutes durch Ketonkörper (Insulinmangel; auch euglykämisch unter SGLT-2-Hemmern möglich)'],
  ['Azidose', 'Übersäuerung des Blutes (pH < 7,35)'],
  ['Alkalose', 'Zu hoher Blut-pH (> 7,45, z. B. metabolische Alkalose unter Schleifen- und Thiaziddiuretika)'],
  ['Hypoglykämie', 'Unterzuckerung (Blutzucker < 70 mg/dL bzw. < 3,9 mmol/L) → Schwitzen, Zittern, Verwirrtheit, Koma'],
  ['Hyperglykämie', 'Erhöhter Blutzuckerspiegel'],
  ['Hyperkaliämie', 'Erhöhtes Serumkalium (> 5,0 mmol/L) → Gefahr lebensbedrohlicher Herzrhythmusstörungen (z. B. ACE-Hemmer + Spironolacton)'],
  ['Hypokaliämie', 'Erniedrigtes Serumkalium (< 3,5 mmol/L) → Arrhythmien, Muskelschwäche, verstärkte Digitalis-Toxizität'],
  ['Hyponatriämie', 'Erniedrigtes Serumnatrium (< 135 mmol/L) → Verwirrtheit, Krampfanfälle (z. B. Thiazide, SSRI/SIADH)'],
  ['Hyperkalzämie', 'Erhöhtes Serumkalzium (z. B. unter Thiaziddiuretika durch vermehrte Ca²⁺-Rückresorption)'],
  ['Hyperurikämie', 'Erhöhte Harnsäure im Blut → Risiko für Gichtanfälle (z. B. Thiazide, Schleifendiuretika, Pyrazinamid)'],
  ['Glucosurie', 'Ausscheidung von Glukose über den Urin (Wirkprinzip der SGLT-2-Hemmer)'],
  ['Natriurese', 'Vermehrte Ausscheidung von Natrium über den Urin'],
  ['Diurese', 'Harnausscheidung über die Nieren (Diuretika steigern die Diurese)'],
  ['Harnverhalt', 'Unfähigkeit, die gefüllte Harnblase zu entleeren (typische UAW von Anticholinergika/Opioiden, v. a. bei BPH)'],
  ['Anurie', 'Fehlende oder stark verminderte Urinausscheidung (< 100 mL/24 h)'],
  ['Oligurie', 'Verminderte Urinausscheidung (< 500 mL/24 h)'],

  // =========================================================================
  // 5. Toxizität, Allergie, Haut & Organ-UAW
  // =========================================================================
  ['Ototoxizität', 'Schädigung des Innenohrs (Hörverlust, Tinnitus, Gleichgewichtsstörung – z. B. Aminoglykoside, Schleifendiuretika, Cisplatin)', ['ototoxisch', 'oto-/nephrotoxisch']],
  ['Nephrotoxizität', 'Nierenschädigende Wirkung (z. B. Aminoglykoside, Vancomycin, NSAR, Cisplatin, Ciclosporin)', ['nephrotoxisch', 'nephrotoxische']],
  ['Hepatotoxizität', 'Leberschädigende Wirkung (z. B. Paracetamol-Überdosis, Isoniazid, Rifampicin, Valproat)', ['hepatotoxisch', 'hepatotoxische']],
  ['Neurotoxizität', 'Nervenschädigende Wirkung', ['neurotoxisch']],
  ['Kardiotoxizität', 'Herzmuskelschädigende Wirkung (z. B. Anthrazykline wie Doxorubicin, Trastuzumab)', ['kardiotoxisch']],
  ['Phototoxizität', 'Sonnenbrandartige Hautreaktion unter UV-Licht durch Medikamente (z. B. Tetracycline, Amiodaron, Fluorchinolone)', ['phototoxisch', 'Photosensibilität', 'Phototox.']],
  ['Teratogenität', 'Fehlbildungen beim ungeborenen Kind verursachend (Fruchtschädigung in der Schwangerschaft)', ['teratogen', 'teratogene']],
  ['Reye-Syndrom', 'Seltene, lebensbedrohliche akute Enzephalopathie mit Leberverfettung bei Kindern nach ASS-Gabe bei Virusinfekt'],
  ['Red-Man-Syndrom', 'Histamin-vermittelte Rötung von Gesicht/Oberkörper & Juckreiz bei zu schneller i.v.-Infusion von Vancomycin (keine echte Allergie!)'],
  ['Disulfiram-Effekt', 'Hemmung der Aldehyddehydrogenase → Acetaldehyd-Stau mit Flush, Übelkeit, Tachykardie bei Alkohol (z. B. Metronidazol)'],
  ['Stevens-Johnson-Syndrom', 'Schwere, lebensbedrohliche blasenbildende Arzneimittelreaktion von Haut und Schleimhäuten (z. B. Allopurinol, Lamotrigin, Sulfonamide)'],
  ['Lyell-Syndrom', 'Toxische epidermale Nekrolyse (TEN) – maximale, lebensbedrohliche Hautablösung durch Medikamente'],
  ['Angioödem', 'Akute, tiefe Schwellung von Haut/Schleimhaut (Lippen, Zunge, Kehlkopf → Erstickungsgefahr! Klassisch unter ACE-Hemmern durch Bradykinin ↑)'],
  ['Anaphylaxie', 'Akute, potenziell lebensbedrohliche systemische allergische Sofortreaktion (Schock, Bronchospasmus, Urtikaria; 1. Wahl: Adrenalin i.m.)'],
  ['Urtikaria', 'Nesselsucht – juckende Quaddeln der Haut (Histamin-vermittelt)'],
  ['Exanthem', 'Akuter, ausgedehnter Hautausschlag (z. B. Arzneimittelexanthem unter Aminopenicillinen)'],
  ['Pruritus', 'Juckreiz'],
  ['Gingivahyperplasie', 'Wucherung des Zahnfleisches (klassische UAW von Phenytoin, Ciclosporin und Ca²⁺-Kanalblockern wie Nifedipin)'],
  ['Gynäkomastie', 'Vergrößerung der männlichen Brustdrüse (z. B. Spironolacton durch antiandrogene Wirkung)'],
  ['Hirsutismus', 'Vermehrte männliche Körperbehaarung bei Frauen (z. B. Ciclosporin, Minoxidil)'],
  ['Cushing-Syndrom', 'Symptomenkomplex durch Glukokortikoid-Überschuss: Stammfettsucht, Vollmondgesicht, Hypertonie, Diabetes, Osteoporose, Hautatrophie'],
  ['Osteoporose', 'Abnahme der Knochendichte mit erhöhtem Frakturrisiko (z. B. Langzeit-Glukokortikoide, Heparin, PPI)'],
  ['Alopezie', 'Haarausfall (z. B. unter Zytostatika, Heparin, Valproat)'],
  ['Hyperprolaktinämie', 'Erhöhter Prolaktinspiegel durch D₂-Blockade im Hypophysenvorderlappen (z. B. Antipsychotika, Metoclopramid) → Galaktorrhö, Amenorrhö'],
  ['Galaktorrhö', 'Milchfluss aus der Brust außerhalb der Stillzeit (Folge einer Hyperprolaktinämie)'],
  ['Rhabdomyolyse', 'Akuter Zerfall quergestreifter Muskulatur (CK ↑↑, Myoglobinurie → Nierenversagen; gefürchtete UAW von Statinen + Fibraten)'],
  ['Myopathie', 'Muskelerkrankung mit Muskelschmerzen und -schwäche (z. B. unter Statinen oder Glukokortikoiden)'],
  ['Tendinopathie', 'Schmerzhafte Sehnenerkrankung bis hin zur Sehnenruptur (Achillessehne – klassische UAW von Fluorchinolonen)'],
  ['Sehnenruptur', 'Riss einer Sehne (v. a. Achillessehne; bekanntes Risiko unter Fluorchinolonen wie Ciprofloxacin/Levofloxacin)'],
  ['Lungenfibrose', 'Vernarbung/Bindegewebsvermehrung des Lungengewebes mit Atemnot (z. B. Amiodaron, Bleomycin, Methotrexat, Nitrofurantoin)'],
  ['Lebernekrose', 'Absterben von Leberzellen bis zum akuten Leberversagen (z. B. Paracetamol-Überdosierung über NAPQI)'],
  ['Cholestase', 'Gallenstau durch gestörten Galleabfluss oder -bildung → Ikterus, Juckreiz'],
  ['Ikterus', 'Gelbsucht – Gelbfärbung von Haut und Skleren durch erhöhtes Bilirubin'],
  ['Pankreatitis', 'Entzündung der Bauchspeicheldrüse'],
  ['Lupus-like', 'Medikamenteninduziertes Lupus-erythematodes-ähnliches Syndrom (Fieber, Gelenkschmerzen, ANA positiv – z. B. Procainamid, Hydralazin, Isoniazid)'],
  ['Nekrose', 'Pathologisches Absterben von Zellen oder Gewebe'],
  ['Fibrose', 'Krankhafte Vermehrung von Bindegewebe (Vernarbung) in einem Organ'],

  // =========================================================================
  // 6. GI, Lunge, Infektiologie & Analgesie
  // =========================================================================
  ['Obstipation', 'Verstopfung (z. B. unter Opioiden ohne Toleranzentwicklung, Verapamil, Anticholinergika)'],
  ['Meteorismus', 'Blähungen / vermehrte Gasansammlung im Darm (typisch unter Acarbose)'],
  ['Diarrhö', 'Durchfall'],
  ['Emesis', 'Erbrechen'],
  ['Ulkus', 'Tiefer Schleimhautdefekt (Geschwür), z. B. Magen-/Duodenalulkus durch NSAR (Prostaglandin-Mangel)'],
  ['Pseudomembranöse Kolitis', 'Schwere Dickdarmentzündung durch Clostridioides difficile nach Antibiotikatherapie (v. a. Clindamycin, Cephalosporine, Fluorchinolone)'],
  ['Soor', 'Pilzinfektion der Schleimhaut (meist Candida albicans im Mund/Rachen, z. B. nach inhalativen Glukokortikoiden)'],
  ['Bronchospasmus', 'Krampfartige Verengung der Bronchien mit akuter Atemnot (z. B. durch nicht-selektive Betablocker bei Asthma)'],
  ['Bronchodilatation', 'Erweiterung der Bronchien (v. a. über β₂-Agonisten oder M₃-Antagonisten)'],
  ['Atemdepression', 'Abflachung und Verlangsamung der Atmung durch Hemmung des Atemzentrums (lebensbedrohliche Hauptgefahr bei Opioid-Überdosierung)'],
  ['Tokolyse', 'Medikamentöse Wehenhemmung (z. B. β₂-Agonisten wie Fenoterol, Atosiban)'],
  ['Bakterizid', 'Bakterien abtötend (z. B. β-Lactame, Glykopeptide, Aminoglykoside, Fluorchinolone)', ['bakterizid', 'bakterizide']],
  ['Bakteriostatisch', 'Bakterienwachstum hemmend (Immunsystem eliminiert Keime; z. B. Tetracycline, Makrolide, Clindamycin)', ['bakteriostatisch', 'bakteriostatische']],
  ['Antiphlogistisch', 'Entzündungshemmend (z. B. saure NSAR wie Ibuprofen/Diclofenac, Glukokortikoide)', ['antiphlogistisch', 'antiphlogistische']],
  ['Antipyretisch', 'Fiebersenkend (z. B. Paracetamol, Metamizol, Ibuprofen, ASS)', ['antipyretisch', 'antipyretische']],
  ['Analgetisch', 'Schmerzlindernd', ['analgetisch', 'analgetische']],
  ['Spasmolytisch', 'Krampflösend an der glatten Muskulatur (z. B. Metamizol, Butylscopolamin)', ['spasmolytisch', 'spasmolytische']],

  // =========================================================================
  // 7. Allgemeine Pharmakokinetik & Pharmakodynamik
  // =========================================================================
  ['Tachyphylaxie', 'Sehr rasche Wirkungsabschwächung bei wiederholter Gabe innerhalb von Minuten bis Stunden (z. B. indirekte Sympathomimetika, Nitrate)'],
  ['Toleranz', 'Allmähliche Wirkungsabschwächung bei längerer Einnahme → höhere Dosis nötig (z. B. Opioide, Benzodiazepine)'],
  ['Prodrug', 'Inaktive Vorstufe, die erst im Körper (meist in der Leber) zum eigentlichen Wirkstoff aktiviert wird (z. B. Enalapril, Clopidogrel, Codein, Methyldopa)'],
  ['First-Pass-Effekt', 'Präsystemischer Abbau eines oral eingenommenen Wirkstoffs in Darmwand und Leber vor Erreichen des großen Kreislaufs'],
  ['Enterohepatischer Kreislauf', 'Ausscheidung eines Wirkstoffs über die Galle in den Darm und erneute Rückresorption → verlängerte Wirkdauer', ['enterohepatisch', 'enterohepatischer']],
  ['Bioverfügbarkeit', 'Anteil (F, 0–100 %) einer verabreichten Dosis, der unverändert den systemischen Blutkreislauf erreicht (i.v. = 100 %)'],
  ['Steady-State', 'Fließgleichgewicht, bei dem Zufuhr = Elimination pro Zeiteinheit (erreicht nach ca. 4–5 Halbwertszeiten)'],
  ['Clearance', 'Plasmavolumen pro Zeiteinheit (z. B. mL/min oder L/h), das vollständig von einem Wirkstoff befreit wird'],
  ['Verteilungsvolumen', 'Scheinbares Volumen (Vd), in dem sich ein Wirkstoff verteilen müsste, um überall die Plasmakonzentration zu erreichen (hoch = starke Gewebebindung)'],
  ['Partialagonist', 'Bindet an den Rezeptor, erreicht aber selbst bei voller Besetzung eine geringere Maximalwirkung als ein voller Agonist (z. B. Buprenorphin, Pindolol)'],
  ['Allosterisch', 'Bindung an einer anderen Stelle des Rezeptors als der endogene Ligand → moduliert dessen Wirkung (z. B. Benzodiazepine am GABA_A-Rezeptor)', ['allosterisch', 'allosterische']],
  ['Ceiling-Effekt', 'Deckeneffekt: Ab einer bestimmten Dosis lässt sich die maximale Wirkung nicht weiter steigern (z. B. Buprenorphin)', ['Ceiling']],
  ['Enzyminduktion', 'Steigerung der Bildung abbauender Enzyme (v. a. CYP450, z. B. durch Rifampicin, Carbamazepin, Johanniskraut) → Spiegel anderer Medikamente sinken'],
  ['Enzyminhibition', 'Hemmung abbauender Enzyme (v. a. CYP450, z. B. durch Clarithromycin, Azole, Grapefruit) → Spiegel anderer Medikamente steigen'],
  ['Chelatbildung', 'Bildung schwer löslicher Komplexe mit mehrwertigen Kationen (Ca²⁺, Mg²⁺, Fe²⁺) im Darm → verminderte Resorption (z. B. Tetracycline, Fluorchinolone)', ['Chelate', 'Ca²⁺-Chelate']],
];

export const PHARMA_TERMS = [];
for (const [canonical, desc, aliases = []] of TERM_ENTRIES) {
  PHARMA_TERMS.push([canonical, desc]);
  for (const alias of aliases) {
    PHARMA_TERMS.push([alias, desc]);
  }
}
