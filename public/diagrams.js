// Self-contained, Dark-Mode-aware SVG diagrams, HTML PK formula card, and scientific text formatter
// (ES module shared by both the web app and the Anki .apkg generator)

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Safely renders pharmacological/chemical subscripts & superscripts on plain text (XSS-safe)
export function formatPharmaHtml(raw) {
  let s = escapeHtml(raw);

  // 1. Explicit powers: 10^(pKa−pH), 10^1, (½)^n, and scientific notation like "0,3 x 10-8 M"
  s = s.replace(/\b10\^\(([^)]+)\)/g, '10<sup>($1)</sup>');
  s = s.replace(/\b10\^([−-]?\d+)/g, '10<sup>$1</sup>');
  s = s.replace(/([x×]\s*)10-(\d+)(\s*(?:M|mol|mmol|µmol|nmol)\b)/g, '$110<sup>−$2</sup>$3');
  s = s.replace(/\b10-(\d+)(\s*(?:M|mol)\b)/g, '10<sup>−$1</sup>$2');

  // 2. Normalize PDF-spaced receptors (e.g. "H 1 -Rezeptor", "5-HT 3")
  s = s.replace(/\b(H|M|D|AT|V)\s+([1-5])(?=\s*[-–)]|\s*(?:Rezeptor|Blocker|Antagonist|Agonist))/g, '$1$2');
  s = s.replace(/\b5-HT\s+([1-4][A-D]?)\b/g, '5-HT$1');

  // 3. Pharmacokinetic & pharmacodynamic variables
  s = s.replace(/\bt\s*1\/2\b/g, 't<sub>1/2</sub>');
  s = s.replace(/\bt½\b/g, 't<sub>1/2</sub>');
  s = s.replace(/\b(EC|IC|ED|LD)50\b/g, '$1<sub>50</sub>');
  s = s.replace(/\b(E|C|t)max\b/g, '$1<sub>max</sub>');
  s = s.replace(/\bCss\b/g, 'C<sub>ss</sub>');
  s = s.replace(/\bVd\b/g, 'V<sub>d</sub>');
  s = s.replace(/\bC0\b/g, 'C<sub>0</sub>');
  s = s.replace(/\bpK([as])\b/g, 'pK<sub>$1</sub>');
  s = s.replace(/\bAUCoral\b/g, 'AUC<sub>oral</sub>');
  s = s.replace(/\bAUCi\.v\./g, 'AUC<sub>i.v.</sub>');

  // 4. Ions & multi-atom charges (before chemical subscripts so Ca2+ / HCO3- stay exact)
  s = s.replace(/\bHCO3-/g, 'HCO<sub>3</sub><sup>−</sup>');
  s = s.replace(/\bNH4\+/g, 'NH<sub>4</sub><sup>+</sup>');
  s = s.replace(/\b(Ca|Mg|Fe|Zn|Cu|Mn)(2|3)\+/g, '$1<sup>$2+</sup>');
  s = s.replace(/\b(Na|K|H|Li)\+/g, '$1<sup>+</sup>');
  s = s.replace(/\b(Cl|OH)-(?=-|\s|[,.;:)]|$)/g, '$1<sup>−</sup>');

  // 5. Common chemical formulas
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

  // 6. Receptors, mediators & vitamins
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
  s = s.replace(/\b(V)([12])(?=\s*[-–]|\s+Rezeptor)/g, '$1<sub>$2</sub>');
  s = s.replace(/\b(Vitamin\s+B)(1|2|6|12)\b/gi, '$1<sub>$2</sub>');
  s = s.replace(/\b(Vit\.\s*B)(1|2|6|12)\b/gi, '$1<sub>$2</sub>');

  // 7. Units with exponents (e.g. m^2, mm^2)
  s = s.replace(/\b(m|cm|mm)\^([23])\b/g, '$1<sup>$2</sup>');

  return s;
}

// SVG helpers for baseline-safe subscripts & superscripts
const sSub = (t) => `<tspan class="svg-sub" dy="3">${t}</tspan><tspan dy="-3">&#8203;</tspan>`;
const sSup = (t) => `<tspan class="svg-sup" dy="-4">${t}</tspan><tspan dy="4">&#8203;</tspan>`;

const frac = (num, den) =>
  `<span class="pk-frac"><span class="pk-num">${num}</span><span class="pk-den">${den}</span></span>`;

export const DIAGRAMS = {
  'dosis-wirkung': {
    title: 'Dosis-Wirkungs-Kurve (Potenz vs. Efficacy)',
    caption:
      'Potenz = Lage auf der log-Dosis-Achse (kleine EC50 = hohe Potenz). Efficacy = Maximalwirkung (Emax). Kompetitiver Antagonist verschiebt nach rechts (Emax bleibt); partieller Agonist & nicht-kompetitiver Antagonist senken Emax.',
    defaultOpen: true,
    svg: `
<svg viewBox="0 0 640 270" class="ph-svg" role="img" aria-label="Dosis-Wirkungs-Kurve mit Vollagonist, kompetitivem Antagonist, partiellem Agonist und nicht-kompetitivem Antagonist">
  <!-- Grid & Axes -->
  <line x1="68" y1="30" x2="68" y2="215" class="svg-axis"/>
  <line x1="68" y1="215" x2="430" y2="215" class="svg-axis"/>
  <!-- 100% and 50% guides -->
  <line x1="68" y1="45" x2="425" y2="45" class="svg-grid"/>
  <line x1="68" y1="130" x2="425" y2="130" class="svg-grid-strong"/>
  <text x="58" y="49" text-anchor="end" class="svg-lbl">100%</text>
  <text x="58" y="134" text-anchor="end" class="svg-lbl svg-lbl-bold">50%</text>
  <text x="58" y="219" text-anchor="end" class="svg-lbl">0%</text>
  <text x="20" y="128" text-anchor="middle" transform="rotate(-90 20 128)" class="svg-axis-title">Effekt (% E${sSub('max')})</text>
  <text x="248" y="252" text-anchor="middle" class="svg-axis-title">log [Konzentration / Dosis] →</text>

  <!-- Full agonist (primary blue) -->
  <path d="M 80 212 C 125 212, 148 190, 175 130 C 202 70, 225 47, 275 45 L 420 45" class="svg-curve-primary"/>
  <!-- EC50 drop line for full agonist -->
  <line x1="175" y1="130" x2="175" y2="215" class="svg-drop-primary"/>
  <circle cx="175" cy="130" r="4.5" class="svg-dot-primary"/>
  <text x="175" y="232" text-anchor="middle" class="svg-lbl-primary">EC${sSub('50')}</text>

  <!-- Competitive antagonist (dashed blue, right-shifted, same Emax) -->
  <path d="M 165 212 C 215 212, 238 190, 265 130 C 292 70, 315 47, 365 45 L 420 45" class="svg-curve-primary svg-dashed"/>
  <line x1="265" y1="130" x2="265" y2="215" class="svg-drop-muted"/>
  <circle cx="265" cy="130" r="4" class="svg-dot-primary"/>
  <text x="265" y="232" text-anchor="middle" class="svg-lbl">EC${sSub('50')} ↑</text>
  <!-- Right shift arrow -->
  <line x1="186" y1="112" x2="252" y2="112" class="svg-arrow-muted"/>
  <polygon points="256,112 248,108 248,116" class="svg-fill-muted"/>
  <text x="220" y="105" text-anchor="middle" class="svg-mini">Rechtsversch.</text>

  <!-- Partial agonist (warning amber, lower Emax ~58%) -->
  <path d="M 85 212 C 132 212, 158 196, 188 158 C 214 126, 240 114, 290 112 L 420 112" class="svg-curve-warn"/>
  <text x="418" y="106" text-anchor="end" class="svg-lbl-warn">E${sSub('max')} &lt; 100%</text>

  <!-- Non-competitive antagonist (danger red dashed, lower Emax ~42%) -->
  <path d="M 95 212 C 140 212, 165 202, 195 178 C 222 156, 248 148, 295 146 L 420 146" class="svg-curve-danger svg-dashed"/>

  <!-- Legend box -->
  <rect x="444" y="34" width="184" height="178" rx="8" class="svg-box"/>
  <text x="456" y="55" class="svg-lbl-bold">Kurven-Legende</text>

  <line x1="456" y1="76" x2="482" y2="76" class="svg-curve-primary"/>
  <text x="490" y="80" class="svg-lbl">Vollagonist</text>

  <line x1="456" y1="104" x2="482" y2="104" class="svg-curve-primary svg-dashed"/>
  <text x="490" y="102" class="svg-lbl">+ kompetitiver</text>
  <text x="490" y="115" class="svg-mini">Antagonist (E${sSub('max')} =)</text>

  <line x1="456" y1="142" x2="482" y2="142" class="svg-curve-warn"/>
  <text x="490" y="140" class="svg-lbl">Partieller Agonist</text>
  <text x="490" y="153" class="svg-mini">(intrins. Aktivität &lt; 1)</text>

  <line x1="456" y1="180" x2="482" y2="180" class="svg-curve-danger svg-dashed"/>
  <text x="490" y="178" class="svg-lbl">+ nicht-kompet.</text>
  <text x="490" y="191" class="svg-mini">Antagonist (E${sSub('max')} ↓)</text>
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
  <text x="595" y="38" text-anchor="end" class="svg-lbl-success">C${sSub('ss')} = 100 % (Infusionsrate / CL)</text>

  <!-- Horizontal guide lines -->
  <line x1="72" y1="130" x2="172" y2="130" class="svg-grid"/>
  <line x1="72" y1="87.5" x2="272" y2="87.5" class="svg-grid"/>
  <line x1="72" y1="66.25" x2="372" y2="66.25" class="svg-grid"/>

  <!-- Y labels -->
  <text x="62" y="49" text-anchor="end" class="svg-lbl">100%</text>
  <text x="62" y="91" text-anchor="end" class="svg-lbl">75%</text>
  <text x="62" y="134" text-anchor="end" class="svg-lbl">50%</text>
  <text x="62" y="219" text-anchor="end" class="svg-lbl">0%</text>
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
  <text x="342" y="180" class="svg-mini">Spiegel nach 2 HWZ gemessen → C${sSub('ss')} = C / 0,75</text>
  <text x="342" y="193" class="svg-mini">Abflutung rückwärts: nach n HWZ bleibt (½)${sSup('n')} übrig</text>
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
  <text x="46" y="74" text-anchor="end" class="svg-mini">100%</text>
  <text x="46" y="141" text-anchor="end" class="svg-mini">50%</text>
  <text x="46" y="175" text-anchor="end" class="svg-mini">25%</text>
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
  <text x="172" y="241" text-anchor="middle" class="svg-mini">t${sSub('1/2')} = 0,693 · V${sSub('d')} / CL</text>

  <!-- Panel 2: Zero-order kinetics -->
  <rect x="328" y="10" width="302" height="240" rx="10" class="svg-box"/>
  <text x="479" y="32" text-anchor="middle" class="svg-lbl-bold">Kinetik 0. Ordnung (Sättigung)</text>
  <text x="479" y="47" text-anchor="middle" class="svg-mini">konstante Menge / Zeit (z. B. Ethanol, Phenytoin)</text>

  <line x1="372" y1="62" x2="372" y2="208" class="svg-axis"/>
  <line x1="372" y1="208" x2="610" y2="208" class="svg-axis"/>
  <text x="364" y="74" text-anchor="end" class="svg-mini">C${sSub('0')}</text>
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
  <text x="545" y="142" text-anchor="middle" class="svg-lbl-warn">−k mg/l</text>

  <text x="372" y="223" text-anchor="middle" class="svg-mini">0 h</text>
  <text x="444" y="223" text-anchor="middle" class="svg-mini">1 h</text>
  <text x="516" y="223" text-anchor="middle" class="svg-mini">2 h</text>
  <text x="588" y="223" text-anchor="middle" class="svg-mini">Zeit</text>
  <text x="490" y="241" text-anchor="middle" class="svg-mini">C(t) = C${sSub('0')} − k · t (keine konstante HWZ)</text>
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
  <text x="161" y="32" text-anchor="middle" class="svg-lbl-bold">Bioverfügbarkeit F</text>
  <text x="161" y="47" text-anchor="middle" class="svg-mini">F = AUC${sSub('oral')} / AUC${sSub('i.v.')}</text>

  <line x1="50" y1="62" x2="50" y2="206" class="svg-axis"/>
  <line x1="50" y1="206" x2="294" y2="206" class="svg-axis"/>
  <text x="38" y="72" text-anchor="end" class="svg-mini">C</text>
  <text x="288" y="222" text-anchor="end" class="svg-mini">Zeit</text>

  <!-- i.v. curve + light area -->
  <path d="M 50 70 C 90 120, 150 165, 286 196 L 286 206 L 50 206 Z" class="svg-area-primary"/>
  <path d="M 50 70 C 90 120, 150 165, 286 196" class="svg-curve-primary"/>
  <text x="92" y="84" class="svg-lbl-primary">i.v. (F = 100%)</text>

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
    caption: 'Die 6 wichtigsten Klausurformeln auf einen Blick – achte bei Einheiten immer auf ml/min ↔ l/h!',
    defaultOpen: true,
    svg: `
<div class="pk-grid" role="region" aria-label="Formelkarte Pharmakokinetik">
  <div class="pk-card">
    <div class="pk-title pk-primary">Initialdosis (Loading Dose)</div>
    <div class="pk-eq">D<sub>L</sub> = C<sub>ziel</sub> · V<sub>d</sub></div>
    <div class="pk-note">bei oraler Gabe: ÷ F<br>V<sub>d</sub> ≈ 3 L (Plasma) · 42 L (Gesamtwasser)</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-primary">Erhaltungsdosis (Intervall τ)</div>
    <div class="pk-eq">D<sub>E</sub> = ${frac('CL · C<sub>ss</sub> · τ', 'F')}</div>
    <div class="pk-note">bei i.v.-Gabe: F = 1<br>Infusionsrate = CL · C<sub>ss</sub></div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-primary">Halbwertszeit (1. Ordnung)</div>
    <div class="pk-eq">t<sub>1/2</sub> = ${frac('0,693 · V<sub>d</sub>', 'CL')}</div>
    <div class="pk-note">Merke: ln(2) ≈ 0,693 ≈ 0,7<br>Nach n HWZ noch (½)<sup>n</sup> im Plasma</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-success">Steady-State-Spiegel</div>
    <div class="pk-eq">C<sub>ss</sub> = ${frac('Infusionsrate', 'CL')}</div>
    <div class="pk-note">nach 1 / 2 / 3 HWZ: 50 / 75 / 87,5 %<br>nach 4–5 HWZ ≈ Steady State</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-success">Bioverfügbarkeit F</div>
    <div class="pk-eq">F = ${frac('AUC<sub>oral</sub>', 'AUC<sub>i.v.</sub>')}</div>
    <div class="pk-note">gleiche Dosis vorausgesetzt<br>i.v. statt p.o. (F = 50 %): Dosis × 0,5</div>
  </div>

  <div class="pk-card">
    <div class="pk-title pk-warn">Niere &amp; Gewicht</div>
    <div class="pk-eq">CL ↓ 50 % → Dosis × 0,5</div>
    <div class="pk-note">bei rein renal eliminierten Stoffen<br>Kind: CL / V<sub>d</sub> × (KG / 70 kg)</div>
  </div>
</div>`,
  },

  'raas-schema': {
    title: 'RAAS-Kaskade & pharmakologische Angriffspunkte (Dellas Kap. 3)',
    caption:
      'ACE baut neben der Bildung von Angiotensin II auch Bradykinin ab → ACE-Hemmer erhöhen Bradykinin (trockener Reizhusten & Angioödem), Sartane (AT1-Blocker) dagegen kaum.',
    defaultOpen: false,
    svg: `
<svg viewBox="0 0 640 262" class="ph-svg" role="img" aria-label="RAAS-Kaskade mit Angriffspunkten von Betablockern, Aliskiren, ACE-Hemmern, Sartanen und Aldosteron-Antagonisten">
  <!-- Main cascade boxes -->
  <rect x="18" y="34" width="128" height="44" rx="8" class="svg-box"/>
  <text x="82" y="54" text-anchor="middle" class="svg-lbl-bold">Angiotensinogen</text>
  <text x="82" y="69" text-anchor="middle" class="svg-mini">(Leber)</text>

  <line x1="146" y1="56" x2="210" y2="56" class="svg-axis"/>
  <polygon points="214,56 206,51 206,61" class="svg-fill-text"/>
  <text x="180" y="47" text-anchor="middle" class="svg-lbl-primary">Renin</text>

  <rect x="216" y="34" width="114" height="44" rx="8" class="svg-box"/>
  <text x="273" y="61" text-anchor="middle" class="svg-lbl-bold">Angiotensin I</text>

  <line x1="330" y1="56" x2="394" y2="56" class="svg-axis"/>
  <polygon points="398,56 390,51 390,61" class="svg-fill-text"/>
  <text x="364" y="47" text-anchor="middle" class="svg-lbl-primary">ACE</text>

  <rect x="400" y="34" width="118" height="44" rx="8" class="svg-box-primary"/>
  <text x="459" y="61" text-anchor="middle" class="svg-lbl-primary">Angiotensin II</text>

  <!-- Arrow down from Ang II to AT1 -->
  <line x1="459" y1="78" x2="459" y2="122" class="svg-axis"/>
  <polygon points="459,126 454,118 464,118" class="svg-fill-text"/>

  <rect x="380" y="128" width="158" height="44" rx="8" class="svg-box"/>
  <text x="459" y="148" text-anchor="middle" class="svg-lbl-bold">AT${sSub('1')}-Rezeptor</text>
  <text x="459" y="163" text-anchor="middle" class="svg-mini">Vasokonstriktion · RR ↑</text>

  <!-- Arrow down to Aldosterone -->
  <line x1="459" y1="172" x2="459" y2="204" class="svg-axis"/>
  <polygon points="459,208 454,200 464,200" class="svg-fill-text"/>

  <rect x="366" y="210" width="186" height="40" rx="8" class="svg-box"/>
  <text x="459" y="228" text-anchor="middle" class="svg-lbl-bold">Aldosteron (NNR)</text>
  <text x="459" y="242" text-anchor="middle" class="svg-mini">Na${sSup('+')} / H${sSub('2')}O-Retention ↑ · K${sSup('+')}-Verlust ↑</text>

  <!-- Drug blockers (red callouts) -->
  <!-- Beta1-Blocker & Aliskiren -->
  <rect x="112" y="102" width="136" height="44" rx="7" class="svg-box-danger"/>
  <text x="180" y="121" text-anchor="middle" class="svg-lbl-danger">⊖ β${sSub('1')}-Blocker / Aliskiren</text>
  <text x="180" y="136" text-anchor="middle" class="svg-mini">Renin-Freisetzung / -Aktivität ↓</text>
  <line x1="180" y1="102" x2="180" y2="64" class="svg-curve-danger svg-dashed-thin"/>

  <!-- ACE-Hemmer + Bradykinin -->
  <rect x="260" y="102" width="108" height="44" rx="7" class="svg-box-danger"/>
  <text x="314" y="121" text-anchor="middle" class="svg-lbl-danger">⊖ ACE-Hemmer</text>
  <text x="314" y="136" text-anchor="middle" class="svg-mini">-pril (Ramipril …)</text>
  <line x1="336" y1="102" x2="360" y2="64" class="svg-curve-danger svg-dashed-thin"/>

  <rect x="18" y="168" width="230" height="44" rx="7" class="svg-box-warn"/>
  <text x="133" y="187" text-anchor="middle" class="svg-lbl-warn">Bradykinin ↑ unter ACE-Hemmern</text>
  <text x="133" y="202" text-anchor="middle" class="svg-mini">→ Reizhusten &amp; Angioödem (bei Sartanen selten)</text>

  <!-- Sartane -->
  <rect x="546" y="128" width="84" height="44" rx="7" class="svg-box-danger"/>
  <text x="588" y="147" text-anchor="middle" class="svg-lbl-danger">⊖ Sartane</text>
  <text x="588" y="162" text-anchor="middle" class="svg-mini">AT${sSub('1')}-Blocker</text>

  <!-- MRA -->
  <rect x="18" y="218" width="286" height="32" rx="7" class="svg-box-danger"/>
  <text x="161" y="238" text-anchor="middle" class="svg-lbl-danger">⊖ Spironolacton / Eplerenon (MRA → K${sSup('+')} ↑)</text>
  <line x1="304" y1="234" x2="364" y2="234" class="svg-curve-danger svg-dashed-thin"/>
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
  <text x="107" y="47" text-anchor="middle" class="svg-mini">Labor: aPTT (UFH)</text>

  <rect x="234" y="16" width="172" height="38" rx="8" class="svg-box"/>
  <text x="320" y="34" text-anchor="middle" class="svg-lbl-bold">Extrinsisch (TF + VIIa)</text>
  <text x="320" y="47" text-anchor="middle" class="svg-mini">Labor: Quick / INR (Cumarine)</text>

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
  <text x="528" y="50" text-anchor="middle" class="svg-mini">Phenprocoumon, Warfarin → II, VII, IX, X ↓</text>

  <rect x="330" y="84" width="296" height="46" rx="7" class="svg-box-danger"/>
  <text x="478" y="103" text-anchor="middle" class="svg-lbl-danger">⊖ Xa-Hemmer: direkt (-xaban) &amp; indirekt (AT III)</text>
  <text x="478" y="119" text-anchor="middle" class="svg-mini">Rivaroxaban, Apixaban, Edoxaban · NMH · Fondaparinux · UFH</text>
  <line x1="280" y1="108" x2="330" y2="108" class="svg-curve-danger svg-dashed-thin"/>

  <rect x="330" y="154" width="296" height="46" rx="7" class="svg-box-danger"/>
  <text x="478" y="173" text-anchor="middle" class="svg-lbl-danger">⊖ Thrombin-Hemmer (IIa)</text>
  <text x="478" y="189" text-anchor="middle" class="svg-mini">Dabigatran, Argatroban, Hirudin · UFH (+ AT III)</text>
  <line x1="280" y1="178" x2="330" y2="178" class="svg-curve-danger svg-dashed-thin"/>

  <rect x="352" y="222" width="274" height="38" rx="7" class="svg-box-success"/>
  <text x="489" y="239" text-anchor="middle" class="svg-lbl-success">Fibrinolyse: Alteplase (rt-PA) → Plasmin</text>
  <text x="489" y="253" text-anchor="middle" class="svg-mini">Antifibrinolytikum: Tranexamsäure ⊖</text>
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
  <text x="24" y="139" class="svg-mini">Acetazolamid · HCO${sSub('3')}${sSup('−')} ↓</text>
  <text x="24" y="152" class="svg-mini">met. Azidose · Glaukom</text>
  <line x1="142" y1="76" x2="112" y2="106" class="svg-drop-muted"/>

  <!-- 2. Thick ascending limb: Schleifendiuretika -->
  <circle cx="270" cy="148" r="6" class="svg-dot-danger"/>
  <rect x="292" y="122" width="138" height="68" rx="7" class="svg-box-danger"/>
  <text x="301" y="140" class="svg-lbl-danger">2. Schleifendiuretika</text>
  <text x="301" y="155" class="svg-mini">Furosemid, Torasemid</text>
  <text x="301" y="168" class="svg-mini">⊖ NKCC2 · stärkste Diurese</text>
  <text x="301" y="182" class="svg-mini">K${sSup('+')} ↓ · Ca${sSup('2+')} ↓ · Ototoxizität</text>
  <line x1="276" y1="148" x2="292" y2="148" class="svg-drop-muted"/>

  <!-- 3. Distal tubule: Thiazide -->
  <circle cx="358" cy="70" r="6" class="svg-dot-primary"/>
  <rect x="300" y="6" width="162" height="44" rx="7" class="svg-box-primary"/>
  <text x="309" y="23" class="svg-lbl-primary">3. Thiazide (HCT, Chlortalidon)</text>
  <text x="309" y="38" class="svg-mini">⊖ NCC · K${sSup('+')} ↓ · Ca${sSup('2+')} ↑ · Harnsäure ↑</text>

  <!-- 4. Collecting duct: K+ sparing & Vaptans -->
  <circle cx="448" cy="130" r="6" class="svg-dot-success"/>
  <rect x="470" y="88" width="160" height="72" rx="7" class="svg-box-success"/>
  <text x="479" y="106" class="svg-lbl-success">4. K${sSup('+')}-Sparer (K${sSup('+')} ↑!)</text>
  <text x="479" y="121" class="svg-mini">Amilorid, Triamteren (⊖ ENaC)</text>
  <text x="479" y="135" class="svg-mini">Spironolacton, Eplerenon</text>
  <text x="479" y="149" class="svg-mini">(Aldosteron-Antagonisten)</text>
  <line x1="454" y1="130" x2="470" y2="130" class="svg-drop-muted"/>

  <circle cx="448" cy="198" r="5" class="svg-dot-primary"/>
  <rect x="470" y="176" width="160" height="46" rx="7" class="svg-box"/>
  <text x="479" y="194" class="svg-lbl-bold">5. Vaptane (Tolvaptan)</text>
  <text x="479" y="210" class="svg-mini">⊖ V${sSub('2')}-Rezeptor (AQP2) · SIADH</text>
  <line x1="453" y1="198" x2="470" y2="198" class="svg-drop-muted"/>
</svg>`,
  },
};

export function getDiagram(id) {
  return DIAGRAMS[id] || null;
}
