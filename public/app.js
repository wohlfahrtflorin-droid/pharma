import { getDiagram, DIAGRAM_CATEGORIES, getAllDiagramEntries, formatPharmaHtml, applyGermanTypography, formatExplanationHtml, getDrugInfo, annotateGlossaryInElement, escapeHtml } from '/diagrams.js?v=167';

const APP_VERSION = 'v133';

const STORAGE_KEY = 'pharma_halle_5sem_state_v1';
const SCROLL_SESSION_KEY = 'pharma_halle_scroll_v1';
const FRESH_ROUND_SESSION_KEY = 'pharma_halle_fresh_round_v1';
const MAX_STUDY_SESSIONS = 60;
const MS_PER_DAY = 86400000;

const GRADE_CONFIGS = {
  '1': { label: 'Note 1 (Sehr gut)', minPct: 90, retention: 0.93, bufferDays: 2 },
  '2': { label: 'Note 2 (Gut)', minPct: 80, retention: 0.88, bufferDays: 2 },
  '3': { label: 'Note 3 (Befriedigend)', minPct: 70, retention: 0.82, bufferDays: 1 },
  '4': { label: 'Note 4 (Bestanden)', minPct: 60, retention: 0.75, bufferDays: 1 },
};

const DEFAULT_EXAM_DATES = {
  allg: {
    date: '2027-01-19',
    meta: 'Zwischenklausur Pharmakologie · Di, 19.01.2027, 17:00–18:00 Uhr (HS-UKK 01–04)',
  },
  modul_niere: {
    date: '2027-02-16',
    meta: 'Modul Niere · Di, 16.02.2027, 15:00–16:30 Uhr (HS-UKK 01–03)',
  },
  modul_lunge: {
    date: '2027-02-18',
    meta: 'Modul Lunge · Do, 18.02.2027, 11:00–12:00 Uhr (HS-UKK 01–03)',
  },
};

function parseScopeKey(scopeKey) {
  if (!scopeKey || scopeKey === 'all') return [];
  return String(scopeKey)
    .split(/[+,]/)
    .map((s) => s.trim())
    .filter((id) => EXAM_SCOPE_MAP.has(id));
}

function getDefaultExamForScope(scopeKey) {
  if (!scopeKey || scopeKey === 'all') return null;
  if (DEFAULT_EXAM_DATES[scopeKey]) return DEFAULT_EXAM_DATES[scopeKey];
  const parts = parseScopeKey(scopeKey);
  let earliest = null;
  for (const part of parts) {
    const def = DEFAULT_EXAM_DATES[part];
    if (def && (!earliest || def.date < earliest.date)) {
      earliest = def;
    }
  }
  return earliest;
}
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const DEFAULT_SIDEBAR_ORDER = ['secFilters', 'secDrugs', 'secHeatmap'];
const SIDEBAR_MIN_BODY_HEIGHT = {
  secFilters: 96,
  secDrugs: 120,
  secHeatmap: 88,
};
const SIDEBAR_MAX_BODY_HEIGHT = 1200;

const EXAM_SCOPE_GROUPS = [
  { key: 'core', label: '5. Semester (Hauptklausur)' },
  { key: 'module', label: 'Modulklausuren (Spezielle Pharma)' },
  { key: 'extra', label: 'Weitere / Spätere Semester' },
];

const EXAM_SCOPES = [
  {
    id: 'allg',
    label: 'Allg. Pharma (5. Sem.)',
    pill: 'Allg. Pharma (5. Sem.)',
    group: 'core',
    desc: 'Klausur nach dem 5. Semester · Dellas Kap. 1–7, 9.2, 11, 12.2, 14, 23 (Teil I Allgemeine Pharma)',
  },
  {
    id: 'modul_herz',
    label: 'Modul Herz',
    pill: 'Herz',
    group: 'module',
    desc: 'Modulklausur Herz · Dellas Kap. 26–30 (Hypertonie, Herzinsuffizienz, KHK, Antithrombotika, Arrhythmien)',
  },
  {
    id: 'modul_lunge',
    label: 'Modul Lunge',
    pill: 'Lunge',
    group: 'module',
    desc: 'Modulklausur Lunge · Dellas Kap. 33 (Therapie von Atemwegserkrankungen)',
  },
  {
    id: 'modul_niere',
    label: 'Modul Niere',
    pill: 'Niere',
    group: 'module',
    desc: 'Modulklausur Niere · Dellas Kap. 35, 37 (Schilddrüsen- & Diabetes-Therapie)',
  },
  {
    id: 'modul_gastro',
    label: 'Modul Gastro',
    pill: 'Gastro',
    group: 'module',
    desc: 'Modulklausur Gastro · Dellas Kap. 13, 15, 34 (Lipide/Gicht, Magen-Darm & Emesis)',
  },
  {
    id: 'modul_msk',
    label: 'Modul MSK',
    pill: 'MSK',
    group: 'module',
    desc: 'Modulklausur MSK · Dellas Kap. 6, 12, 16, 17, 29, 36, 38 (Gerinnung, Schilddrüse, Schmerz, Anästhesie, Lipide & Gicht)',
  },
  {
    id: 'modul_system',
    label: 'Modul System',
    pill: 'System',
    group: 'module',
    desc: 'Modulklausur System · Dellas Kap. 9, 16, 23, 24, 25, 39, 40 (Steroidhormone, Schmerz, Antiinfektiva, Onko, Immun/Rheuma)',
  },
  {
    id: 'zns_tox',
    label: 'ZNS, Psyche & Weitere (später)',
    pill: 'ZNS & Weitere',
    group: 'extra',
    desc: 'Übrige Kapitel · Dellas Kap. 8, 10, 18–22, 31–32, 41–46 (ZNS, Psyche, Gewebshormone, Anämien & Vergiftungen)',
  },
];
const EXAM_SCOPE_MAP = new Map(EXAM_SCOPES.map((s) => [s.id, s]));

const STATUS_OPTIONS = [
  { value: 'UNANSWERED', label: 'Offene Fragen' },
  { value: 'WRONG', label: 'Falsch beantwortet' },
  { value: 'CORRECT', label: 'Richtig beantwortet' },
  { value: 'MARKED', label: 'Markiert (★)' },
  { value: 'UNCERTAIN', label: 'Unsichere (*)' },
];
const STATUS_LABEL_MAP = new Map(STATUS_OPTIONS.map((o) => [o.value, o.label]));
const VALID_VIEWS = new Set(['learn', 'study', 'quiz', 'stats']);

let ALL_QUESTIONS = [];
let CATALOG_DRUGS = [];
let QUESTION_BY_ID = new Map();

let state = {
  answers: {},          // id -> original option index
  marked: {},           // id -> true
  struck: {},           // id -> [originalIdx...]
  stmtMarks: {},        // id -> { stmtIdx: 1 (true) | 2 (false) }
  calcNotes: {},        // id -> string (scratchpad notes for calculation questions)
  highlights: {},       // id -> [[start, end], ...] yellow textmarker ranges in question text
  drugs: [],            // unique sorted list of seen drugs
  mode: 'learn',        // 'learn' | 'exam'
  theme: 'light',
  shuffleOptions: false,
  autoNext: false,
  showDrugTags: false,
  showDiagrams: false,
  showStudyTab: false,
  studySidebarOpen: true,
  diagramOpen: {},      // diagramId -> boolean (persisted open/collapsed state per solution diagram)
  diagramsDefaultOpen: null, // null | boolean (fallback preference for newly encountered diagrams)
  drugSort: 'freq_desc',
  filtersOpen: true,
  drugsOpen: false,
  heatmapOpen: false,
  formulaHintOpen: false,
  calcNotesOpen: false,
  sidebarHeights: {},   // cardId -> custom body height in px
  examScopes: ['allg'], // array of EXAM_SCOPES ids; empty [] = Alle Fragen (Gesamtkatalog)
  activeView: null,     // 'quiz' | 'stats' | 'exam'
  optionSeed: null,     // persisted seed for stable shuffled A–E order across reloads
  examSetup: null,      // persisted Klausur setup options
  lastSession: null,    // legacy fallback
  lastSessionByScope: {}, // { [scopeKey]: { chapters, subtopics, statuses, drug, search, listShuffleSeed, questionId, questionIndex } }
  activeExam: null,     // persisted active/finished exam session for reload resume
  activeSrs: null,      // persisted active Anki/SRS session for reload resume
  examHistory: [],      // [{ date, total, correct, pct, passed, elapsedSec, scopeLabel }]
  sessions: [],         // [{ id, title, scopeKey, scopeLabel, questionIds, answers, struck, stmtMarks, currentIdx, createdAt, updatedAt, finishedAt, filters }]
  activeSessionId: null,
  sessionsMigrated: false,
  srs: {},              // { [qid]: { stability, difficulty, reps, lapses, interval, due, lastReview, state } }
  srsPlanByScope: {},   // { [scopeKey]: { examDate, targetGrade, newLimit } }
  srsDailyLog: {},      // { 'YYYY-MM-DD': { reviewed, newLearned, correct } }
  srsTodayByScope: {},  // { [scopeKey]: { date: 'YYYY-MM-DD', questionIds: number[], results: { [qid]: 'ok'|'err' } } }
  srsSeeded: false,
  myExams: [],          // [{ scopeId, examDate, bufferDays, targetGrade }] — global chronological exam list
  paceSamples: [],      // recent question durations in seconds (pause-filtered, rolling window)
};

const DEFAULT_SEC_PER_QUESTION = 35;
const PACE_MIN_SEC = 2;
const PACE_MAX_SEC = 180;
const PACE_MAX_SAMPLES = 80;
const PACE_MIN_SAMPLES = 5;
const ERROR_RATE_PRIOR_WEIGHT = 12;
const DEFAULT_ERROR_RATE = 0.25;
const ERROR_RATE_MIN = 0.04;
const ERROR_RATE_MAX = 0.55;

let activePaceKey = null;
let activePaceStartedAt = 0;
let activePaceAnswered = false;

function normalizePaceSamples(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((v) => Math.round(Number(v)))
    .filter((v) => Number.isFinite(v) && v >= PACE_MIN_SEC && v <= PACE_MAX_SEC)
    .slice(-PACE_MAX_SAMPLES);
}

function getAvgSecPerQuestion() {
  const samples = Array.isArray(state.paceSamples) ? state.paceSamples : [];
  if (samples.length < PACE_MIN_SAMPLES) return DEFAULT_SEC_PER_QUESTION;
  const sorted = [...samples].sort((a, b) => a - b);
  // 10% trimmed mean so occasional long reading pauses don't skew typical pace
  const trim = sorted.length >= 10 ? Math.floor(sorted.length * 0.1) : 0;
  const core = trim > 0 ? sorted.slice(trim, sorted.length - trim) : sorted;
  const sum = core.reduce((acc, v) => acc + v, 0);
  return Math.max(5, Math.min(PACE_MAX_SEC, Math.round(sum / core.length)));
}

function getPaceSecondsByType() {
  const baseSec = getAvgSecPerQuestion();
  return {
    newCards: baseSec,
    young: Math.max(10, Math.round(baseSec * 0.65)),
    mature: Math.max(8, Math.round(baseSec * 0.5)),
    relearn: Math.max(8, Math.round(baseSec * 0.55)),
  };
}

function hasMeasuredPace() {
  return Array.isArray(state.paceSamples) && state.paceSamples.length >= PACE_MIN_SAMPLES;
}

function getPersonalErrorRate(prior = DEFAULT_ERROR_RATE) {
  const safePrior = Math.max(ERROR_RATE_MIN, Math.min(ERROR_RATE_MAX, Number(prior) || DEFAULT_ERROR_RATE));
  let reviewed = 0;
  let wrong = 0;

  const log = state.srsDailyLog && typeof state.srsDailyLog === 'object' ? state.srsDailyLog : null;
  if (log) {
    const days = Object.keys(log).sort().reverse();
    for (let i = 0; i < days.length && i < 30; i++) {
      const entry = log[days[i]];
      if (!entry || typeof entry !== 'object') continue;
      const rev = Math.max(0, Number(entry.reviewed) || 0);
      const cor = Math.max(0, Math.min(rev, Number(entry.correct) || 0));
      reviewed += rev;
      wrong += rev - cor;
      if (reviewed >= 200 && i >= 2) break;
    }
  }

  if (reviewed === 0 && state.answers && typeof state.answers === 'object') {
    for (const [idStr, ans] of Object.entries(state.answers)) {
      const q = QUESTION_BY_ID.get(Number(idStr));
      if (!q || ans === undefined) continue;
      reviewed += 1;
      if (ans !== q.correct) wrong += 1;
    }
  }

  const smoothed = (wrong + ERROR_RATE_PRIOR_WEIGHT * safePrior) / (reviewed + ERROR_RATE_PRIOR_WEIGHT);
  return Math.max(ERROR_RATE_MIN, Math.min(ERROR_RATE_MAX, smoothed));
}

function getExpectedAttemptsPerCard() {
  return 1 / (1 - getPersonalErrorRate());
}

function formatDurationSec(sec) {
  const s = Math.max(0, Number(sec) || 0);
  if (s <= 0) return '0min';
  if (s < 45) return '< 1min';
  const totalMin = Math.round(s / 60);
  if (totalMin < 60) return `${totalMin}min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

function formatEstTimeShort(questionCount, opts = null) {
  const n = Math.max(0, Number(questionCount) || 0);
  if (n <= 0) return '0min';
  const secByType = getPaceSecondsByType();
  let totalSec;
  if (opts && (typeof opts.newCount === 'number' || typeof opts.reviewCount === 'number')) {
    const newCnt = Math.max(0, Number(opts.newCount) || 0);
    const revCnt = Math.max(0, Number(opts.reviewCount) || 0);
    const newErr = opts.includeRetries ? getPersonalErrorRate(DEFAULT_ERROR_RATE) : 0;
    const targetR = Math.min(0.98, Math.max(0.5, Number(opts.targetRetention) || 0.88));
    const revLapse = opts.includeRetries ? Math.max(0.04, Math.min(0.35, 1 - targetR)) : 0;
    totalSec =
      newCnt * (secByType.newCards + newErr * secByType.relearn) +
      revCnt * (secByType.young + revLapse * secByType.relearn);
  } else if (opts && opts.includeRetries) {
    const errRate = getPersonalErrorRate(DEFAULT_ERROR_RATE);
    totalSec = n * (secByType.newCards + errRate * secByType.relearn);
  } else {
    totalSec = n * secByType.newCards;
  }
  return formatDurationSec(totalSec);
}

function recordQuestionPace() {
  if (!activePaceKey || !activePaceAnswered || !activePaceStartedAt) return;
  const elapsedSec = (Date.now() - activePaceStartedAt) / 1000;
  activePaceStartedAt = 0;
  activePaceAnswered = false;
  if (!Number.isFinite(elapsedSec) || elapsedSec < PACE_MIN_SEC || elapsedSec > PACE_MAX_SEC) return;
  if (!Array.isArray(state.paceSamples)) state.paceSamples = [];
  state.paceSamples.push(Math.round(elapsedSec));
  if (state.paceSamples.length > PACE_MAX_SAMPLES) {
    state.paceSamples = state.paceSamples.slice(-PACE_MAX_SAMPLES);
  }
  saveState();
}

function normalizeActiveView(view, { showStudyTab = state.showStudyTab } = {}) {
  if (view === 'plan' || view === 'sessions' || view === 'exam') return 'learn';
  if (view === 'study' && !showStudyTab) return 'learn';
  return VALID_VIEWS.has(view) ? view : null;
}

function normalizeExamScopes(parsed) {
  if (Array.isArray(parsed.examScopes)) {
    return [...new Set(parsed.examScopes.filter((id) => EXAM_SCOPE_MAP.has(id)))];
  }
  if (typeof parsed.examScope === 'string') {
    if (parsed.examScope === 'all') return [];
    if (EXAM_SCOPE_MAP.has(parsed.examScope)) return [parsed.examScope];
  }
  return ['allg'];
}

function normalizeSidebarHeights(raw) {
  const out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const id of DEFAULT_SIDEBAR_ORDER) {
      const val = Number(raw[id]);
      const minH = SIDEBAR_MIN_BODY_HEIGHT[id] || 88;
      if (Number.isFinite(val) && val >= minH) {
        out[id] = Math.min(Math.round(val), SIDEBAR_MAX_BODY_HEIGHT);
      }
    }
  }
  return out;
}

function normalizeDiagramOpen(raw) {
  const out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'boolean') out[k] = v;
    }
  }
  return out;
}

function normalizeHighlightRanges(ranges, maxLen = Infinity) {
  if (!Array.isArray(ranges) || ranges.length === 0) return [];
  const valid = [];
  for (const r of ranges) {
    if (!Array.isArray(r) || r.length < 2) continue;
    const rawStart = Number(r[0]);
    const rawEnd = Number(r[1]);
    if (!Number.isFinite(rawStart) || !Number.isFinite(rawEnd)) continue;
    const s = Math.max(0, Math.min(Math.floor(rawStart), maxLen));
    const e = Math.max(0, Math.min(Math.floor(rawEnd), maxLen));
    if (s < e) valid.push([s, e]);
  }
  if (valid.length === 0) return [];
  valid.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [valid[0]];
  for (let i = 1; i < valid.length; i++) {
    const prev = merged[merged.length - 1];
    const cur = valid[i];
    if (cur[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], cur[1]);
    } else {
      merged.push(cur);
    }
  }
  return merged;
}

function normalizeHighlightsMap(raw) {
  const out = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      const cleaned = normalizeHighlightRanges(v);
      if (cleaned.length > 0) out[k] = cleaned;
    }
  }
  return out;
}

function normalizeSessions(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (const s of raw) {
    if (!s || typeof s !== 'object' || typeof s.id !== 'string' || !s.id || seen.has(s.id)) continue;
    const qIds = Array.isArray(s.questionIds)
      ? s.questionIds.map((id) => Number(id)).filter((id) => Number.isInteger(id))
      : [];
    if (qIds.length === 0) continue;
    seen.add(s.id);
    const nowIso = new Date().toISOString();
    out.push({
      id: s.id,
      title: typeof s.title === 'string' && s.title.trim() ? s.title.trim() : 'Kreuz-Sitzung',
      scopeKey: typeof s.scopeKey === 'string' ? s.scopeKey : 'allg',
      scopeLabel: typeof s.scopeLabel === 'string' ? s.scopeLabel : '',
      questionIds: qIds,
      answers: s.answers && typeof s.answers === 'object' && !Array.isArray(s.answers) ? s.answers : {},
      struck: s.struck && typeof s.struck === 'object' && !Array.isArray(s.struck) ? s.struck : {},
      stmtMarks: s.stmtMarks && typeof s.stmtMarks === 'object' && !Array.isArray(s.stmtMarks) ? s.stmtMarks : {},
      calcNotes: s.calcNotes && typeof s.calcNotes === 'object' && !Array.isArray(s.calcNotes) ? s.calcNotes : {},
      highlights: normalizeHighlightsMap(s.highlights),
      currentIdx:
        typeof s.currentIdx === 'number' && Number.isFinite(s.currentIdx)
          ? Math.max(0, Math.min(Math.floor(s.currentIdx), qIds.length - 1))
          : 0,
      createdAt: typeof s.createdAt === 'string' ? s.createdAt : nowIso,
      updatedAt: typeof s.updatedAt === 'string' ? s.updatedAt : nowIso,
      finishedAt: typeof s.finishedAt === 'string' ? s.finishedAt : null,
      filters: s.filters && typeof s.filters === 'object' ? s.filters : null,
    });
    if (out.length >= MAX_STUDY_SESSIONS) break;
  }
  return out;
}

function isDiagramCardOpen(did, diagramDef) {
  if (state.diagramOpen && typeof state.diagramOpen[did] === 'boolean') {
    return state.diagramOpen[did];
  }
  if (typeof state.diagramsDefaultOpen === 'boolean') {
    return state.diagramsDefaultOpen;
  }
  return Boolean(diagramDef?.defaultOpen);
}

const detailsLastOpen = new WeakMap();

function setDetailsOpen(el, open) {
  if (!el) return;
  const next = Boolean(open);
  detailsLastOpen.set(el, next);
  el.open = next;
}

function bindPersistentDetails(el, onUserToggle) {
  if (!el) return;
  if (!detailsLastOpen.has(el)) detailsLastOpen.set(el, el.open);
  el.addEventListener('toggle', () => {
    const prev = detailsLastOpen.get(el);
    if (el.open === prev) return;
    detailsLastOpen.set(el, el.open);
    onUserToggle(el.open);
  });
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = {
        ...state,
        ...parsed,
        answers: parsed.answers || {},
        marked: parsed.marked || {},
        struck: parsed.struck || {},
        stmtMarks: parsed.stmtMarks || {},
        calcNotes: parsed.calcNotes && typeof parsed.calcNotes === 'object' ? parsed.calcNotes : {},
        highlights: normalizeHighlightsMap(parsed.highlights),
        drugs: Array.isArray(parsed.drugs) ? parsed.drugs : [],
        examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
        lastSessionByScope:
          parsed.lastSessionByScope && typeof parsed.lastSessionByScope === 'object'
            ? parsed.lastSessionByScope
            : {},
        showDrugTags: Boolean(parsed.showDrugTags),
        showDiagrams: Boolean(parsed.showDiagrams),
        showStudyTab: Boolean(parsed.showStudyTab),
        studySidebarOpen: typeof parsed.studySidebarOpen === 'boolean' ? parsed.studySidebarOpen : true,
        activeView: normalizeActiveView(parsed.activeView, { showStudyTab: Boolean(parsed.showStudyTab) }),
        optionSeed:
          typeof parsed.optionSeed === 'number' && Number.isFinite(parsed.optionSeed)
            ? parsed.optionSeed
            : null,
        examSetup:
          parsed.examSetup && typeof parsed.examSetup === 'object'
            ? parsed.examSetup
            : null,
        activeExam:
          parsed.activeExam && typeof parsed.activeExam === 'object'
            ? parsed.activeExam
            : null,
        activeSrs:
          parsed.activeSrs && typeof parsed.activeSrs === 'object'
            ? parsed.activeSrs
            : null,
        examScopes: normalizeExamScopes(parsed),
        sidebarHeights: normalizeSidebarHeights(parsed.sidebarHeights),
        filtersOpen: typeof parsed.filtersOpen === 'boolean' ? parsed.filtersOpen : true,
        drugsOpen: Boolean(parsed.drugsOpen),
        heatmapOpen: Boolean(parsed.heatmapOpen),
        formulaHintOpen: Boolean(parsed.formulaHintOpen),
        calcNotesOpen: Boolean(parsed.calcNotesOpen),
        diagramOpen: normalizeDiagramOpen(parsed.diagramOpen),
        diagramsDefaultOpen:
          typeof parsed.diagramsDefaultOpen === 'boolean' ? parsed.diagramsDefaultOpen : null,
        sessions: normalizeSessions(parsed.sessions),
        activeSessionId: typeof parsed.activeSessionId === 'string' ? parsed.activeSessionId : null,
        sessionsMigrated: Boolean(parsed.sessionsMigrated),
        srs: parsed.srs && typeof parsed.srs === 'object' && !Array.isArray(parsed.srs) ? parsed.srs : {},
        srsPlanByScope:
          parsed.srsPlanByScope && typeof parsed.srsPlanByScope === 'object' && !Array.isArray(parsed.srsPlanByScope)
            ? parsed.srsPlanByScope
            : {},
        srsDailyLog:
          parsed.srsDailyLog && typeof parsed.srsDailyLog === 'object' && !Array.isArray(parsed.srsDailyLog)
            ? parsed.srsDailyLog
            : {},
        srsTodayByScope:
          parsed.srsTodayByScope && typeof parsed.srsTodayByScope === 'object' && !Array.isArray(parsed.srsTodayByScope)
            ? parsed.srsTodayByScope
            : {},
        srsSeeded: Boolean(parsed.srsSeeded),
        myExams: Array.isArray(parsed.myExams) ? parsed.myExams : [],
        paceSamples: normalizePaceSamples(parsed.paceSamples),
      };
      if (state.activeSessionId && !state.sessions.some((s) => s.id === state.activeSessionId)) {
        state.activeSessionId = null;
      }
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      state.theme = 'dark';
    }
  } catch (_) {}
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
  onLocalStateSaved();
}

function saveScrollPosition() {
  if (!activeView) return;
  try {
    sessionStorage.setItem(
      SCROLL_SESSION_KEY,
      JSON.stringify({ view: activeView, y: Math.max(0, Math.round(window.scrollY || 0)) })
    );
  } catch (_) {}
}

function consumeSavedScrollPosition(view) {
  try {
    const raw = sessionStorage.getItem(SCROLL_SESSION_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(SCROLL_SESSION_KEY);
    const parsed = JSON.parse(raw);
    if (parsed && parsed.view === view && typeof parsed.y === 'number' && parsed.y > 0) {
      return parsed.y;
    }
  } catch (_) {}
  return null;
}

function getPreferredInitialView() {
  const saved = normalizeActiveView(state.activeView);
  if (saved) return saved;
  if (state.activeExam && Array.isArray(state.activeExam.questionIds) && state.activeExam.questionIds.length > 0) {
    return 'quiz';
  }
  if (state.activeSrs && Array.isArray(state.activeSrs.queue) && state.activeSrs.queue.length > 0) {
    return 'quiz';
  }
  if (state.activeSessionId) return 'quiz';
  if (getSavedSessionForScope()) return 'quiz';
  return 'learn';
}

function highlightNavTab(view) {
  if (els.tabLearn) els.tabLearn.classList.toggle('active', view === 'learn');
  if (els.tabStudy) els.tabStudy.classList.toggle('active', view === 'study');
  els.tabQuiz.classList.toggle('active', view === 'quiz');
  els.tabStats.classList.toggle('active', view === 'stats');
}

// App runtime state
let activeView = null;
let filtered = [];
let currentIdx = 0;
let activeDrugFilter = null;
let selectedChapters = new Set();
let selectedSubtopics = new Set();
let selectedStatuses = new Set();
let listShuffleSeed = null;
let optionSeed = Math.floor(Math.random() * 100000);
let autoNextTimer = null;
let lastFormulaHintKey = null;
let lastCalcNotesKey = null;

// Fresh-round practice state (questions start unanswered on sidebar filter change; auto-promotes to a saved Session on first answer)
let freshRound = null;
// { id: number, scopeKey: string, answers: { [qid]: origIdx }, struck: { [qid]: origIdx[] }, stmtMarks: { [qid]: { [idx]: number } } }
let sessionListFilter = 'all'; // 'all' | 'active' | 'done' | 'study' | 'exam'
let newSessionMode = 'study'; // 'study' | 'exam'
let forecastRange = 'exam'; // '30' | '90' | 'exam'
let forecastTimeMode = false;
let overallBarMode = 'status'; // 'status' | 'maturity'

// Dedicated Exam Session state
let examSession = null;

// Active Anki / FSRS Study Session state
let srsSession = null;
// {
//   mode: 'all' | 'due' | 'new' | 'extra',
//   title: string,
//   queue: number[],
//   doneCount: number,
//   totalInitial: number,
//   currentAnswered: boolean,
//   currentOrigIdx: number | null,
//   struck: { [qid]: origIdx[] },
//   stmtMarks: { [qid]: { [idx]: number } },
// }
// {
//   questions: Question[],
//   answers: { [qid]: origIdx },
//   struck: { [qid]: origIdx[] },
//   finished: boolean,
//   reviewOnlyWrong: boolean,
//   shuffleOptions: boolean,
//   syncProgress: boolean,
//   limitSec: number,
//   elapsedSec: number,
//   timerId: number | null,
//   seed: number,
// }

// DOM refs
const $ = (id) => document.getElementById(id);
const els = {
  loadingBanner: $('loadingBanner'),
  viewLearn: $('viewLearn'),
  viewStudy: $('viewStudy'),
  viewQuiz: $('viewQuiz'),
  viewStats: $('viewStats'),
  tabLearn: $('tabLearn'),
  tabStudy: $('tabStudy'),
  tabQuiz: $('tabQuiz'),
  tabStats: $('tabStats'),
  btnStudySidebarToggle: $('btnStudySidebarToggle'),
  btnStudySidebarClose: $('btnStudySidebarClose'),
  studySidebar: $('studySidebar'),
  studySidebarBackdrop: $('studySidebarBackdrop'),
  studyTocScroll: $('studyTocScroll'),
  studyViewport: $('studyViewport'),
  studyCanvas: $('studyCanvas'),
  studyDocSub: $('studyDocSub'),
  studySearchInput: $('studySearchInput'),
  studySearchMeta: $('studySearchMeta'),
  btnStudySearchClear: $('btnStudySearchClear'),
  btnStudyPrint: $('btnStudyPrint'),
  btnMobileFilters: $('btnMobileFilters'),
  btnSidebarEdgeTab: $('btnSidebarEdgeTab'),
  btnCloseFilters: $('btnCloseFilters'),
  filterDot: $('filterDot'),
  sidebarPanel: $('sidebarPanel'),
  sidebarBackdrop: $('sidebarBackdrop'),
  btnSettings: $('btnSettings'),
  btnTheme: $('btnTheme'),
  btnAnkiExport: $('btnAnkiExport'),
  btnSettingsAnkiProgress: $('btnSettingsAnkiProgress'),

  progScopeTitle: $('progScopeTitle'),
  progText: $('progText'),
  progPct: $('progPct'),
  progFill: $('progFill'),
  progFillErr: $('progFillErr'),
  progBar: $('progBar'),
  statCorrect: $('statCorrect'),
  statWrong: $('statWrong'),
  statAcc: $('statAcc'),

  sidebarSortable: $('sidebarSortable'),
  secFilters: $('secFilters'),
  secDrugs: $('secDrugs'),
  secHeatmap: $('secHeatmap'),
  heatmapCount: $('heatmapCount'),
  sidebarHeatmap: $('sidebarHeatmap'),
  msExamSidebar: $('msExamSidebar'),
  msExamSidebarLabel: $('msExamSidebarLabel'),
  msExamSidebar5Sem: $('msExamSidebar5Sem'),
  msExamSidebarAll: $('msExamSidebarAll'),
  msExamSidebarList: $('msExamSidebarList'),
  msChapter: $('msChapter'),
  msChapterLabel: $('msChapterLabel'),
  msChapterClear: $('msChapterClear'),
  msChapterList: $('msChapterList'),
  msSubtopic: $('msSubtopic'),
  msSubtopicLabel: $('msSubtopicLabel'),
  msSubtopicClear: $('msSubtopicClear'),
  msSubtopicList: $('msSubtopicList'),
  msStatus: $('msStatus'),
  msStatusLabel: $('msStatusLabel'),
  msStatusClear: $('msStatusClear'),
  msStatusList: $('msStatusList'),
  search: $('filterSearch'),
  chkShuffleOptions: $('chkShuffleOptions'),
  btnClearFilters: $('btnClearFilters'),
  btnMode: $('btnMode'),
  btnShuffle: $('btnShuffle'),

  drugCount: $('drugCount'),
  drugFilterInput: $('drugFilterInput'),
  drugSort: $('drugSort'),
  drugPills: $('drugPills'),

  examBanner: $('examBanner'),
  examTimer: $('examTimer'),
  btnFinishExam: $('btnFinishExam'),
  btnExitExam: $('btnExitExam'),
  examResultCard: $('examResultCard'),
  srsBanner: $('srsBanner'),
  srsBannerBadge: $('srsBannerBadge'),
  srsBannerTitle: $('srsBannerTitle'),
  btnSrsExit: $('btnSrsExit'),
  sessionBanner: $('sessionBanner'),
  sessionBannerBadge: $('sessionBannerBadge'),
  sessionBannerTitle: $('sessionBannerTitle'),
  btnSessionRetryWrong: $('btnSessionRetryWrong'),
  btnSessionExit: $('btnSessionExit'),
  activeChips: $('activeChips'),

  quizCard: $('quizCard'),
  emptyState: $('emptyState'),
  btnEmptyReset: $('btnEmptyReset'),
  qCounter: $('qCounter'),
  qOrigId: $('qOrigId'),
  qDellas: $('qDellas'),
  qSubtopic: $('qSubtopic'),
  qMarkedBadge: $('qMarkedBadge'),
  qUncertain: $('qUncertain'),
  btnClearAnswer: $('btnClearAnswer'),
  qText: $('qText'),
  statementsBox: $('statementsBox'),
  statementsList: $('statementsList'),
  tableWrap: $('tableWrap'),
  formulaHintBox: $('formulaHintBox'),
  formulaHintSummary: $('formulaHintSummary'),
  formulaHintBody: $('formulaHintBody'),
  calcNotesBox: $('calcNotesBox'),
  calcNotesBadge: $('calcNotesBadge'),
  calcNotesSymbols: $('calcNotesSymbols'),
  btnClearCalcNotes: $('btnClearCalcNotes'),
  calcNotesInput: $('calcNotesInput'),
  optList: $('optList'),
  expBox: $('expBox'),
  expTitle: $('expTitle'),
  expBody: $('expBody'),
  expUncertain: $('expUncertain'),
  expDrugs: $('expDrugs'),
  expDiagrams: $('expDiagrams'),
  btnPrev: $('btnPrev'),
  btnNext: $('btnNext'),
  srsNavInfo: $('srsNavInfo'),

  // Stats view
  statsScopeChips: $('statsScopeChips'),
  statsPlanBadge: $('statsPlanBadge'),
  statsOverallCount: $('statsOverallCount'),
  overallBarModeControl: $('overallBarModeControl'),
  statsOverallBar: $('statsOverallBar'),
  statsOverallSeg1: $('statsOverallSeg1'),
  statsOverallSeg2: $('statsOverallSeg2'),
  statsOverallSeg3: $('statsOverallSeg3'),
  statsOverallTarget: $('statsOverallTarget'),
  statsOverallLegend: $('statsOverallLegend'),
  statsKpiRow: $('statsKpiRow'),
  statsOverallActivity: $('statsOverallActivity'),
  statsOverallActions: $('statsOverallActions'),
  statsForecastTitle: $('statsForecastTitle'),
  statsForecastMeta: $('statsForecastMeta'),
  forecastControls: $('forecastControls'),
  fcTimeMode: $('fcTimeMode'),
  fcExamRangeLabel: $('fcExamRangeLabel'),
  statsForecastSummary: $('statsForecastSummary'),
  sessionsCard: $('sessionsCard'),
  btnOpenExamModal: $('btnOpenExamModal'),
  sessionToolbar: $('sessionToolbar'),
  sessionFilterTabs: $('sessionFilterTabs'),
  btnClearSessions: $('btnClearSessions'),
  sessionList: $('sessionList'),
  chapterStatsList: $('chapterStatsList'),

  // Learn / Plan (Anki / FSRS) hub
  planSettingsBox: $('planSettingsBox'),
  planSettingsSummaryTxt: $('planSettingsSummaryTxt'),
  planCountdownBadge: $('planCountdownBadge'),
  planExamRows: $('planExamRows'),
  myExamsEditor: $('myExamsEditor'),
  btnAddMyExam: $('btnAddMyExam'),
  planAutoGrade: $('planAutoGrade'),
  planAdvisor: $('planAdvisor'),
  planAdvisorText: $('planAdvisorText'),
  planAdvisorActions: $('planAdvisorActions'),
  planForecastChart: $('planForecastChart'),
  btnResetSrs: $('btnResetSrs'),

  // Unified New Session (Study / Exam) modal
  examSetupModal: $('examSetupModal'),
  btnCloseExamModal: $('btnCloseExamModal'),
  sessionModeGrid: $('sessionModeGrid'),
  msExamSetup: $('msExamSetup'),
  msExamSetupLabel: $('msExamSetupLabel'),
  msExamSetup5Sem: $('msExamSetup5Sem'),
  msExamSetupAll: $('msExamSetupAll'),
  msExamSetupList: $('msExamSetupList'),
  examCount: $('examCount'),
  examSource: $('examSource'),
  studyNameField: $('studyNameField'),
  studySessionName: $('studySessionName'),
  examTimeField: $('examTimeField'),
  examTimeLimit: $('examTimeLimit'),
  examShuffleOpts: $('examShuffleOpts'),
  studyShuffleRow: $('studyShuffleRow'),
  studyShuffleOrder: $('studyShuffleOrder'),
  examSyncRow: $('examSyncRow'),
  examSyncProgress: $('examSyncProgress'),
  examChapterChecks: $('examChapterChecks'),
  btnExamAllCh: $('btnExamAllCh'),
  btnExamNoneCh: $('btnExamNoneCh'),
  examPoolInfo: $('examPoolInfo'),
  btnStartExam: $('btnStartExam'),

  // Modals
  settingsModal: $('settingsModal'),
  btnCloseSettings: $('btnCloseSettings'),
  legalModal: $('legalModal'),
  btnCloseLegal: $('btnCloseLegal'),
  setAutoNext: $('setAutoNext'),
  setShowDrugTags: $('setShowDrugTags'),
  setShowDiagrams: $('setShowDiagrams'),
  setShowStudyTab: $('setShowStudyTab'),
  btnExportState: $('btnExportState'),
  importStateFile: $('importStateFile'),
  btnReset: $('btnReset'),

  // Feedback modal & visual area selector
  btnFeedback: $('btnFeedback'),
  btnReportQuestion: $('btnReportQuestion'),
  btnImproveExplanation: $('btnImproveExplanation'),
  fbSelectOverlay: $('fbSelectOverlay'),
  fbSelectBar: $('fbSelectBar'),
  fbSelectBox: $('fbSelectBox'),
  btnFbCancelArea: $('btnFbCancelArea'),
  feedbackModal: $('feedbackModal'),
  btnCloseFeedback: $('btnCloseFeedback'),
  feedbackForm: $('feedbackForm'),
  feedbackSelectionCtx: $('feedbackSelectionCtx'),
  feedbackSelectionTitle: $('feedbackSelectionTitle'),
  feedbackSelectionExcerpt: $('feedbackSelectionExcerpt'),
  btnSelectArea: $('btnSelectArea'),
  btnReselectArea: $('btnReselectArea'),
  btnClearSelectionCtx: $('btnClearSelectionCtx'),
  feedbackQuestionCtx: $('feedbackQuestionCtx'),
  feedbackQuestionCtxText: $('feedbackQuestionCtxText'),
  btnClearFeedbackCtx: $('btnClearFeedbackCtx'),
  feedbackMessage: $('feedbackMessage'),
  feedbackWebsite: $('feedbackWebsite'),
  feedbackStatus: $('feedbackStatus'),
  btnCancelFeedback: $('btnCancelFeedback'),
  btnSubmitFeedback: $('btnSubmitFeedback'),

  appDialog: $('appDialog'),
  toast: $('toast'),
};

// Utility helpers
let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 2400);
}

// Site-styled modal dialog replacing native confirm() / prompt() / alert()
function openAppDialog({
  mode = 'confirm',
  title = 'Hinweis',
  message = '',
  hint = '',
  confirmText = 'OK',
  cancelText = 'Abbrechen',
  danger = false,
  defaultValue = '',
  placeholder = '',
  selectAll = false,
  readOnly = false,
} = {}) {
  const modal = els.appDialog || document.getElementById('appDialog');
  if (!modal || typeof modal.showModal !== 'function') {
    if (mode === 'prompt') return Promise.resolve(defaultValue);
    if (mode === 'alert') return Promise.resolve();
    return Promise.resolve(true);
  }

  const form = document.getElementById('appDialogForm');
  const titleEl = document.getElementById('appDialogTitle');
  const msgEl = document.getElementById('appDialogMessage');
  const hintEl = document.getElementById('appDialogHint');
  const inputWrap = document.getElementById('appDialogInputWrap');
  const inputEl = document.getElementById('appDialogInput');
  const btnCancel = document.getElementById('btnAppDialogCancel');
  const btnClose = document.getElementById('btnCloseAppDialog');
  const btnOk = document.getElementById('btnAppDialogOk');

  if (titleEl) titleEl.textContent = title;
  if (msgEl) {
    msgEl.textContent = message;
    msgEl.hidden = !message;
  }
  if (hintEl) {
    hintEl.textContent = hint || '';
    hintEl.hidden = !hint;
  }

  const isPrompt = mode === 'prompt';
  const isAlert = mode === 'alert';
  if (inputWrap) inputWrap.hidden = !isPrompt;
  if (inputEl) {
    inputEl.value = isPrompt ? String(defaultValue ?? '') : '';
    inputEl.placeholder = placeholder || '';
    inputEl.readOnly = Boolean(readOnly);
  }
  if (btnCancel) {
    btnCancel.hidden = isAlert || !cancelText;
    btnCancel.textContent = cancelText || 'Abbrechen';
  }
  if (btnOk) {
    btnOk.textContent = confirmText || 'OK';
    btnOk.className = 'btn btn-sm ' + (danger ? 'btn-danger' : 'btn-primary');
  }

  return new Promise((resolve) => {
    let settled = false;
    const cleanup = () => {
      form?.removeEventListener('submit', onSubmit);
      btnCancel?.removeEventListener('click', onCancel);
      btnClose?.removeEventListener('click', onCancel);
      modal.removeEventListener('cancel', onCancel);
      modal.removeEventListener('click', onBackdropClick);
      modal.removeEventListener('close', onClose);
    };
    const finish = (accepted) => {
      if (settled) return;
      settled = true;
      cleanup();
      const val = isPrompt ? (accepted ? (inputEl ? inputEl.value : '') : null) : isAlert ? undefined : Boolean(accepted);
      if (modal.open) modal.close();
      resolve(val);
    };
    const onSubmit = (e) => {
      e.preventDefault();
      finish(true);
    };
    const onCancel = (e) => {
      if (e && e.type === 'cancel') e.preventDefault();
      finish(false);
    };
    const onBackdropClick = (e) => {
      if (e.target === modal) finish(false);
    };
    const onClose = () => finish(false);

    form?.addEventListener('submit', onSubmit);
    btnCancel?.addEventListener('click', onCancel);
    btnClose?.addEventListener('click', onCancel);
    modal.addEventListener('cancel', onCancel);
    modal.addEventListener('click', onBackdropClick);
    modal.addEventListener('close', onClose);

    if (modal.open) modal.close();
    modal.showModal();

    requestAnimationFrame(() => {
      if (isPrompt && inputEl) {
        inputEl.focus();
        if (selectAll) inputEl.select();
      } else if (danger && btnCancel && !btnCancel.hidden) {
        btnCancel.focus();
      } else if (btnOk) {
        btnOk.focus();
      }
    });
  });
}

function appConfirm(opts) {
  return openAppDialog({ mode: 'confirm', confirmText: 'Bestätigen', ...opts });
}

function appPrompt(opts) {
  return openAppDialog({ mode: 'prompt', confirmText: 'Speichern', selectAll: true, ...opts });
}

function appAlert(opts) {
  return openAppDialog({ mode: 'alert', confirmText: 'OK', cancelText: '', ...opts });
}

// Instant hover tooltips for pharmacological abbreviations & active ingredients
let abbrTooltipEl = null;
let activeAbbrTarget = null;
const GLOSSARY_TARGET_SELECTOR = '.ph-abbr, [data-glossary-tip]';

function hideAbbrTooltip() {
  activeAbbrTarget = null;
  if (abbrTooltipEl) {
    abbrTooltipEl.hidden = true;
    abbrTooltipEl.classList.remove('below', 'is-drug');
  }
}

function positionAbbrTooltip(target) {
  if (!abbrTooltipEl || !target) return;
  const rect = target.getBoundingClientRect();
  if (!rect.width && !rect.height) {
    hideAbbrTooltip();
    return;
  }
  abbrTooltipEl.hidden = false;
  abbrTooltipEl.classList.remove('below');
  abbrTooltipEl.style.left = '0px';
  abbrTooltipEl.style.top = '0px';

  const tipRect = abbrTooltipEl.getBoundingClientRect();
  const margin = 8;
  const gap = 8;

  let top = rect.top - tipRect.height - gap;
  let below = false;
  if (top < margin) {
    top = rect.bottom + gap;
    below = true;
  }

  const centerX = rect.left + rect.width / 2;
  let left = centerX - tipRect.width / 2;
  left = Math.max(margin, Math.min(left, window.innerWidth - tipRect.width - margin));

  const arrowOffset = Math.max(12, Math.min(centerX - left, tipRect.width - 12));
  abbrTooltipEl.style.setProperty('--abbr-arrow-x', `${Math.round(arrowOffset)}px`);
  abbrTooltipEl.style.left = `${Math.round(left)}px`;
  abbrTooltipEl.style.top = `${Math.round(top)}px`;
  abbrTooltipEl.classList.toggle('below', below);
}

function showAbbrTooltip(target) {
  const full = target?.getAttribute('data-full') || target?.getAttribute('title');
  if (!full || !abbrTooltipEl) return;
  if (target.hasAttribute('title')) {
    if (!target.hasAttribute('data-full')) target.setAttribute('data-full', full);
    target.removeAttribute('title');
  }
  activeAbbrTarget = target;
  const isDrug = target.getAttribute('data-kind') === 'drug';
  abbrTooltipEl.classList.toggle('is-drug', isDrug);

  if (isDrug) {
    const sepIdx = full.indexOf(' · ');
    const head = document.createElement('div');
    head.className = 'abbr-tip-head';

    const badge = document.createElement('span');
    badge.className = 'abbr-tip-badge';
    badge.textContent = 'Wirkstoff';
    head.appendChild(badge);

    const cls = document.createElement('strong');
    cls.className = 'abbr-tip-class';
    cls.textContent = sepIdx > 0 ? full.slice(0, sepIdx) : full;
    head.appendChild(cls);

    if (sepIdx > 0) {
      const detail = document.createElement('div');
      detail.className = 'abbr-tip-detail';
      detail.textContent = full.slice(sepIdx + 3);
      abbrTooltipEl.replaceChildren(head, detail);
    } else {
      abbrTooltipEl.replaceChildren(head);
    }
  } else {
    abbrTooltipEl.textContent = full;
  }
  positionAbbrTooltip(target);
}

function initAbbrTooltips() {
  if (abbrTooltipEl) return;
  abbrTooltipEl = document.createElement('div');
  abbrTooltipEl.id = 'abbrTooltip';
  abbrTooltipEl.className = 'abbr-tooltip';
  abbrTooltipEl.setAttribute('role', 'tooltip');
  abbrTooltipEl.hidden = true;
  document.body.appendChild(abbrTooltipEl);

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const el = e.target instanceof Element ? e.target.closest(GLOSSARY_TARGET_SELECTOR) : null;
    if (el) {
      if (el !== activeAbbrTarget) showAbbrTooltip(el);
    } else if (activeAbbrTarget) {
      hideAbbrTooltip();
    }
  });

  document.addEventListener('pointerout', (e) => {
    if (!activeAbbrTarget) return;
    const related = e.relatedTarget instanceof Element ? e.relatedTarget.closest(GLOSSARY_TARGET_SELECTOR) : null;
    if (related !== activeAbbrTarget) {
      hideAbbrTooltip();
    }
  });

  document.addEventListener('click', (e) => {
    const el = e.target instanceof Element ? e.target.closest(GLOSSARY_TARGET_SELECTOR) : null;
    if (!el) {
      if (activeAbbrTarget) hideAbbrTooltip();
      return;
    }
    if (e.pointerType === 'touch') {
      if (el.closest('button.option-btn:not(.locked), .statement-item, summary, a, button.pill')) return;
      if (activeAbbrTarget === el) hideAbbrTooltip();
      else showAbbrTooltip(el);
    }
  });

  window.addEventListener('scroll', hideAbbrTooltip, true);
  window.addEventListener('resize', hideAbbrTooltip);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeAbbrTarget) hideAbbrTooltip();
  });
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function seededShuffle(arr, seed) {
  const out = [...arr];
  let x = seed | 0 || 1;
  for (let i = out.length - 1; i > 0; i--) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    const j = Math.abs(x) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function getOptionOrder(q) {
  const base = q.options.map((_, i) => i);
  const shouldShuffle = examSession ? examSession.shuffleOptions : state.shuffleOptions;
  if (!shouldShuffle) return base;
  const seed = (examSession ? examSession.seed : optionSeed) + q.id * 2654435761;
  return seededShuffle(base, seed);
}

function getScopeKey(scopes = state.examScopes) {
  if (!Array.isArray(scopes) || scopes.length === 0) return 'all';
  return [...scopes].sort().join('+');
}

function getQuestionsForScope(scopeId) {
  if (scopeId === 'all') return ALL_QUESTIONS;
  return ALL_QUESTIONS.filter((q) => Array.isArray(q.exams) && q.exams.includes(scopeId));
}

function getScopedQuestions() {
  const scopes = state.examScopes;
  if (!Array.isArray(scopes) || scopes.length === 0) return ALL_QUESTIONS;
  const set = new Set(scopes);
  return ALL_QUESTIONS.filter(
    (q) => Array.isArray(q.exams) && q.exams.some((ex) => set.has(ex))
  );
}

function getScopeSummary() {
  const scopes = Array.isArray(state.examScopes) ? state.examScopes : [];
  const cnt = getScopedQuestions().length;
  if (scopes.length === 0) {
    return {
      label: 'Alle Fragen (Gesamtkatalog)',
      short: 'Alle Fragen',
      trigger: `Alle Fragen (Gesamtkatalog) (${cnt})`,
      desc: 'Kompletter Halle-Fragenkatalog inkl. 5. Semester, aller 6 Module & ZNS/Tox',
      hasSelection: false,
      count: cnt,
    };
  }
  if (scopes.length === 1) {
    const sc = EXAM_SCOPE_MAP.get(scopes[0]) || EXAM_SCOPES[0];
    return {
      label: sc.label,
      short: sc.pill,
      trigger: `${sc.label} (${cnt})`,
      desc: sc.desc,
      hasSelection: true,
      count: cnt,
    };
  }
  const metas = EXAM_SCOPES.filter((s) => scopes.includes(s.id));
  const names = metas.map((m) => m.pill);
  const joined = names.join(' + ');
  return {
    label: names.length <= 3 ? joined : `${names.length} Prüfungen`,
    short: `${names.length} Prüfungen`,
    trigger:
      names.length === 2
        ? `${joined} (${cnt})`
        : `${names.length} Prüfungen ausgewählt (${cnt})`,
    desc: `Kombinierte Auswahl: ${metas.map((m) => m.label).join(' · ')}`,
    hasSelection: true,
    count: cnt,
  };
}

function renderExamScopeLists() {
  const containers = [
    els.msExamSidebarList,
    els.msExamSetupList,
  ].filter(Boolean);
  const selectedSet = new Set(state.examScopes || []);

  for (const container of containers) {
    container.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (const grp of EXAM_SCOPE_GROUPS) {
      const heading = document.createElement('div');
      heading.className = 'ms-group-title';
      heading.textContent = grp.label;
      frag.appendChild(heading);

      for (const sc of EXAM_SCOPES.filter((s) => s.group === grp.key)) {
        const cnt = getQuestionsForScope(sc.id).length;
        const label = document.createElement('label');
        label.className = 'check-row';
        label.title = sc.desc;

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.value = sc.id;
        cb.checked = selectedSet.has(sc.id);
        cb.addEventListener('change', () => toggleExamScope(sc.id, cb.checked));

        const span = document.createElement('span');
        span.textContent = `${sc.label} (${cnt})`;
        label.append(cb, span);
        frag.appendChild(label);
      }
    }
    container.appendChild(frag);
  }

  // Clickable chips on Statistik — strictly synced to the user's global chronological exam list
  if (els.statsScopeChips) {
    const myExams = getMyExamsSorted();
    els.statsScopeChips.innerHTML = '';
    const frag = document.createDocumentFragment();

    if (myExams.length > 1) {
      const allMyIds = myExams.map((e) => e.scopeId);
      const isAllMy =
        selectedSet.size === allMyIds.length && allMyIds.every((id) => selectedSet.has(id));
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'btn btn-sm scope-chip' + (isAllMy ? ' btn-active' : '');
      allBtn.textContent = 'Alle meine Klausuren';
      allBtn.setAttribute('aria-pressed', String(isAllMy));
      allBtn.addEventListener('click', () => applyExamScopesChange(allMyIds));
      frag.appendChild(allBtn);
    }

    for (const item of myExams) {
      const sc = EXAM_SCOPE_MAP.get(item.scopeId);
      if (!sc) continue;
      const cnt = getQuestionsForScope(sc.id).length;
      const isSelected = selectedSet.size === 1 && selectedSet.has(sc.id);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'btn btn-sm scope-chip' + (isSelected ? ' btn-active' : '');
      const shortName = sc.id === 'allg' ? 'Allg. Pharma' : sc.pill;
      chip.textContent = item.examDate ? `${shortName} (${formatIsoDateDE(item.examDate).slice(0, 6)})` : shortName;
      chip.title = `${sc.desc} (${cnt} Fragen${item.examDate ? ` · Termin: ${formatIsoDateDE(item.examDate)}` : ''})`;
      chip.setAttribute('aria-pressed', String(isSelected));
      chip.addEventListener('click', () => applyExamScopesChange([sc.id]));
      frag.appendChild(chip);
    }

    els.statsScopeChips.appendChild(frag);
  }
}

function updateScopeLabels() {
  const info = getScopeSummary();
  if (els.progScopeTitle) els.progScopeTitle.textContent = `Fortschritt · ${info.short}`;

  for (const lbl of [
    els.msExamSidebarLabel,
    els.msExamSetupLabel,
  ]) {
    if (!lbl) continue;
    lbl.textContent = info.trigger;
    lbl.classList.toggle('has-selection', info.hasSelection);
  }
}

async function applyExamScopesChange(nextScopes, silent = false) {
  if (examSession && !examSession.finished) {
    const ok = await appConfirm({
      title: 'Klausur beenden?',
      message: 'Die laufende Klausur wird beendet, wenn du die Prüfungsauswahl änderst.',
      confirmText: 'Beenden & wechseln',
      danger: true,
    });
    if (!ok) {
      renderExamScopeLists();
      updateScopeLabels();
      return false;
    }
    stopExamTimer();
    examSession = null;
    state.activeExam = null;
    els.examResultCard.hidden = true;
  } else if (examSession) {
    examSession = null;
    state.activeExam = null;
    els.examResultCard.hidden = true;
  }

  // Keep canonical EXAM_SCOPES order
  const validSet = new Set(nextScopes.filter((id) => EXAM_SCOPE_MAP.has(id)));
  state.examScopes = EXAM_SCOPES.map((s) => s.id).filter((id) => validSet.has(id));
  saveState();

  selectedChapters.clear();
  selectedSubtopics.clear();
  selectedStatuses.clear();
  activeDrugFilter = null;
  els.search.value = '';

  renderExamScopeLists();
  updateScopeLabels();
  state.activeSessionId = null;
  clearActiveSrsState();
  initFilters();
  renderDrugs();
  restoreQuizSession();
  updatePlanDueBadge();
  if (activeView === 'learn') renderLearnView();
  if (activeView === 'stats') renderStatsView();
  if (els.examSetupModal && els.examSetupModal.open) updateExamPoolInfo();

  if (!silent) {
    const info = getScopeSummary();
    showToast(`Auswahl: ${info.trigger}`);
  }
}

function toggleExamScope(scopeId, checked) {
  const cur = new Set(state.examScopes || []);
  if (checked) cur.add(scopeId);
  else cur.delete(scopeId);
  applyExamScopesChange([...cur]);
}

// ============================================================================
// Anki / FSRS Spaced Repetition & Exam-Date Learning Planner
// ============================================================================

function getLocalDayKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getEndOfDayMs(offsetDays = 0) {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  d.setDate(d.getDate() + offsetDays);
  return d.getTime();
}

function getStartOfDayMs(offsetDays = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d.getTime();
}

function normalizeMyExams(raw) {
  const seen = new Set();
  const out = [];
  const src = Array.isArray(raw) ? raw : [];
  for (const item of src) {
    if (!item || typeof item !== 'object' || !EXAM_SCOPE_MAP.has(item.scopeId)) continue;
    if (seen.has(item.scopeId)) continue;
    seen.add(item.scopeId);
    const def = DEFAULT_EXAM_DATES[item.scopeId] || null;
    const examDate =
      typeof item.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.examDate)
        ? item.examDate
        : item.examDate === ''
          ? ''
          : def
            ? def.date
            : '';
    const bufferDays =
      typeof item.bufferDays === 'number' && Number.isFinite(item.bufferDays) && item.bufferDays >= 0
        ? Math.round(item.bufferDays)
        : 7;
    const targetGrade = GRADE_CONFIGS[item.targetGrade] ? item.targetGrade : '2';
    out.push({ scopeId: item.scopeId, examDate, bufferDays, targetGrade });
  }
  if (out.length === 0) {
    const seedScopes =
      Array.isArray(state.examScopes) && state.examScopes.length > 0
        ? state.examScopes.filter((id) => EXAM_SCOPE_MAP.has(id))
        : ['allg'];
    for (const sid of seedScopes) {
      if (seen.has(sid)) continue;
      seen.add(sid);
      const existing = state.srsPlanByScope && state.srsPlanByScope[sid];
      const def = DEFAULT_EXAM_DATES[sid] || null;
      out.push({
        scopeId: sid,
        examDate:
          existing && typeof existing.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(existing.examDate)
            ? existing.examDate
            : def
              ? def.date
              : '',
        bufferDays:
          existing && typeof existing.bufferDays === 'number' && Number.isFinite(existing.bufferDays)
            ? Math.round(existing.bufferDays)
            : 7,
        targetGrade: existing && GRADE_CONFIGS[existing.targetGrade] ? existing.targetGrade : '2',
      });
    }
  }
  return out;
}

function getMyExamsSorted() {
  state.myExams = normalizeMyExams(state.myExams);
  const scopeIdx = new Map(EXAM_SCOPES.map((s, i) => [s.id, i]));
  return [...state.myExams].sort((a, b) => {
    const da = a.examDate || '9999-99-99';
    const db = b.examDate || '9999-99-99';
    if (da !== db) return da.localeCompare(db);
    return (scopeIdx.get(a.scopeId) ?? 99) - (scopeIdx.get(b.scopeId) ?? 99);
  });
}

function syncMyExamsToGlobalState({ persist = true } = {}) {
  const sorted = getMyExamsSorted();
  state.myExams = sorted;
  if (!state.srsPlanByScope || typeof state.srsPlanByScope !== 'object') {
    state.srsPlanByScope = {};
  }
  const autoAdjust = Boolean(
    Object.values(state.srsPlanByScope).some((p) => p && p.autoAdjustGrade)
  );
  for (const item of sorted) {
    const prev = state.srsPlanByScope[item.scopeId] || {};
    state.srsPlanByScope[item.scopeId] = {
      ...prev,
      examDate: item.examDate,
      bufferDays: item.bufferDays,
      targetGrade: item.targetGrade,
      newLimit: 'auto',
      autoAdjustGrade: prev.autoAdjustGrade !== undefined ? Boolean(prev.autoAdjustGrade) : autoAdjust,
    };
  }
  const validIds = new Set(sorted.map((e) => e.scopeId));
  const curValid = (state.examScopes || []).filter((id) => validIds.has(id));
  if (curValid.length === 0 && sorted.length > 0) {
    state.examScopes = [sorted[0].scopeId];
  } else if (curValid.length !== (state.examScopes || []).length) {
    state.examScopes = curValid;
  }
  if (srsSession && !srsSession.endless) {
    srsSession.title = getSrsSessionTitle(srsSession);
  }
  if (state.activeSrs && !state.activeSrs.endless) {
    state.activeSrs.title = formatDailySrsTitle(state.activeSrs.scopeKey || getScopeKey());
  }
  if (persist) saveState();
}

function getSingleScopePlan(scopeId) {
  const myItem = Array.isArray(state.myExams)
    ? state.myExams.find((e) => e && e.scopeId === scopeId)
    : null;
  const saved = state.srsPlanByScope && state.srsPlanByScope[scopeId];
  const def = DEFAULT_EXAM_DATES[scopeId] || null;
  const examDate =
    myItem && typeof myItem.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(myItem.examDate)
      ? myItem.examDate
      : myItem && myItem.examDate === ''
        ? ''
        : saved && typeof saved.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.examDate)
          ? saved.examDate
          : def
            ? def.date
            : '';
  const targetGrade =
    myItem && GRADE_CONFIGS[myItem.targetGrade]
      ? myItem.targetGrade
      : saved && GRADE_CONFIGS[saved.targetGrade]
        ? saved.targetGrade
        : '2';
  const newLimit = 'auto';
  const daysLeft = getDaysUntilExam(examDate);
  const defaultBuffer = daysLeft != null && daysLeft >= 10 ? 7 : 2;
  const bufferDays =
    myItem && typeof myItem.bufferDays === 'number' && Number.isFinite(myItem.bufferDays) && myItem.bufferDays >= 0
      ? Math.round(myItem.bufferDays)
      : saved && typeof saved.bufferDays === 'number' && Number.isFinite(saved.bufferDays) && saved.bufferDays >= 0
        ? Math.round(saved.bufferDays)
        : defaultBuffer;
  const autoAdjustGrade = Boolean(saved && saved.autoAdjustGrade);
  return { examDate, targetGrade, newLimit, bufferDays, autoAdjustGrade };
}

function getSrsPlan(scopeKey = getScopeKey()) {
  const parts = parseScopeKey(scopeKey);
  if (parts.length === 1) {
    return getSingleScopePlan(parts[0]);
  }
  const scopeIds = parts.length > 1 ? parts : getMyExamsSorted().map((e) => e.scopeId);
  if (scopeIds.length === 1) {
    return getSingleScopePlan(scopeIds[0]);
  }
  if (scopeIds.length > 1) {
    const plans = scopeIds.map((sid) => {
      const p = getSingleScopePlan(sid);
      return { scopeId: sid, ...p, daysLeft: getDaysUntilExam(p.examDate) };
    });
    const upcomingDated = plans
      .filter((p) => p.daysLeft != null && p.daysLeft >= 0 && Boolean(p.examDate))
      .sort((a, b) => a.daysLeft - b.daysLeft);
    const earliest = upcomingDated[0] || plans[0];
    const latest = upcomingDated[upcomingDated.length - 1] || null;
    return {
      examDate: latest ? latest.examDate : '',
      targetGrade: earliest ? earliest.targetGrade : '2',
      newLimit: 'auto',
      bufferDays: latest ? latest.bufferDays : 7,
      autoAdjustGrade: plans.some((p) => p.autoAdjustGrade),
      isMultiExam: true,
    };
  }
  return { examDate: '', targetGrade: '2', newLimit: 'auto', bufferDays: 7, autoAdjustGrade: false };
}

function getSrsPlanForQuestion(q, fallbackScopeKey = getScopeKey()) {
  if (!q || !Array.isArray(q.exams) || q.exams.length === 0) {
    return getSrsPlan(fallbackScopeKey);
  }
  const fallbackParts = parseScopeKey(fallbackScopeKey);
  if (fallbackParts.length === 1 && q.exams.includes(fallbackParts[0])) {
    return getSingleScopePlan(fallbackParts[0]);
  }
  const allowedSet = fallbackParts.length > 1 ? new Set(fallbackParts) : null;
  const candidates = getMyExamsSorted().filter(
    (e) => q.exams.includes(e.scopeId) && (!allowedSet || allowedSet.has(e.scopeId))
  );
  const upcoming = candidates.find((e) => {
    const d = getDaysUntilExam(e.examDate);
    return d == null || d >= 0;
  });
  if (upcoming) return getSingleScopePlan(upcoming.scopeId);
  if (candidates.length > 0) return getSingleScopePlan(candidates[0].scopeId);
  return getSrsPlan(fallbackScopeKey);
}

function saveSrsPlanPatch(patch, scopeKey = getScopeKey()) {
  if (!state.srsPlanByScope || typeof state.srsPlanByScope !== 'object') {
    state.srsPlanByScope = {};
  }
  const cur = getSrsPlan(scopeKey);
  state.srsPlanByScope[scopeKey] = { ...cur, ...patch };
  saveState();
}

function formatIsoDateDE(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

function parseDateDEtoIso(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dt = new Date(year, month - 1, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
    return null;
  }
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getDaysUntilExam(examDateStr) {
  if (!examDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(examDateStr)) return null;
  const [y, m, d] = examDateStr.split('-').map(Number);
  const examStart = new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
  const todayStart = getStartOfDayMs(0);
  return Math.round((examStart - todayStart) / MS_PER_DAY);
}

// Official Anki FSRS-6 default parameters (21 weights, w0..w20)
const FSRS6_W = [
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001,
  1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014,
  1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
];
const FSRS6_DECAY = -FSRS6_W[20];
const FSRS6_FACTOR = Math.pow(0.9, 1 / FSRS6_DECAY) - 1;

function fsrsClampD(d) {
  return Math.min(10, Math.max(1, d));
}

function fsrsInitD(rating) {
  return fsrsClampD(FSRS6_W[4] - Math.exp(FSRS6_W[5] * (rating - 1)) + 1);
}

function fsrsNextD(prevD, rating) {
  const deltaD = -FSRS6_W[6] * (rating - 3);
  const damped = prevD + deltaD * ((10 - prevD) / 9);
  const d0Easy = fsrsInitD(4);
  return fsrsClampD(FSRS6_W[7] * d0Easy + (1 - FSRS6_W[7]) * damped);
}

function fsrsNextRecallStability(d, s, r, rating = 3) {
  const safeS = Math.max(0.1, s || FSRS6_W[0]);
  const mult = rating === 2 ? FSRS6_W[15] : rating === 4 ? FSRS6_W[16] : 1;
  const gain =
    1 +
    Math.exp(FSRS6_W[8]) *
      (11 - d) *
      Math.pow(safeS, -FSRS6_W[9]) *
      (Math.exp(FSRS6_W[10] * (1 - r)) - 1) *
      mult;
  return Math.max(0.1, safeS * gain);
}

function fsrsNextForgetStability(d, s, r) {
  const safeS = Math.max(0.1, s || FSRS6_W[0]);
  const sf =
    FSRS6_W[11] *
    Math.pow(d, -FSRS6_W[12]) *
    (Math.pow(safeS + 1, FSRS6_W[13]) - 1) *
    Math.exp(FSRS6_W[14] * (1 - r));
  return Math.min(safeS, Math.max(0.1, sf));
}

function fsrsShortTermStability(s, rating) {
  const safeS = Math.max(0.1, s || FSRS6_W[0]);
  let inc =
    Math.exp(FSRS6_W[17] * (rating - 3 + FSRS6_W[18])) *
    Math.pow(safeS, -FSRS6_W[19]);
  if (rating >= 3) inc = Math.max(1, inc);
  return Math.max(0.1, safeS * inc);
}

function srsRetrievability(elapsedDays, stability) {
  const s = Math.max(0.1, stability || FSRS6_W[0]);
  const t = Math.max(0, elapsedDays || 0);
  return Math.pow(1 + (FSRS6_FACTOR * t) / s, FSRS6_DECAY);
}

function srsIntervalForRetention(stability, retention) {
  const s = Math.max(0.1, stability || FSRS6_W[0]);
  const r = Math.min(0.99, Math.max(0.5, retention || 0.88));
  return (s / FSRS6_FACTOR) * (Math.pow(r, 1 / FSRS6_DECAY) - 1);
}

function formatSrsInterval(days) {
  if (days < 1) {
    const totalMin = Math.max(1, Math.round(days * 24 * 60));
    if (totalMin < 24 * 60) return formatDurationSec(totalMin * 60);
  }
  const d = Math.round(days);
  if (d === 1) return '1 Tag';
  if (d < 30) return `${d} Tagen`;
  const months = (d / 30).toFixed(1).replace('.', ',');
  return `${months} Mon.`;
}

function seedSrsFromExistingAnswers() {
  if (state.srsSeeded) return;
  if (!state.srs || typeof state.srs !== 'object') state.srs = {};
  const now = Date.now();

  let changed = false;
  for (const [qidStr, ansIdx] of Object.entries(state.answers || {})) {
    const qid = Number(qidStr);
    if (state.srs[qid]) continue;
    const q = QUESTION_BY_ID.get(qid);
    if (!q) continue;
    const plan = getSrsPlanForQuestion(q);
    const gradeCfg = GRADE_CONFIGS[plan.targetGrade] || GRADE_CONFIGS['2'];
    const daysLeft = getDaysUntilExam(plan.examDate);
    if (ansIdx === q.correct) {
      const stab = Number(FSRS6_W[2].toFixed(2));
      let intDays = Math.max(1, Math.round(srsIntervalForRetention(stab, gradeCfg.retention)));
      if (daysLeft != null && daysLeft >= 2) {
        intDays = Math.min(intDays, Math.max(1, Math.min(4, daysLeft - 1)));
      }
      state.srs[qid] = {
        stability: stab,
        difficulty: Number(fsrsInitD(3).toFixed(2)),
        reps: 1,
        lapses: 0,
        interval: intDays,
        due: now + intDays * MS_PER_DAY,
        lastReview: now,
        state: 'review',
      };
    } else {
      state.srs[qid] = {
        stability: Number(FSRS6_W[0].toFixed(2)),
        difficulty: Number(fsrsInitD(1).toFixed(2)),
        reps: 0,
        lapses: 1,
        interval: 0,
        due: now,
        lastReview: now,
        state: 'relearning',
      };
    }
    changed = true;
  }
  state.srsSeeded = true;
  if (changed) saveState();
}

function computeSrsNext(card, isCorrect, plan = getSrsPlan(), now = Date.now()) {
  const gradeCfg = GRADE_CONFIGS[plan.targetGrade] || GRADE_CONFIGS['2'];
  const targetR = gradeCfg.retention;
  const daysUntilExam = getDaysUntilExam(plan.examDate);

  if (!isCorrect) {
    let nextS;
    let nextD;
    if (!card) {
      nextS = FSRS6_W[0];
      nextD = fsrsInitD(1);
    } else {
      const prevS = Math.max(0.1, card.stability || FSRS6_W[0]);
      const prevD = fsrsClampD(card.difficulty || fsrsInitD(3));
      const lastTs = card.lastReview || now;
      const elapsed = Math.max(0, (now - lastTs) / MS_PER_DAY);
      const isSameDay = elapsed < 0.5 || getLocalDayKey(new Date(lastTs)) === getLocalDayKey(new Date(now));
      nextD = fsrsNextD(prevD, 1);
      if (card.state === 'learning' || card.state === 'relearning' || isSameDay) {
        nextS = fsrsShortTermStability(prevS, 1);
      } else {
        const R = srsRetrievability(Math.max(1, elapsed), prevS);
        nextS = fsrsNextForgetStability(nextD, prevS, R);
      }
    }
    const intDays = 10 / (24 * 60); // 10 minutes
    return {
      stability: Number(nextS.toFixed(2)),
      difficulty: Number(nextD.toFixed(2)),
      reps: card ? card.reps || 0 : 0,
      lapses: (card ? card.lapses || 0 : 0) + 1,
      interval: intDays,
      due: now + 10 * 60 * 1000,
      lastReview: now,
      state: card && card.reps > 0 ? 'relearning' : 'learning',
    };
  }

  let nextS;
  let nextD;
  if (!card) {
    nextS = FSRS6_W[2];
    nextD = fsrsInitD(3);
  } else {
    const prevS = Math.max(0.1, card.stability || FSRS6_W[0]);
    const prevD = fsrsClampD(card.difficulty || fsrsInitD(3));
    const lastTs = card.lastReview || now;
    const elapsed = Math.max(0, (now - lastTs) / MS_PER_DAY);
    const isSameDay = elapsed < 0.5 || getLocalDayKey(new Date(lastTs)) === getLocalDayKey(new Date(now));
    nextD = fsrsNextD(prevD, 3);
    if (isSameDay) {
      nextS = fsrsShortTermStability(prevS, 3);
    } else {
      const R = srsRetrievability(Math.max(1, elapsed), prevS);
      nextS = fsrsNextRecallStability(nextD, prevS, R, 3);
    }
  }

  let intDays = Math.max(1, Math.round(srsIntervalForRetention(nextS, targetR)));
  if (daysUntilExam != null && daysUntilExam >= 2) {
    const rAtExam = srsRetrievability(daysUntilExam, nextS);
    if (rAtExam < targetR) {
      intDays = Math.min(intDays, Math.max(1, daysUntilExam - 1));
    }
  }

  return {
    stability: Number(nextS.toFixed(2)),
    difficulty: Number(nextD.toFixed(2)),
    reps: (card ? card.reps || 0 : 0) + 1,
    lapses: card ? card.lapses || 0 : 0,
    interval: intDays,
    due: now + intDays * MS_PER_DAY,
    lastReview: now,
    state: 'review',
  };
}

function getTodaySrsLog() {
  const key = getLocalDayKey();
  const entry = state.srsDailyLog && state.srsDailyLog[key];
  return entry && typeof entry === 'object'
    ? {
        reviewed: entry.reviewed || 0,
        newLearned: entry.newLearned || 0,
        correct: entry.correct || 0,
        newLearnedIds: Array.isArray(entry.newLearnedIds) ? entry.newLearnedIds : [],
      }
    : { reviewed: 0, newLearned: 0, correct: 0, newLearnedIds: [] };
}

function recordSrsDailyLog(wasNew, wasCorrect, qid = null) {
  if (!state.srsDailyLog || typeof state.srsDailyLog !== 'object') state.srsDailyLog = {};
  const key = getLocalDayKey();
  const cur = getTodaySrsLog();
  cur.reviewed += 1;
  if (wasNew) {
    cur.newLearned += 1;
    if (qid != null && !cur.newLearnedIds.includes(qid)) {
      cur.newLearnedIds.push(qid);
    }
  }
  if (wasCorrect) cur.correct += 1;
  state.srsDailyLog[key] = cur;
}

function getOrBuildTodaySrsState(scopeKey = getScopeKey()) {
  if (!state.srsTodayByScope || typeof state.srsTodayByScope !== 'object') {
    state.srsTodayByScope = {};
  }
  const todayKey = getLocalDayKey();
  const startToday = getStartOfDayMs(0);
  const endToday = getEndOfDayMs(0);
  let rec = state.srsTodayByScope[scopeKey];

  if (!rec || rec.date !== todayKey || !Array.isArray(rec.questionIds)) {
    rec = { date: todayKey, questionIds: [], results: {} };
    const pool = getPoolForScopeKey(scopeKey);
    const doneToday = [];
    for (const q of pool) {
      const c = state.srs && state.srs[q.id];
      if (c && typeof c.lastReview === 'number' && c.lastReview >= startToday) {
        doneToday.push({ id: q.id, ts: c.lastReview, isOk: c.due > endToday });
      }
    }
    doneToday.sort((a, b) => a.ts - b.ts);
    for (const item of doneToday) {
      rec.questionIds.push(item.id);
      rec.results[item.id] = item.isOk ? 'ok' : 'err';
    }
    state.srsTodayByScope[scopeKey] = rec;
  }

  const seen = new Set();
  rec.questionIds = rec.questionIds
    .map((id) => Number(id))
    .filter((n) => {
      if (!QUESTION_BY_ID.has(n) || seen.has(n)) return false;
      seen.add(n);
      return true;
    });
  if (!rec.results || typeof rec.results !== 'object') rec.results = {};
  return rec;
}

function recordTodaySrsOutcome(qid, isCorrect, scopeKey = getScopeKey()) {
  const rec = getOrBuildTodaySrsState(scopeKey);
  if (!rec.questionIds.includes(qid)) {
    rec.questionIds.push(qid);
  }
  rec.results[qid] = isCorrect ? 'ok' : 'err';
  return rec;
}

function syncSrsFromNormalAnswer(q, origIdx) {
  if (!q) return;
  if (!state.srs || typeof state.srs !== 'object') state.srs = {};
  const now = Date.now();
  const existing = state.srs[q.id] || null;
  const plan = getSrsPlanForQuestion(q);
  const isCorrect = origIdx === q.correct;

  if (!isCorrect) {
    state.srs[q.id] = computeSrsNext(existing, false, plan, now);
    state.srs[q.id].due = now;
    recordSrsDailyLog(!existing, false, q.id);
    recordTodaySrsOutcome(q.id, false);
  } else if (!existing || existing.due <= getEndOfDayMs(0)) {
    state.srs[q.id] = computeSrsNext(existing, true, plan, now);
    recordSrsDailyLog(!existing, true, q.id);
    recordTodaySrsOutcome(q.id, true);
  }
}

function getPoolForScopeKey(scopeKey) {
  if (!scopeKey || scopeKey === 'all') return ALL_QUESTIONS;
  const parts = parseScopeKey(scopeKey);
  if (parts.length === 0) return getScopedQuestions();
  if (parts.length === 1) return getQuestionsForScope(parts[0]);
  const set = new Set(parts);
  return ALL_QUESTIONS.filter((q) => (q.exams || []).some((e) => set.has(e)));
}

function buildMultiExamSchedule(scopeKey, pool, todayLog) {
  const parsed = parseScopeKey(scopeKey);
  const scopeIds = parsed.length > 0 ? parsed : getMyExamsSorted().map((e) => e.scopeId);
  if (scopeIds.length <= 1) return null;

  const scopeIdx = new Map(EXAM_SCOPES.map((s, i) => [s.id, i]));
  const rawEntries = scopeIds.map((sid) => {
    const plan = getSingleScopePlan(sid);
    const gradeCfg = GRADE_CONFIGS[plan.targetGrade] || GRADE_CONFIGS['2'];
    const daysLeft = getDaysUntilExam(plan.examDate);
    const hasExam = daysLeft != null && daysLeft >= 0 && Boolean(plan.examDate);
    const isPast = daysLeft != null && daysLeft < 0;
    return {
      scopeId: sid,
      plan,
      gradeCfg,
      targetR: gradeCfg.retention || 0.88,
      examDate: plan.examDate,
      daysLeft,
      hasExam,
      isPast,
      bufferDays: plan.bufferDays,
      lastNewDay: hasExam ? Math.max(0, daysLeft - plan.bufferDays) : null,
      startDay: 0,
      uniqueNewIds: [],
      newLearnedToday: 0,
      effectiveStudyDays: 14,
      dailyNewTarget: 0,
      todayNewCount: 0,
    };
  });

  const nonPast = rawEntries.filter((e) => !e.isPast);
  const activeEntries = nonPast.length > 0 ? nonPast : rawEntries;
  activeEntries.sort((a, b) => {
    const da = a.hasExam ? a.daysLeft : a.isPast ? 1e7 + a.daysLeft : 1e6;
    const db = b.hasExam ? b.daysLeft : b.isPast ? 1e7 + b.daysLeft : 1e6;
    if (da !== db) return da - db;
    return (scopeIdx.get(a.scopeId) ?? 99) - (scopeIdx.get(b.scopeId) ?? 99);
  });

  // Deduplicate unseen cards chronologically: each unseen card belongs to its earliest active exam
  const claimedNew = new Set();
  for (const q of pool) {
    if (state.srs[q.id]) continue;
    const qExams = Array.isArray(q.exams) ? q.exams : [];
    const owner = activeEntries.find((ex) => qExams.includes(ex.scopeId));
    if (owner && !claimedNew.has(q.id)) {
      claimedNew.add(q.id);
      owner.uniqueNewIds.push(q.id);
    }
  }

  // Attribute today's newly learned cards to their earliest active exam (deduplicated)
  const startToday = getStartOfDayMs(0);
  const newTodaySet =
    Array.isArray(todayLog.newLearnedIds) && todayLog.newLearnedIds.length > 0
      ? new Set(todayLog.newLearnedIds)
      : null;
  const claimedLearned = new Set();
  for (const q of pool) {
    let wasNewToday = false;
    if (newTodaySet) {
      wasNewToday = newTodaySet.has(q.id);
    } else if (todayLog.newLearned > 0) {
      const c = state.srs && state.srs[q.id];
      wasNewToday = Boolean(c && typeof c.lastReview === 'number' && c.lastReview >= startToday && (c.reps || 0) <= 1);
    }
    if (!wasNewToday || claimedLearned.has(q.id)) continue;
    const qExams = Array.isArray(q.exams) ? q.exams : [];
    const owner = activeEntries.find((ex) => qExams.includes(ex.scopeId));
    if (owner) {
      claimedLearned.add(q.id);
      owner.newLearnedToday += 1;
    }
  }

  // Chronological pacing per exam: later exams start after earlier finished exams unless a tighter window needs an earlier start
  const COMFORTABLE_NEW_PER_DAY = 35;
  for (let i = 0; i < activeEntries.length; i++) {
    const ex = activeEntries[i];
    let startDay = 0;
    for (let j = 0; j < i; j++) {
      const prev = activeEntries[j];
      if (!prev.hasExam) continue;
      if (ex.hasExam) {
        if (prev.daysLeft < ex.lastNewDay) {
          startDay = Math.max(startDay, prev.daysLeft + 1);
        }
      } else {
        startDay = Math.max(startDay, prev.daysLeft + 1);
      }
    }
    if (ex.hasExam && ex.uniqueNewIds.length > 0) {
      const availDays = Math.max(1, ex.lastNewDay - startDay + 1);
      if (ex.uniqueNewIds.length / availDays > COMFORTABLE_NEW_PER_DAY) {
        const neededDays = Math.ceil(ex.uniqueNewIds.length / COMFORTABLE_NEW_PER_DAY);
        startDay = Math.max(0, ex.lastNewDay - neededDays + 1);
      }
    }
    ex.startDay = startDay;
    if (startDay === 0) {
      ex.effectiveStudyDays = ex.hasExam ? Math.max(1, ex.daysLeft - ex.bufferDays) : 14;
      ex.dailyNewTarget =
        ex.uniqueNewIds.length > 0
          ? Math.max(1, Math.ceil((ex.uniqueNewIds.length + ex.newLearnedToday) / ex.effectiveStudyDays))
          : 0;
      ex.todayNewCount = Math.max(
        0,
        Math.min(ex.uniqueNewIds.length, ex.dailyNewTarget - ex.newLearnedToday)
      );
    } else {
      ex.effectiveStudyDays = ex.hasExam ? Math.max(1, ex.lastNewDay - startDay + 1) : 14;
      ex.dailyNewTarget =
        ex.uniqueNewIds.length > 0
          ? Math.max(1, Math.ceil(ex.uniqueNewIds.length / ex.effectiveStudyDays))
          : 0;
      ex.todayNewCount = 0;
    }
  }

  return activeEntries;
}

function computeSrsScopeSummary(scopeKeyOverride = null) {
  seedSrsFromExistingAnswers();
  const effectiveKey = scopeKeyOverride || getScopeKey();
  const pool = scopeKeyOverride ? getPoolForScopeKey(scopeKeyOverride) : getScopedQuestions();
  const plan = getSrsPlan(effectiveKey);
  const gradeCfg = GRADE_CONFIGS[plan.targetGrade] || GRADE_CONFIGS['2'];
  const daysLeft = getDaysUntilExam(plan.examDate);
  const hasUpcomingExam = daysLeft != null && daysLeft >= 0 && Boolean(plan.examDate);
  const endToday = getEndOfDayMs(0);
  const todayLog = getTodaySrsLog();
  const examSchedule = buildMultiExamSchedule(effectiveKey, pool, todayLog);
  const isMultiExam = Boolean(examSchedule && examSchedule.length > 1);

  const dueIds = [];
  const aheadIds = [];
  const newIds = [];
  let learningCount = 0;
  let reviewCount = 0;
  let examReadyCount = 0;
  let expectedRecallSum = 0;
  let studiedRecallSum = 0;
  let studiedCount = 0;
  let targetMinPctSum = 0;

  const forecast = [0, 0, 0, 0, 0, 0, 0];
  const dayStarts = Array.from({ length: 8 }, (_, i) => getStartOfDayMs(i));
  const aheadHorizon = getEndOfDayMs(3);

  for (const q of pool) {
    const qExams = Array.isArray(q.exams) ? q.exams : [];
    const cardExam = isMultiExam
      ? examSchedule.find((ex) => qExams.includes(ex.scopeId)) || null
      : null;
    const cardDaysLeft = cardExam ? cardExam.daysLeft : daysLeft;
    const cardTargetR = cardExam ? cardExam.targetR : gradeCfg.retention;
    const cardMinPct = cardExam ? cardExam.gradeCfg.minPct : gradeCfg.minPct;
    targetMinPctSum += cardMinPct;

    const card = state.srs[q.id];
    if (!card) {
      newIds.push(q.id);
      expectedRecallSum += 0.2; // 1-in-5 MC guess baseline
      continue;
    }

    studiedCount++;
    const isLearning = card.state === 'learning' || card.state === 'relearning' || card.due <= endToday;
    if (card.state === 'learning' || card.state === 'relearning') learningCount++;
    else reviewCount++;

    if (card.due <= endToday) {
      dueIds.push({ id: q.id, due: card.due, lapses: card.lapses || 0 });
      forecast[0]++;
    } else {
      if (card.due <= aheadHorizon) {
        aheadIds.push({ id: q.id, due: card.due });
      }
      for (let d = 1; d < 7; d++) {
        if (card.due >= dayStarts[d] && card.due < dayStarts[d + 1]) {
          forecast[d]++;
          break;
        }
      }
    }

    const elapsedToExam =
      cardDaysLeft != null && cardDaysLeft > 0
        ? Math.max(0, (dayStarts[0] + cardDaysLeft * MS_PER_DAY - (card.lastReview || Date.now())) / MS_PER_DAY)
        : Math.max(0, (Date.now() - (card.lastReview || Date.now())) / MS_PER_DAY);
    const recallAtExam =
      card.state === 'relearning' || card.state === 'learning'
        ? 0.35
        : Math.min(0.98, srsRetrievability(elapsedToExam, card.stability));

    expectedRecallSum += recallAtExam;
    studiedRecallSum += recallAtExam;
    if (!isLearning && recallAtExam >= cardTargetR) {
      examReadyCount++;
    }
  }

  // Sort due cards: most lapsed / earliest due first; ahead cards earliest due first
  dueIds.sort((a, b) => b.lapses - a.lapses || a.due - b.due);
  aheadIds.sort((a, b) => a.due - b.due);
  const sortedDueIds = dueIds.map((x) => x.id);
  const sortedAheadIds = aheadIds.map((x) => x.id);

  // Calculate today's new-card quota per scope (so learning in one exam never zeroes out another exam)
  const startToday = getStartOfDayMs(0);
  let newLearnedInScope = 0;
  if (Array.isArray(todayLog.newLearnedIds) && todayLog.newLearnedIds.length > 0) {
    const newTodaySet = new Set(todayLog.newLearnedIds);
    for (const q of pool) {
      if (newTodaySet.has(q.id)) newLearnedInScope++;
    }
  } else if (todayLog.newLearned > 0) {
    // Legacy fallback for cards learned earlier today before per-ID tracking
    for (const q of pool) {
      const c = state.srs && state.srs[q.id];
      if (c && typeof c.lastReview === 'number' && c.lastReview >= startToday && (c.reps || 0) <= 1) {
        newLearnedInScope++;
      }
    }
    newLearnedInScope = Math.min(todayLog.newLearned, newLearnedInScope);
  }

  const bufferDays = plan.bufferDays;
  const effectiveStudyDays =
    hasUpcomingExam ? Math.max(1, daysLeft - bufferDays) : 14;
  const totalNewRemaining = newIds.length;
  let autoDailyNew;
  let dailyNewTarget;
  let todayNewIds;
  if (isMultiExam) {
    const activeToday = examSchedule.filter((ex) => ex.startDay === 0);
    autoDailyNew = activeToday.reduce((acc, ex) => acc + ex.dailyNewTarget, 0);
    dailyNewTarget = autoDailyNew;
    todayNewIds = [];
    for (const ex of activeToday) {
      if (ex.todayNewCount > 0) {
        todayNewIds.push(...ex.uniqueNewIds.slice(0, ex.todayNewCount));
      }
    }
  } else {
    autoDailyNew =
      totalNewRemaining > 0
        ? Math.max(1, Math.ceil((totalNewRemaining + newLearnedInScope) / effectiveStudyDays))
        : 0;
    dailyNewTarget =
      plan.newLimit === 'auto'
        ? autoDailyNew
        : Math.max(0, parseInt(plan.newLimit, 10) || 25);
    const newRemainingToday = Math.max(0, Math.min(totalNewRemaining, dailyNewTarget - newLearnedInScope));
    todayNewIds = newIds.slice(0, newRemainingToday);
  }

  // Feasibility & realistic grade projection
  const totalPool = pool.length;
  const expectedExamPct = totalPool ? Math.round((expectedRecallSum / totalPool) * 100) : 0;
  const studiedExamPct = studiedCount ? Math.round((studiedRecallSum / studiedCount) * 100) : 0;
  const targetMinPct = totalPool ? Math.round(targetMinPctSum / totalPool) : gradeCfg.minPct;

  const daysAvailableBeforeExam = hasUpcomingExam ? Math.max(0, daysLeft) : 14;
  const daysNeededForNew =
    totalNewRemaining > 0 && dailyNewTarget > 0
      ? Math.ceil(totalNewRemaining / dailyNewTarget)
      : 0;
  const finishDateObj = new Date();
  finishDateObj.setDate(finishDateObj.getDate() + Math.max(0, daysNeededForNew));
  const finishDateDE = formatIsoDateDE(getLocalDayKey(finishDateObj));
  const realBufferDays =
    hasUpcomingExam ? daysLeft - daysNeededForNew : null;

  // How many new questions can still be covered before exam day at current daily limit?
  const maxCoverableNew =
    plan.newLimit === 'auto'
      ? totalNewRemaining
      : Math.min(totalNewRemaining, daysAvailableBeforeExam * dailyNewTarget);
  const uncoveredNew = Math.max(0, totalNewRemaining - maxCoverableNew);

  // Realism penalty if pace required is extreme (> 70 new/day) or exam is imminent
  let effectiveRetention = gradeCfg.retention;
  if (plan.newLimit === 'auto' && autoDailyNew > 75) {
    effectiveRetention = Math.max(0.62, effectiveRetention - 0.12);
  } else if (plan.newLimit === 'auto' && autoDailyNew > 55) {
    effectiveRetention = Math.max(0.68, effectiveRetention - 0.06);
  }
  const projectedExamPct = totalPool
    ? Math.round((((totalPool - uncoveredNew) * effectiveRetention + uncoveredNew * 0.2) / totalPool) * 100)
    : 0;

  // Determine highest realistic grade for the projected score / workload
  let recommendedGrade = '4';
  for (const g of ['1', '2', '3', '4']) {
    const cfg = GRADE_CONFIGS[g];
    if (projectedExamPct >= cfg.minPct) {
      recommendedGrade = g;
      break;
    }
  }
  const needsGradeAdjustment = Number(recommendedGrade) > Number(plan.targetGrade);

  return {
    pool,
    totalPool,
    plan,
    gradeCfg,
    daysLeft,
    bufferDays,
    effectiveStudyDays,
    todayLog,
    dueIds: sortedDueIds,
    aheadIds: sortedAheadIds,
    newIds,
    todayNewIds,
    dailyNewTarget,
    autoDailyNew,
    daysNeededForNew,
    finishDateDE,
    realBufferDays,
    uncoveredNew,
    projectedExamPct,
    recommendedGrade,
    needsGradeAdjustment,
    learningCount,
    reviewCount,
    examReadyCount,
    studiedCount,
    expectedExamPct,
    studiedExamPct,
    targetMinPct,
    examSchedule,
    isMultiExam,
    forecast,
    remainingTodayTotal: sortedDueIds.length + todayNewIds.length,
  };
}

function updatePlanDueBadge() {}

function getAutopilotContext() {
  const myExams = getMyExamsSorted();
  const upcomingExams = myExams.filter((e) => {
    const d = getDaysUntilExam(e.examDate);
    return d == null || d >= 0;
  });
  const activeExams = upcomingExams.length > 0 ? upcomingExams : myExams;

  let focusExam = activeExams[0] || { scopeId: 'allg', examDate: '', bufferDays: 7, targetGrade: '2' };
  let focusSummary = computeSrsScopeSummary(focusExam.scopeId);

  // If the earliest upcoming exam has 0 due & 0 unseen new questions left, automatically advance focus to the next exam
  if (focusSummary.dueIds.length === 0 && focusSummary.newIds.length === 0 && activeExams.length > 1) {
    for (let i = 1; i < activeExams.length; i++) {
      const cand = activeExams[i];
      const cs = computeSrsScopeSummary(cand.scopeId);
      if (cs.dueIds.length > 0 || cs.newIds.length > 0) {
        focusExam = cand;
        focusSummary = cs;
        break;
      }
    }
  }

  // Also include any due reviews from other active exams so already-started modules stay fresh
  const focusDueSet = new Set(focusSummary.dueIds);
  const extraDueIds = [];
  for (const ex of activeExams) {
    if (ex.scopeId === focusExam.scopeId) continue;
    const exSum = computeSrsScopeSummary(ex.scopeId);
    for (const id of exSum.dueIds) {
      if (!focusDueSet.has(id)) {
        focusDueSet.add(id);
        extraDueIds.push(id);
      }
    }
  }

  const focusScope = EXAM_SCOPE_MAP.get(focusExam.scopeId) || EXAM_SCOPES[0];
  const followingExams = activeExams.filter((e) => e.scopeId !== focusExam.scopeId);
  return {
    myExams,
    activeExams,
    focusExam,
    focusScope,
    focusSummary,
    extraDueIds,
    followingExams,
  };
}

function renderLearnView() {
  if (!els.viewLearn) return;
  syncMyExamsToGlobalState({ persist: false });
  renderExamScopeLists();
  updateScopeLabels();
  const ap = getAutopilotContext();
  const { myExams, focusExam, focusScope, extraDueIds, followingExams } = ap;
  let s = ap.focusSummary;

  if (s.plan.autoAdjustGrade && s.needsGradeAdjustment) {
    focusExam.targetGrade = s.recommendedGrade;
    syncMyExamsToGlobalState();
    s = computeSrsScopeSummary(focusExam.scopeId);
    showToast(`Wunschnote automatisch auf ${GRADE_CONFIGS[s.plan.targetGrade].label} angepasst.`);
  }
  const { plan, gradeCfg, daysLeft } = s;

  // Header badge: focus exam countdown
  if (els.planCountdownBadge) {
    if (daysLeft == null) {
      els.planCountdownBadge.textContent = `${myExams.length} ${myExams.length === 1 ? 'Klausur' : 'Klausuren'}`;
    } else if (daysLeft > 1) {
      els.planCountdownBadge.textContent = `Noch ${daysLeft} Tage`;
    } else if (daysLeft === 1) {
      els.planCountdownBadge.textContent = 'Morgen Klausur';
    } else if (daysLeft === 0) {
      els.planCountdownBadge.textContent = 'Heute Klausur';
    } else {
      els.planCountdownBadge.textContent = `Vor ${Math.abs(daysLeft)} Tagen`;
    }
  }

  // Summary text on collapsible editor
  if (els.planSettingsSummaryTxt) {
    const names = myExams
      .map((e) => {
        const sc = EXAM_SCOPE_MAP.get(e.scopeId);
        const nm = sc ? (sc.id === 'allg' ? 'Allg. Pharma' : sc.pill) : e.scopeId;
        return e.examDate ? `${nm} (${formatIsoDateDE(e.examDate).slice(0, 6)})` : nm;
      })
      .join(' · ');
    els.planSettingsSummaryTxt.textContent = `Klausuren anpassen: ${names}`;
  }

  const anyAutoGrade = myExams.some((e) => Boolean(state.srsPlanByScope?.[e.scopeId]?.autoAdjustGrade));
  if (els.planAutoGrade) els.planAutoGrade.checked = anyAutoGrade;

  // Render ONE single Autopilot row
  if (els.planExamRows) {
    els.planExamRows.innerHTML = '';
    const todayRec = getOrBuildTodaySrsState(focusExam.scopeId);
    const totalDueIds = [...s.dueIds, ...extraDueIds];
    const remainingTotal = totalDueIds.length + s.todayNewIds.length;
    const remainingSet = new Set([...totalDueIds, ...s.todayNewIds]);
    let doneTodayUnique = 0;
    let errTodayUnique = 0;
    for (const id of todayRec.questionIds) {
      if (todayRec.results[id] === 'ok' && !remainingSet.has(id)) doneTodayUnique++;
      else if (todayRec.results[id] === 'err') errTodayUnique++;
    }
    const hasRunningSrs = Boolean(
      srsSession &&
        srsSession.date === getLocalDayKey() &&
        Array.isArray(srsSession.queue) &&
        srsSession.queue.length > 0
    );
    let totalTodayPlan = doneTodayUnique + remainingTotal;
    let doneForDisplay = doneTodayUnique;
    let errForDisplay = errTodayUnique;
    if (hasRunningSrs) {
      const qSet = new Set(srsSession.queue);
      const res = srsSession.results || {};
      totalTodayPlan = srsSession.initialQueue.length;
      doneForDisplay = 0;
      errForDisplay = 0;
      for (const id of srsSession.initialQueue) {
        if (!qSet.has(id) || res[id] === 'ok') doneForDisplay++;
        else if (res[id] === 'err') errForDisplay++;
      }
    }
    const okPct = totalTodayPlan ? (doneForDisplay / totalTodayPlan) * 100 : 100;
    const errPct = totalTodayPlan ? (errForDisplay / totalTodayPlan) * 100 : 0;

    const row = document.createElement('div');
    row.className = 'chapter-row' + (hasRunningSrs ? ' is-current' : '');

    const top = document.createElement('div');
    top.className = 'chapter-row-top';

    const nameEl = document.createElement('div');
    nameEl.className = 'chapter-name';
    const titlePrefix = remainingTotal === 0 && !hasRunningSrs ? 'Tagesziel geschafft' : 'Tagesziel heute';
    const dateLbl = plan.examDate ? formatIsoDateDE(plan.examDate) : 'Kein Termin';
    const datePill = document.createElement('span');
    datePill.className = 'plan-exam-date-pill';
    datePill.textContent = `· Fokus: ${focusScope.id === 'allg' ? 'Allg. Pharma' : focusScope.pill} (${dateLbl})`;
    nameEl.append(document.createTextNode(`${titlePrefix} `), datePill);

    const metaEl = document.createElement('div');
    metaEl.className = 'chapter-meta';
    const estPart =
      remainingTotal > 0
        ? ` · ${formatEstTimeShort(remainingTotal, {
            includeRetries: true,
            newCount: s.todayNewIds.length,
            reviewCount: totalDueIds.length,
            targetRetention: gradeCfg.retention,
          })}`
        : '';
    const gradeShort = gradeCfg.label.split(' (')[0];
    const isAheadOrDone = (remainingTotal === 0 && !hasRunningSrs) || Boolean(hasRunningSrs && srsSession?.endless);
    const donePart = isAheadOrDone ? `${doneForDisplay} heute erledigt` : `${doneForDisplay}/${totalTodayPlan} erledigt`;
    metaEl.textContent = `${donePart}${estPart} · Ziel ${gradeShort}`;

    top.append(nameEl, metaEl);

    const bar = document.createElement('div');
    bar.className = 'dual-bar';
    const fillOk = document.createElement('div');
    fillOk.className = 'dual-bar-ok';
    fillOk.style.width = `${okPct}%`;
    const fillErr = document.createElement('div');
    fillErr.className = 'dual-bar-err';
    fillErr.style.width = `${errPct}%`;
    bar.append(fillOk, fillErr);

    const actions = document.createElement('div');
    actions.className = 'chapter-actions autopilot-actions';

    const btnStart = document.createElement('button');
    btnStart.type = 'button';
    if (hasRunningSrs) {
      btnStart.textContent = 'Fortsetzen';
      btnStart.className = 'btn btn-sm btn-primary';
    } else if (remainingTotal > 0) {
      btnStart.textContent = doneForDisplay > 0 ? 'Fortsetzen' : 'Heute lernen';
      btnStart.className = 'btn btn-sm btn-primary';
    } else {
      const hasAheadPool = s.newIds.length > 0 || s.aheadIds.length > 0 || s.totalPool > 0 || followingExams.length > 0;
      btnStart.textContent = 'Vorauslernen';
      btnStart.className = 'btn btn-sm';
      btnStart.disabled = !hasAheadPool;
    }
    btnStart.addEventListener('click', async () => {
      if (getScopeKey() !== focusExam.scopeId) {
        const ok = await applyExamScopesChange([focusExam.scopeId], true);
        if (ok === false) return;
      }
      await startSrsSession('all');
    });
    actions.appendChild(btnStart);

    if (followingExams.length > 0) {
      const nextEl = document.createElement('span');
      nextEl.className = 'autopilot-next';
      const nextTxt = followingExams
        .map((e) => {
          const sc = EXAM_SCOPE_MAP.get(e.scopeId);
          const nm = sc ? (sc.id === 'allg' ? 'Allg. Pharma' : sc.pill) : e.scopeId;
          return e.examDate ? `${nm} (${formatIsoDateDE(e.examDate).slice(0, 6)})` : nm;
        })
        .join(', ');
      nextEl.textContent = `Danach automatisch: ${nextTxt}`;
      actions.appendChild(nextEl);
    }

    row.append(top, bar, actions);
    els.planExamRows.appendChild(row);
  }

  // Render chronological editor rows inside #myExamsEditor
  if (els.myExamsEditor) {
    els.myExamsEditor.innerHTML = '';
    const usedIds = new Set(myExams.map((e) => e.scopeId));
    const frag = document.createDocumentFragment();
    const calSvg = '<svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';

    myExams.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'my-exam-row';

      // 1. Exam selector
      const selExam = document.createElement('select');
      selExam.className = 'plan-select';
      selExam.setAttribute('aria-label', 'Klausur auswählen');
      for (const sc of EXAM_SCOPES) {
        if (usedIds.has(sc.id) && sc.id !== item.scopeId) continue;
        const opt = document.createElement('option');
        opt.value = sc.id;
        opt.textContent = sc.label;
        if (sc.id === item.scopeId) opt.selected = true;
        selExam.appendChild(opt);
      }
      selExam.addEventListener('change', () => {
        const nextId = selExam.value;
        const def = DEFAULT_EXAM_DATES[nextId] || null;
        const savedForNext = state.srsPlanByScope?.[nextId];
        item.scopeId = nextId;
        item.examDate =
          savedForNext && typeof savedForNext.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(savedForNext.examDate)
            ? savedForNext.examDate
            : def
              ? def.date
              : '';
        syncMyExamsToGlobalState();
        renderLearnView();
      });

      // 2. Date input (TT.MM.JJJJ + native picker)
      const dateWrap = document.createElement('div');
      dateWrap.className = 'plan-date-wrap';
      const inpText = document.createElement('input');
      inpText.type = 'text';
      inpText.className = 'plan-date-input';
      inpText.placeholder = 'TT.MM.JJJJ';
      inpText.inputMode = 'numeric';
      inpText.maxLength = 10;
      inpText.autocomplete = 'off';
      inpText.value = formatIsoDateDE(item.examDate || '');
      inpText.setAttribute('aria-label', 'Klausurtermin');

      const btnCal = document.createElement('button');
      btnCal.type = 'button';
      btnCal.className = 'plan-date-picker-btn';
      btnCal.title = 'Kalender öffnen';
      btnCal.setAttribute('aria-label', 'Kalender öffnen');
      btnCal.innerHTML = calSvg;

      const inpNative = document.createElement('input');
      inpNative.type = 'date';
      inpNative.className = 'plan-date-native';
      inpNative.tabIndex = -1;
      inpNative.setAttribute('aria-hidden', 'true');
      inpNative.value = item.examDate || '';

      btnCal.addEventListener('click', () => {
        if (typeof inpNative.showPicker === 'function') {
          try {
            inpNative.showPicker();
            return;
          } catch (_) {}
        }
        inpNative.focus();
        inpNative.click();
      });
      inpNative.addEventListener('change', () => {
        item.examDate = inpNative.value || '';
        syncMyExamsToGlobalState();
        renderLearnView();
      });
      const commitDate = () => {
        const parsed = parseDateDEtoIso(inpText.value);
        if (parsed === null) {
          showToast('Bitte Datum als TT.MM.JJJJ eingeben (z. B. 19.01.2027).');
          inpText.value = formatIsoDateDE(item.examDate || '');
          return;
        }
        item.examDate = parsed;
        syncMyExamsToGlobalState();
        renderLearnView();
      };
      inpText.addEventListener('change', commitDate);
      inpText.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitDate();
          inpText.blur();
        }
      });
      dateWrap.append(inpText, btnCal, inpNative);

      // 3. Buffer selector
      const selBuf = document.createElement('select');
      selBuf.className = 'plan-select';
      selBuf.setAttribute('aria-label', 'Puffer vor Klausur');
      for (const [val, lbl] of [
        [0, '0 Tage'],
        [2, '2 Tage'],
        [4, '4 Tage'],
        [7, '7 Tage'],
        [10, '10 Tage'],
        [14, '14 Tage'],
      ]) {
        const opt = document.createElement('option');
        opt.value = String(val);
        opt.textContent = lbl;
        if (Number(item.bufferDays) === val) opt.selected = true;
        selBuf.appendChild(opt);
      }
      selBuf.addEventListener('change', () => {
        item.bufferDays = Number(selBuf.value) || 0;
        syncMyExamsToGlobalState();
        renderLearnView();
      });

      // 4. Target grade selector
      const selGrade = document.createElement('select');
      selGrade.className = 'plan-select';
      selGrade.setAttribute('aria-label', 'Wunschnote');
      for (const g of ['1', '2', '3', '4']) {
        const cfg = GRADE_CONFIGS[g];
        const opt = document.createElement('option');
        opt.value = g;
        opt.textContent = `Note ${g} (≥${cfg.minPct}%)`;
        if (item.targetGrade === g) opt.selected = true;
        selGrade.appendChild(opt);
      }
      selGrade.addEventListener('change', () => {
        item.targetGrade = selGrade.value;
        syncMyExamsToGlobalState();
        renderLearnView();
      });

      // 5. Remove button
      const btnRem = document.createElement('button');
      btnRem.type = 'button';
      btnRem.className = 'btn btn-sm btn-danger-outline my-exam-remove';
      btnRem.textContent = '✕';
      btnRem.title = 'Klausur entfernen';
      btnRem.setAttribute('aria-label', 'Klausur entfernen');
      btnRem.disabled = myExams.length <= 1;
      btnRem.addEventListener('click', () => {
        if (state.myExams.length <= 1) return;
        state.myExams = state.myExams.filter((e) => e.scopeId !== item.scopeId);
        syncMyExamsToGlobalState();
        renderLearnView();
      });

      row.append(selExam, dateWrap, selBuf, selGrade, btnRem);
      frag.appendChild(row);
    });

    els.myExamsEditor.appendChild(frag);
    if (els.btnAddMyExam) {
      els.btnAddMyExam.disabled = myExams.length >= EXAM_SCOPES.length;
    }
  }

  // Realism & Grade-Adjustment Advisor (for current Autopilot focus exam)
  const summaries = [{ item: focusExam, sc: focusScope, s }];
  if (els.planAdvisor && els.planAdvisorText && els.planAdvisorActions) {
    els.planAdvisorActions.innerHTML = '';
    const hasTightBuffer = daysLeft != null && daysLeft > 0 && plan.bufferDays >= daysLeft && s.newIds.length > 0;
    const hasShortfall = s.uncoveredNew > 0;
    const hasHeavyPace = plan.newLimit === 'auto' && s.autoDailyNew > 55;

    if (s.needsGradeAdjustment || hasShortfall || hasTightBuffer || hasHeavyPace) {
      els.planAdvisor.hidden = false;
      els.planAdvisor.className = 'plan-advisor is-warn';
      const recCfg = GRADE_CONFIGS[s.recommendedGrade];
      const msgs = [];
      if (hasShortfall) {
        msgs.push(
          `Bei max. ${s.dailyNewTarget} neuen/Tag bleiben bis zur Klausur noch ${s.uncoveredNew} Fragen ungesehen (realistisch ca. ${s.projectedExamPct} %).`
        );
      } else if (hasTightBuffer) {
        msgs.push(
          `Es sind nur noch ${daysLeft} Tage bis zur Klausur – ein Puffer von ${plan.bufferDays} Tagen lässt keine Tage mehr für neue Fragen.`
        );
      } else if (hasHeavyPace) {
        msgs.push(
          `Straffes Pensum: ~${s.autoDailyNew} neue Fragen/Tag (+ Wiederholungen) für ${gradeCfg.label} mit ${plan.bufferDays} Tagen Puffer.`
        );
      }
      if (s.needsGradeAdjustment) {
        msgs.push(`Realistisch erreichbar: ${recCfg.label}.`);
      }
      els.planAdvisorText.textContent = `⚠️ ${msgs.join(' ')}`;

      if (s.needsGradeAdjustment) {
        const btnGrade = document.createElement('button');
        btnGrade.type = 'button';
        btnGrade.className = 'btn btn-sm btn-primary';
        btnGrade.textContent = `Auf ${recCfg.label.split(' (')[0]} anpassen`;
        btnGrade.addEventListener('click', () => {
          if (summaries[0]?.item) {
            summaries[0].item.targetGrade = s.recommendedGrade;
            syncMyExamsToGlobalState();
          } else {
            saveSrsPlanPatch({ targetGrade: s.recommendedGrade });
          }
          renderLearnView();
          showToast(`Wunschnote angepasst auf ${recCfg.label}.`);
        });
        els.planAdvisorActions.appendChild(btnGrade);
      }
      if (hasShortfall && plan.newLimit !== 'auto') {
        const btnAuto = document.createElement('button');
        btnAuto.type = 'button';
        btnAuto.className = 'btn btn-sm';
        btnAuto.textContent = 'Auto-Pensum';
        btnAuto.addEventListener('click', () => {
          saveSrsPlanPatch({ newLimit: 'auto' });
          renderLearnView();
          showToast('Automatisches Tagespensum aktiviert.');
        });
        els.planAdvisorActions.appendChild(btnAuto);
      }
      if (hasTightBuffer) {
        const safeBuf = Math.max(0, Math.min(2, daysLeft - 1));
        const btnBuf = document.createElement('button');
        btnBuf.type = 'button';
        btnBuf.className = 'btn btn-sm';
        btnBuf.textContent = `Puffer auf ${safeBuf} Tage`;
        btnBuf.addEventListener('click', () => {
          if (summaries[0]?.item) {
            summaries[0].item.bufferDays = safeBuf;
            syncMyExamsToGlobalState();
          } else {
            saveSrsPlanPatch({ bufferDays: safeBuf });
          }
          renderLearnView();
          showToast(`Puffer auf ${safeBuf} Tage angepasst.`);
        });
        els.planAdvisorActions.appendChild(btnBuf);
      }
    } else {
      els.planAdvisor.hidden = true;
    }
  }

  updatePlanDueBadge();
  renderSessionsList();
}

function niceAxisScale(maxVal, targetTicks = 4, allowDecimal = false) {
  const safeMax = allowDecimal ? Math.max(0.1, maxVal) : Math.max(1, maxVal);
  const rawStep = safeMax / targetTicks;
  const pow = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / pow;
  let stepMul = 1;
  if (norm <= 1) stepMul = 1;
  else if (norm <= 2) stepMul = 2;
  else if (norm <= 2.5) stepMul = 2.5;
  else if (norm <= 5) stepMul = 5;
  else stepMul = 10;
  let step = stepMul * pow;
  if (!allowDecimal && step < 1) step = 1;
  const top = Math.max(step, Math.ceil(safeMax / step - 1e-9) * step);
  const decimals = step < 1 ? Math.min(2, Math.max(1, -Math.floor(Math.log10(step)) + (stepMul === 2.5 ? 1 : 0))) : 0;
  const factor = Math.pow(10, decimals);
  const ticks = [];
  for (let v = 0; v <= top + step * 1e-4; v += step) {
    ticks.push(Math.round(v * factor) / factor);
  }
  return { top: Math.round(top * factor) / factor, ticks, decimals };
}

function formatHoursDE(hours) {
  return formatDurationSec(Math.max(0, Number(hours) || 0) * 3600);
}

function fsrsFuzzRange(rawInterval) {
  if (rawInterval < 2.5) {
    const rounded = Math.max(1, Math.round(rawInterval));
    return [rounded, rounded];
  }
  let delta = 1.0;
  delta += 0.15 * Math.min(rawInterval - 2.5, 4.5);
  if (rawInterval > 7.0) delta += 0.1 * Math.min(rawInterval - 7.0, 13.0);
  if (rawInterval > 20.0) delta += 0.05 * (rawInterval - 20.0);
  const minIvl = Math.max(2, Math.round(rawInterval - delta));
  const maxIvl = Math.max(minIvl, Math.round(rawInterval + delta));
  return [minIvl, maxIvl];
}

function simulateSrsForecast(s, rangeOpt = 'exam') {
  const {
    pool,
    plan,
    gradeCfg,
    daysLeft,
    bufferDays,
    dailyNewTarget,
    newIds,
    todayNewIds,
    examSchedule,
    isMultiExam,
  } = s;
  const startToday = getStartOfDayMs(0);
  const endToday = getEndOfDayMs(0);
  const hasExam = daysLeft != null && daysLeft >= 0 && Boolean(plan.examDate);
  const examDays = hasExam ? Math.min(730, Math.max(1, daysLeft)) : 90;

  let horizonDays;
  if (rangeOpt === '30') horizonDays = 30;
  else if (rangeOpt === '90') horizonDays = 90;
  else horizonDays = examDays;
  horizonDays = Math.max(1, Math.min(730, horizonDays));

  // Day-indexed queues for fast O(reviews) deterministic FSRS-6 forward simulation
  const dayQueues = Array.from({ length: horizonDays + 1 }, () => []);
  const daily = Array.from({ length: horizonDays + 1 }, () => ({
    mature: 0,
    young: 0,
    relearn: 0,
    newCards: 0,
  }));

  for (const q of pool) {
    const c = state.srs[q.id];
    if (!c) continue;
    const dueOffset = c.due <= endToday
      ? 0
      : Math.max(0, Math.floor((c.due - startToday) / MS_PER_DAY));
    if (dueOffset <= horizonDays) {
      dayQueues[dueOffset].push({
        stability: Math.max(0.1, c.stability || FSRS6_W[0]),
        difficulty: fsrsClampD(c.difficulty || fsrsInitD(3)),
        reps: c.reps || 0,
        lapses: c.lapses || 0,
        interval: c.interval || 0,
        lastReview: c.lastReview || startToday,
        state: c.state || 'review',
        exams: Array.isArray(q.exams) ? q.exams : [],
      });
    }
  }

  const defaultTargetR = gradeCfg.retention || 0.88;
  // First-contact error rate applies only to unseen new questions; review lapses use per-card FSRS-6 (1 - R)
  const newErrorRate = Math.max(0.05, Math.min(0.45, getPersonalErrorRate(DEFAULT_ERROR_RATE)));
  let lapseAcc = 0;
  let newErrAcc = 0;
  let fracAcc = 0;
  let remNew = newIds.length;
  const lastNewDay = hasExam ? Math.max(0, examDays - bufferDays) : horizonDays;
  let simReviewChecks = 0;
  let simReviewLapses = 0;

  const simExamStates = isMultiExam
    ? examSchedule.map((ex) => ({
        ...ex,
        remNew: ex.uniqueNewIds.length,
        nextIdx: 0,
      }))
    : null;

  const resolveCardExamParams = (cardExams, d) => {
    if (!isMultiExam || !Array.isArray(cardExams) || cardExams.length === 0) {
      return {
        targetR: defaultTargetR,
        simDaysLeft: hasExam ? Math.max(0, examDays - d) : null,
      };
    }
    let fallbackR = defaultTargetR;
    for (let i = 0; i < examSchedule.length; i++) {
      const ex = examSchedule[i];
      if (!cardExams.includes(ex.scopeId)) continue;
      fallbackR = ex.targetR;
      if (ex.hasExam && ex.daysLeft >= d) {
        return {
          targetR: ex.targetR,
          simDaysLeft: Math.max(0, ex.daysLeft - d),
        };
      }
    }
    return { targetR: fallbackR, simDaysLeft: null };
  };

  // Anki-style load-balanced FSRS-6 fuzzing prevents artificial resonance waves and exam-eve pileups
  const pickFuzzedInterval = (d, nextS, simDaysLeft, cardTargetR = defaultTargetR) => {
    const rawInt = Math.max(1, srsIntervalForRetention(nextS, cardTargetR));
    let minIvl;
    let maxIvl;
    if (rawInt < 2.5) {
      const lo = Math.max(1, Math.floor(rawInt));
      const hi = Math.max(lo, Math.ceil(rawInt));
      if (lo === hi) {
        minIvl = lo;
        maxIvl = lo;
      } else {
        fracAcc += rawInt - lo;
        if (fracAcc >= 1) {
          fracAcc -= 1;
          minIvl = hi;
          maxIvl = hi;
        } else {
          minIvl = lo;
          maxIvl = lo;
        }
      }
    } else {
      [minIvl, maxIvl] = fsrsFuzzRange(rawInt);
    }

    if (simDaysLeft != null && simDaysLeft >= 2) {
      const rAtExam = srsRetrievability(simDaysLeft, nextS);
      if (rAtExam < cardTargetR) {
        const examCap = Math.max(1, simDaysLeft - 1);
        maxIvl = Math.min(maxIvl, examCap);
        minIvl = Math.min(minIvl, maxIvl);
      }
    }

    if (minIvl === maxIvl) return minIvl;
    const remHorizon = horizonDays - d;
    if (rawInt > remHorizon) return Math.round(rawInt);

    const searchMax = Math.min(maxIvl, remHorizon);
    if (searchMax <= minIvl) return minIvl;

    let bestIvl = Math.min(searchMax, Math.max(minIvl, Math.round(rawInt)));
    let bestScore = Infinity;
    for (let ivl = minIvl; ivl <= searchMax; ivl++) {
      const load = dayQueues[d + ivl].length;
      const distPenalty = Math.abs(ivl - rawInt) * 0.25;
      const score = load + distPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestIvl = ivl;
      }
    }
    return bestIvl;
  };

  const scheduleIntroducedCards = (d, simNow, takenCards) => {
    const take = takenCards.length;
    if (take <= 0) return;
    daily[d].newCards += take;
    newErrAcc += take * newErrorRate;
    const failCount = Math.min(take, Math.floor(newErrAcc));
    newErrAcc -= failCount;
    const passCount = take - failCount;

    // Passed new cards: FSRS-6 S0(Good) & D0(Good)
    if (passCount > 0) {
      const goodS = FSRS6_W[2];
      const goodD = Number(fsrsInitD(3).toFixed(2));
      for (let k = 0; k < passCount; k++) {
        const cardExams = takenCards[k];
        const { targetR: cardR, simDaysLeft: cardDaysLeft } = resolveCardExamParams(cardExams, d);
        const goodInt = pickFuzzedInterval(d, goodS, cardDaysLeft, cardR);
        const nextDay = d + goodInt;
        if (nextDay <= horizonDays) {
          dayQueues[nextDay].push({
            stability: Number(goodS.toFixed(2)),
            difficulty: goodD,
            reps: 1,
            lapses: 0,
            interval: goodInt,
            lastReview: simNow,
            state: 'review',
            exams: cardExams,
          });
        }
      }
    }

    // Failed new cards: already counted in newCards today; graduate via short-term stability
    if (failCount > 0) {
      const failS = fsrsShortTermStability(FSRS6_W[0], 3);
      const failD = Number(fsrsInitD(1).toFixed(2));
      for (let k = 0; k < failCount; k++) {
        const cardExams = takenCards[passCount + k];
        const { targetR: cardR, simDaysLeft: cardDaysLeft } = resolveCardExamParams(cardExams, d);
        const failInt = pickFuzzedInterval(d, failS, cardDaysLeft, cardR);
        const nextDay = d + failInt;
        if (nextDay <= horizonDays) {
          dayQueues[nextDay].push({
            stability: Number(failS.toFixed(2)),
            difficulty: failD,
            reps: 1,
            lapses: 1,
            interval: failInt,
            lastReview: simNow,
            state: 'review',
            exams: cardExams,
          });
        }
      }
    }
  };

  for (let d = 0; d <= horizonDays; d++) {
    const simNow = startToday + d * MS_PER_DAY + 12 * 3600000;

    // 1. Process scheduled reviews due on day d
    const dueToday = dayQueues[d];
    for (let i = 0; i < dueToday.length; i++) {
      const card = dueToday[i];
      const { targetR: cardR, simDaysLeft: cardDaysLeft } = resolveCardExamParams(card.exams, d);
      const prevS = Math.max(0.1, card.stability || FSRS6_W[0]);
      const prevD = fsrsClampD(card.difficulty || fsrsInitD(3));
      const elapsedFromTs = (simNow - (card.lastReview || startToday)) / MS_PER_DAY;
      const elapsed = Math.max(0, Number.isFinite(elapsedFromTs) ? elapsedFromTs : card.interval || 1);

      // Cards already in learning/relearning need one same-day pass to graduate back into review
      if (card.state === 'learning' || card.state === 'relearning') {
        daily[d].relearn += 1;
        const nextD = fsrsNextD(prevD, 3);
        const nextS =
          elapsed < 1
            ? fsrsShortTermStability(prevS, 3)
            : fsrsNextRecallStability(nextD, prevS, srsRetrievability(elapsed, prevS), 3);
        const intDays = pickFuzzedInterval(d, nextS, cardDaysLeft, cardR);
        const nextDay = d + intDays;
        if (nextDay <= horizonDays) {
          dayQueues[nextDay].push({
            stability: Number(nextS.toFixed(2)),
            difficulty: Number(nextD.toFixed(2)),
            reps: (card.reps || 0) + 1,
            lapses: card.lapses || 0,
            interval: intDays,
            lastReview: simNow,
            state: 'review',
            exams: card.exams,
          });
        }
        continue;
      }

      const effElapsed = Math.max(0.5, elapsed || card.interval || 1);
      const R = srsRetrievability(effElapsed, prevS);
      const pFail = Math.max(0.01, Math.min(0.85, 1 - R));
      simReviewChecks += 1;
      lapseAcc += pFail;
      const isLapse = lapseAcc >= 1;
      if (isLapse) {
        lapseAcc -= 1;
        simReviewLapses += 1;
        // Count each lapsed card once in relearn (no double-counting same-day retry in bar height)
        daily[d].relearn += 1;
        const nextD = fsrsNextD(prevD, 1);
        const forgetS = fsrsNextForgetStability(nextD, prevS, R);
        const relearnPassS = fsrsShortTermStability(forgetS, 3);
        const intDays = pickFuzzedInterval(d, relearnPassS, cardDaysLeft, cardR);
        const nextDay = d + intDays;
        if (nextDay <= horizonDays) {
          dayQueues[nextDay].push({
            stability: Number(relearnPassS.toFixed(2)),
            difficulty: Number(nextD.toFixed(2)),
            reps: (card.reps || 0) + 1,
            lapses: (card.lapses || 0) + 1,
            interval: intDays,
            lastReview: simNow,
            state: 'review',
            exams: card.exams,
          });
        }
        continue;
      }

      if ((card.interval || 0) >= 21) daily[d].mature += 1;
      else daily[d].young += 1;

      const nextD = fsrsNextD(prevD, 3);
      const nextS = fsrsNextRecallStability(nextD, prevS, R, 3);
      const intDays = pickFuzzedInterval(d, nextS, cardDaysLeft, cardR);
      const nextDay = d + intDays;
      if (nextDay <= horizonDays) {
        dayQueues[nextDay].push({
          stability: Number(nextS.toFixed(2)),
          difficulty: Number(nextD.toFixed(2)),
          reps: (card.reps || 0) + 1,
          lapses: card.lapses || 0,
          interval: intDays,
          lastReview: simNow,
          state: 'review',
          exams: card.exams,
        });
      }
    }

    // 2. Introduce planned new cards per exam (chronological multi-exam pacing) or single-exam
    if (isMultiExam && simExamStates) {
      for (let ei = 0; ei < simExamStates.length; ei++) {
        const ex = simExamStates[ei];
        const endNewDay = ex.hasExam ? ex.lastNewDay : horizonDays;
        if (d < ex.startDay || d > endNewDay || ex.remNew <= 0 || ex.dailyNewTarget <= 0) continue;
        const want = d === 0 && ex.startDay === 0 ? ex.todayNewCount : ex.dailyNewTarget;
        const take = Math.min(ex.remNew, want);
        if (take <= 0) continue;
        ex.remNew -= take;
        const takenCards = [];
        for (let k = 0; k < take; k++) {
          const qid = ex.uniqueNewIds[ex.nextIdx++];
          const q = QUESTION_BY_ID.get(qid);
          takenCards.push(q && Array.isArray(q.exams) && q.exams.length > 0 ? q.exams : [ex.scopeId]);
        }
        scheduleIntroducedCards(d, simNow, takenCards);
      }
    } else if (d <= lastNewDay && remNew > 0 && dailyNewTarget > 0) {
      const take = d === 0 ? Math.min(remNew, todayNewIds.length) : Math.min(remNew, dailyNewTarget);
      if (take > 0) {
        remNew -= take;
        const takenCards = Array.from({ length: take }, () => []);
        scheduleIntroducedCards(d, simNow, takenCards);
      }
    }
  }

  // True daily bars up to 120 days; only for > 4 months group by week using daily average (never inflated multi-day sums)
  const secByType = getPaceSecondsByType();
  const binSize = horizonDays <= 120 ? 1 : 7;
  const bins = [];
  let cumulative = 0;
  let cumulativeSec = 0;
  let totalDays = horizonDays + 1;
  let activeDays = 0;
  let totalReviews = 0;
  let totalSec = 0;

  for (let d = 0; d <= horizonDays; d++) {
    const tot = daily[d].mature + daily[d].young + daily[d].relearn + daily[d].newCards;
    if (tot > 0) activeDays++;
    totalReviews += tot;
    totalSec +=
      daily[d].mature * secByType.mature +
      daily[d].young * secByType.young +
      daily[d].relearn * secByType.relearn +
      daily[d].newCards * secByType.newCards;
  }

  for (let startD = 0; startD <= horizonDays; startD += binSize) {
    const endD = Math.min(horizonDays, startD + binSize - 1);
    const spanDays = Math.max(1, endD - startD + 1);
    let matureSum = 0;
    let youngSum = 0;
    let relearnSum = 0;
    let newCardsSum = 0;
    for (let d = startD; d <= endD; d++) {
      matureSum += daily[d].mature;
      youngSum += daily[d].young;
      relearnSum += daily[d].relearn;
      newCardsSum += daily[d].newCards;
    }
    const sumTotal = matureSum + youngSum + relearnSum + newCardsSum;
    const sumSec =
      matureSum * secByType.mature +
      youngSum * secByType.young +
      relearnSum * secByType.relearn +
      newCardsSum * secByType.newCards;
    cumulative += sumTotal;
    cumulativeSec += sumSec;
    const mature = binSize === 1 ? matureSum : matureSum / spanDays;
    const young = binSize === 1 ? youngSum : youngSum / spanDays;
    const relearn = binSize === 1 ? relearnSum : relearnSum / spanDays;
    const newCards = binSize === 1 ? newCardsSum : newCardsSum / spanDays;
    const total = binSize === 1 ? sumTotal : sumTotal / spanDays;
    const totalBinSec = binSize === 1 ? sumSec : sumSec / spanDays;
    const dtStart = new Date(startToday + startD * MS_PER_DAY);
    const dtEnd = new Date(startToday + endD * MS_PER_DAY);
    const fmt = (dt) =>
      `${String(dt.getDate()).padStart(2, '0')}.${String(dt.getMonth() + 1).padStart(2, '0')}.${String(dt.getFullYear()).slice(-2)}`;
    bins.push({
      startD,
      endD,
      mature,
      young,
      relearn,
      newCards,
      total,
      totalSec: totalBinSec,
      cumulative,
      cumulativeSec,
      dateLabel: startD === endD ? fmt(dtStart) : `${fmt(dtStart)} – ${fmt(dtEnd)} (Ø/Tag)`,
    });
  }

  const reviewLapseRate =
    simReviewChecks > 0 ? simReviewLapses / simReviewChecks : Math.max(0.02, 1 - defaultTargetR);

  return {
    bins,
    binSize,
    horizonDays,
    examDays,
    hasExam,
    totalDays,
    activeDays,
    totalReviews,
    totalSec,
    secByType,
    reviewLapseRate,
    newErrorRate,
    bufferDays,
  };
}

const FORECAST_ICON_REPS = '<svg class="pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>';
const FORECAST_ICON_TIME = '<svg class="pill-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>';

function renderPlanAnalytics(summaryArg = null) {
  const s = summaryArg || computeSrsScopeSummary();
  const { plan, daysLeft } = s;
  const hasExam = daysLeft != null && daysLeft >= 0 && Boolean(plan.examDate);

  if (els.fcExamRangeLabel) {
    const examRadioWrap = els.fcExamRangeLabel.closest('label');
    if (examRadioWrap) examRadioWrap.hidden = !hasExam;
    if (hasExam) {
      els.fcExamRangeLabel.textContent = 'Klausur';
      examRadioWrap.title = s.isMultiExam
        ? `Bis letzte Klausur (${formatIsoDateDE(plan.examDate)})`
        : `Bis Klausur (${formatIsoDateDE(plan.examDate)})`;
    }
  }
  const activeRange = !hasExam && forecastRange === 'exam' ? '90' : forecastRange;
  if (els.forecastControls) {
    els.forecastControls.querySelectorAll('input[name="fcRange"]').forEach((inp) => {
      inp.checked = inp.value === activeRange;
    });
  }
  if (els.fcTimeMode) {
    els.fcTimeMode.innerHTML = forecastTimeMode
      ? `${FORECAST_ICON_TIME}<span>h</span>`
      : `${FORECAST_ICON_REPS}<span>Wdh</span>`;
    els.fcTimeMode.setAttribute('aria-pressed', forecastTimeMode ? 'true' : 'false');
    const toggleTitle = forecastTimeMode
      ? 'Auf Wiederholungen (Wdh) umschalten'
      : 'Auf Zeit (Stunden) umschalten';
    els.fcTimeMode.title = toggleTitle;
    els.fcTimeMode.setAttribute('aria-label', `${forecastTimeMode ? 'h' : 'Wdh'} – ${toggleTitle}`);
  }

  const sim = simulateSrsForecast(s, forecastRange);
  const secByType = sim.secByType || getPaceSecondsByType();
  const toVal = (count, type = 'newCards') =>
    forecastTimeMode ? (count * (secByType[type] || secByType.newCards)) / 3600 : count;
  const binTotalVal = (b) => (forecastTimeMode ? b.totalSec / 3600 : b.total);
  const binCumVal = (b) => (forecastTimeMode ? b.cumulativeSec / 3600 : b.cumulative);

  if (els.statsForecastTitle) {
    els.statsForecastTitle.textContent = 'Prognose';
  }
  if (els.statsForecastMeta) {
    const unitLbl = forecastTimeMode ? 'Lernstunden' : 'Wiederholungen';
    els.statsForecastMeta.textContent = hasExam && activeRange === 'exam'
      ? `${unitLbl} bis ${formatIsoDateDE(plan.examDate)}`
      : `${unitLbl} pro Tag`;
  }

  if (els.planForecastChart) {
    const W = 760;
    const H = 222;
    const padL = 46;
    const padR = 74;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxBarRaw = Math.max(forecastTimeMode ? 0.1 : 1, ...sim.bins.map((b) => binTotalVal(b)));
    const maxCumRaw = Math.max(
      forecastTimeMode ? 0.1 : 1,
      forecastTimeMode ? sim.totalSec / 3600 : sim.totalReviews
    );
    const leftScale = niceAxisScale(maxBarRaw, 4, forecastTimeMode);
    const rightScale = niceAxisScale(maxCumRaw, 4, forecastTimeMode);

    const n = Math.max(1, sim.bins.length);
    const slotW = plotW / n;
    const barW = Math.max(2.5, Math.min(24, slotW * 0.72));

    const yLeft = (v) => padT + plotH - (v / leftScale.top) * plotH;
    const yRight = (v) => padT + plotH - (v / rightScale.top) * plotH;

    // Cumulative area + line coordinates
    const cumPoints = sim.bins.map((b, i) => {
      const cx = padL + (i + 0.5) * slotW;
      const cy = yRight(binCumVal(b));
      return [cx, cy];
    });
    let cumAreaPath = '';
    let cumLinePath = '';
    if (cumPoints.length > 0) {
      const firstX = padL;
      const lastX = padL + plotW;
      const baseY = padT + plotH;
      const ptsStr = cumPoints.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L ');
      cumLinePath = `M ${firstX.toFixed(1)},${baseY.toFixed(1)} L ${ptsStr} L ${lastX.toFixed(1)},${cumPoints[cumPoints.length - 1][1].toFixed(1)}`;
      cumAreaPath = `${cumLinePath} L ${lastX.toFixed(1)},${baseY.toFixed(1)} Z`;
    }

    // Horizontal gridlines & left/right Y ticks
    let axesSvg = '';
    for (const v of leftScale.ticks) {
      const y = yLeft(v);
      axesSvg += `<line class="anki-grid-line" x1="${padL}" y1="${y.toFixed(1)}" x2="${padL + plotW}" y2="${y.toFixed(1)}" />`;
      axesSvg += `<line class="anki-axis-line" x1="${padL - 4}" y1="${y.toFixed(1)}" x2="${padL}" y2="${y.toFixed(1)}" />`;
      axesSvg += `<text class="anki-axis-tick" x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${v.toLocaleString('de-DE', { maximumFractionDigits: leftScale.decimals })}</text>`;
    }
    for (const v of rightScale.ticks) {
      const y = yRight(v);
      axesSvg += `<line class="anki-axis-line" x1="${padL + plotW}" y1="${y.toFixed(1)}" x2="${padL + plotW + 4}" y2="${y.toFixed(1)}" />`;
      axesSvg += `<text class="anki-axis-tick" x="${padL + plotW + 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="start">${v.toLocaleString('de-DE', { maximumFractionDigits: rightScale.decimals })}</text>`;
    }
    axesSvg += `<line class="anki-axis-line" x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" />`;
    axesSvg += `<line class="anki-axis-line" x1="${padL + plotW}" y1="${padT}" x2="${padL + plotW}" y2="${padT + plotH}" />`;
    axesSvg += `<line class="anki-axis-line" x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" />`;

    const midY = padT + plotH / 2;
    const rightAxisLabel = forecastTimeMode ? 'Aufsummiert (h)' : 'Aufsummiert (Wdh)';
    axesSvg += `<text class="anki-axis-label" x="${W - 14}" y="${midY.toFixed(1)}" text-anchor="middle" transform="rotate(90 ${W - 14} ${midY.toFixed(1)})">${rightAxisLabel}</text>`;

    // X-axis ticks (day offsets / dates from Heute to Klausur)
    const xTickCount = Math.min(7, Math.max(3, Math.floor(plotW / 95)));
    const startToday = getStartOfDayMs(0);
    const monthNames = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    let xTicksSvg = '';
    let prevLbl = '';
    for (let t = 0; t <= xTickCount; t++) {
      const frac = t / xTickCount;
      const dayOff = Math.round(frac * sim.horizonDays);
      const x = padL + frac * plotW;
      const dt = new Date(startToday + dayOff * MS_PER_DAY);
      const ddMm = `${String(dt.getDate()).padStart(2, '0')}.${String(dt.getMonth() + 1).padStart(2, '0')}.`;
      let lbl;
      if (t === 0) {
        lbl = 'Heute';
      } else if (t === xTickCount && hasExam && sim.horizonDays === sim.examDays) {
        lbl = ddMm;
      } else if (sim.horizonDays <= 45) {
        lbl = `+${dayOff}d`;
      } else if (sim.horizonDays <= 150) {
        lbl = ddMm;
      } else {
        const monLbl = `${monthNames[dt.getMonth()]} ${String(dt.getFullYear()).slice(-2)}`;
        lbl = monLbl === prevLbl ? ddMm : monLbl;
      }
      prevLbl = lbl;
      xTicksSvg += `<line class="anki-axis-line" x1="${x.toFixed(1)}" y1="${padT + plotH}" x2="${x.toFixed(1)}" y2="${padT + plotH + 4}" />`;
      xTicksSvg += `<text class="anki-axis-tick" x="${x.toFixed(1)}" y="${padT + plotH + 18}" text-anchor="${t === 0 ? 'start' : t === xTickCount ? 'end' : 'middle'}">${lbl}</text>`;
    }

    // Stacked bars
    let barsSvg = '';
    sim.bins.forEach((b, i) => {
      const slotX = padL + i * slotW;
      const bx = slotX + (slotW - barW) / 2;
      let curBottom = padT + plotH;
      const segs = [
        { cls: 'anki-bar-mature', val: toVal(b.mature, 'mature') },
        { cls: 'anki-bar-young', val: toVal(b.young, 'young') },
        { cls: 'anki-bar-relearn', val: toVal(b.relearn, 'relearn') },
        { cls: 'anki-bar-new', val: toVal(b.newCards, 'newCards') },
      ];
      let rects = `<rect class="anki-bar-hit" x="${slotX.toFixed(1)}" y="${padT}" width="${slotW.toFixed(1)}" height="${plotH}" />`;
      for (const seg of segs) {
        if (seg.val <= 0) continue;
        const h = Math.max(1.2, (seg.val / leftScale.top) * plotH);
        const y = Math.max(padT, curBottom - h);
        const actualH = curBottom - y;
        if (actualH > 0) {
          rects += `<rect class="${seg.cls}" x="${bx.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${actualH.toFixed(1)}" rx="1.2" />`;
          curBottom = y;
        }
      }
      barsSvg += `<g class="anki-bar-group" data-bin="${i}">${rects}</g>`;
    });

    const selectedScopes = Array.isArray(state.examScopes) ? state.examScopes : [];
    const selectedScopeSet = selectedScopes.length > 0 ? new Set(selectedScopes) : null;
    const examMarkersByDate = new Map();
    for (const exam of getMyExamsSorted()) {
      if (selectedScopeSet && !selectedScopeSet.has(exam.scopeId)) continue;
      const days = getDaysUntilExam(exam.examDate);
      if (days == null || days < 0 || days > sim.horizonDays) continue;
      const scope = EXAM_SCOPE_MAP.get(exam.scopeId);
      const label = scope ? (scope.id === 'allg' ? 'Allg.' : scope.pill) : exam.scopeId;
      const marker = examMarkersByDate.get(exam.examDate) || {
        days,
        labels: [],
      };
      if (!marker.labels.includes(label)) marker.labels.push(label);
      examMarkersByDate.set(exam.examDate, marker);
    }
    if (hasExam && !examMarkersByDate.has(plan.examDate) && sim.examDays <= sim.horizonDays) {
      examMarkersByDate.set(plan.examDate, {
        days: sim.examDays,
        labels: [getScopeSummary().short],
      });
    }
    const examMarkerSvg = [...examMarkersByDate.entries()]
      .map(([date, marker]) => {
        const x = padL + (marker.days / Math.max(1, sim.horizonDays)) * plotW;
        const title = escapeHtml(`Klausur: ${marker.labels.join(' / ')} · ${formatIsoDateDE(date)}`);
        return `<line class="anki-exam-marker" x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${padT + plotH}"><title>${title}</title></line>`;
      })
      .join('');

    els.planForecastChart.innerHTML = `
      <svg class="anki-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Prognose mit Klausurterminen">
        ${axesSvg}
        ${cumAreaPath ? `<path class="anki-cum-area" d="${cumAreaPath}" />` : ''}
        ${cumLinePath ? `<path class="anki-cum-line" d="${cumLinePath}" />` : ''}
        ${barsSvg}
        ${examMarkerSvg}
        ${xTicksSvg}
      </svg>
      <div class="anki-chart-tooltip" hidden></div>
    `;

    const svgEl = els.planForecastChart.querySelector('svg');
    const tipEl = els.planForecastChart.querySelector('.anki-chart-tooltip');
    if (svgEl && tipEl) {
      svgEl.querySelectorAll('.anki-bar-group').forEach((g) => {
        const idx = Number(g.getAttribute('data-bin'));
        const b = sim.bins[idx];
        if (!b) return;
        const showTip = () => {
          const fmtV = (c, type) =>
            forecastTimeMode ? formatHoursDE(toVal(c, type)) : Math.round(c).toLocaleString('de-DE');
          const totalTxt = forecastTimeMode
            ? formatHoursDE(binTotalVal(b))
            : `${Math.round(b.total).toLocaleString('de-DE')} Wdh`;
          const cumTxt = forecastTimeMode
            ? formatHoursDE(binCumVal(b))
            : b.cumulative.toLocaleString('de-DE');
          tipEl.innerHTML =
            `<strong>${b.dateLabel}</strong><br>` +
            `Gesamt: <strong>${totalTxt}</strong> · Aufsummiert: ${cumTxt}<br>` +
            `Reif: ${fmtV(b.mature, 'mature')} · Jung: ${fmtV(b.young, 'young')} · Erneut: ${fmtV(b.relearn, 'relearn')} · Neu: ${fmtV(b.newCards, 'newCards')}`;
          const wrapRect = els.planForecastChart.getBoundingClientRect();
          const gRect = g.getBoundingClientRect();
          const relX = gRect.left + gRect.width / 2 - wrapRect.left;
          const clampedX = Math.max(96, Math.min(wrapRect.width - 96, relX));
          const topBarY = padT + plotH - (binTotalVal(b) / leftScale.top) * plotH;
          const relY = Math.max(36, (topBarY / H) * wrapRect.height);
          tipEl.style.left = `${clampedX}px`;
          tipEl.style.top = `${relY}px`;
          tipEl.hidden = false;
        };
        g.addEventListener('mouseenter', showTip);
        g.addEventListener('click', showTip);
      });
      svgEl.addEventListener('mouseleave', () => {
        tipEl.hidden = true;
      });
    }
  }

  // Compact inline summary KPIs below the chart
  if (els.statsForecastSummary) {
    const totalHours = sim.totalSec / 3600;
    const avgDailyHours = sim.totalDays ? totalHours / sim.totalDays : 0;
    const avgDailyReps = sim.totalDays ? sim.totalReviews / sim.totalDays : 0;
    const avgValue = forecastTimeMode
      ? formatHoursDE(avgDailyHours)
      : Math.round(avgDailyReps).toLocaleString('de-DE');
    const totalValue = forecastTimeMode
      ? formatHoursDE(totalHours)
      : sim.totalReviews.toLocaleString('de-DE');
    const paceValue = `${secByType.young} s / ${secByType.newCards} s`;
    const lapseValue = `${Math.round((sim.reviewLapseRate || 0) * 100)}%`;

    els.statsForecastSummary.innerHTML = `
      <div class="anki-sum-item">
        <strong>${avgValue}</strong>
        <span>Ø pro Tag</span>
      </div>
      <div class="anki-sum-item">
        <strong>${totalValue}</strong>
        <span>${forecastTimeMode ? 'Lernzeit gesamt' : 'Gesamt'}</span>
      </div>
      <div class="anki-sum-item">
        <strong>${paceValue}</strong>
        <span>Dauer (Wdh / Neu)</span>
      </div>
      <div class="anki-sum-item">
        <strong>${lapseValue}</strong>
        <span>Lapse (FSRS-6)</span>
      </div>
    `;
  }
}

function formatDailySrsTitle(scopeKey) {
  const plan = getSrsPlan(scopeKey);
  const gradeCfg = GRADE_CONFIGS[plan.targetGrade] || GRADE_CONFIGS['2'];
  const parts = gradeCfg.label.split(' ');
  return `Tagespensum (${parts[0]} ${parts[1]})`;
}

function getSrsSessionTitle(session) {
  if (!session) return 'Tagespensum';
  if (session.endless) return 'Vorauslernen';
  return formatDailySrsTitle(session.scopeKey || getScopeKey());
}

function saveActiveSrsState() {
  if (!srsSession || !Array.isArray(srsSession.queue) || srsSession.queue.length === 0) {
    if (state.activeSrs) {
      state.activeSrs = null;
      saveState();
    }
    return;
  }
  state.activeSrs = {
    date: srsSession.date || getLocalDayKey(),
    scopeKey: srsSession.scopeKey || getScopeKey(),
    mode: srsSession.mode || 'all',
    endless: Boolean(srsSession.endless),
    baseTarget: Number(srsSession.baseTarget) || 0,
    title: srsSession.title || 'Tagespensum',
    initialQueue: Array.isArray(srsSession.initialQueue) ? [...srsSession.initialQueue] : [...srsSession.queue],
    queue: [...srsSession.queue],
    doneCount: Number(srsSession.doneCount) || 0,
    totalInitial: Number(srsSession.totalInitial) || srsSession.queue.length,
    currentAnswered: Boolean(srsSession.currentAnswered),
    currentOrigIdx: typeof srsSession.currentOrigIdx === 'number' ? srsSession.currentOrigIdx : null,
    lastOutcome: srsSession.lastOutcome || null,
    results: srsSession.results && typeof srsSession.results === 'object' ? { ...srsSession.results } : {},
    struck: srsSession.struck || {},
    stmtMarks: srsSession.stmtMarks || {},
    calcNotes: srsSession.calcNotes || {},
    highlights: srsSession.highlights || {},
  };
  saveState();
}

function clearActiveSrsState({ persist = true } = {}) {
  srsSession = null;
  if (state.activeSrs) {
    state.activeSrs = null;
    if (persist) saveState();
  }
}

function restoreActiveSrs() {
  const saved = state.activeSrs;
  if (!saved || !Array.isArray(saved.queue) || saved.queue.length === 0) {
    return false;
  }
  const todayKey = getLocalDayKey();
  // If the saved queue is from a previous day, discard stale day queue so today starts fresh
  if (saved.date && saved.date !== todayKey) {
    state.activeSrs = null;
    saveState();
    return false;
  }
  const validQueue = saved.queue.map((id) => Number(id)).filter((id) => QUESTION_BY_ID.has(id));
  if (validQueue.length === 0) {
    state.activeSrs = null;
    saveState();
    return false;
  }

  const scopeKey = typeof saved.scopeKey === 'string' ? saved.scopeKey : getScopeKey();
  const todayRec = getOrBuildTodaySrsState(scopeKey);
  const mergedResults = { ...todayRec.results, ...(saved.results && typeof saved.results === 'object' ? saved.results : {}) };

  // Build stable daily initialQueue: keep all of today's reviewed/planned questions + any remaining queue items
  const rawInitial = [];
  const seenInit = new Set();
  const pushInit = (id) => {
    const n = Number(id);
    if (!QUESTION_BY_ID.has(n) || seenInit.has(n)) return;
    seenInit.add(n);
    rawInitial.push(n);
  };
  todayRec.questionIds.forEach(pushInit);
  if (Array.isArray(saved.initialQueue)) saved.initialQueue.forEach(pushInit);
  validQueue.forEach(pushInit);

  todayRec.questionIds = [...rawInitial];
  todayRec.results = { ...mergedResults };

  const queueSet = new Set(validQueue);
  let computedDone = 0;
  for (const id of rawInitial) {
    if (!queueSet.has(id)) computedDone++;
  }

  srsSession = {
    date: todayKey,
    scopeKey,
    mode: typeof saved.mode === 'string' ? saved.mode : 'all',
    endless: Boolean(saved.endless),
    baseTarget: Number(saved.baseTarget) || 0,
    title: Boolean(saved.endless) ? 'Vorauslernen' : formatDailySrsTitle(scopeKey),
    initialQueue: rawInitial,
    queue: validQueue,
    doneCount: Math.max(computedDone, Number(saved.doneCount) || 0),
    totalInitial: rawInitial.length,
    currentAnswered: Boolean(saved.currentAnswered),
    currentOrigIdx: typeof saved.currentOrigIdx === 'number' ? saved.currentOrigIdx : null,
    lastOutcome: saved.lastOutcome && typeof saved.lastOutcome === 'object' ? saved.lastOutcome : null,
    results: mergedResults,
    struck: saved.struck && typeof saved.struck === 'object' ? { ...saved.struck } : {},
    stmtMarks: saved.stmtMarks && typeof saved.stmtMarks === 'object' ? { ...saved.stmtMarks } : {},
    calcNotes: saved.calcNotes && typeof saved.calcNotes === 'object' ? { ...saved.calcNotes } : {},
    highlights: normalizeHighlightsMap(saved.highlights),
  };
  currentIdx = 0;
  clearFreshRound();
  renderActiveChips();
  return true;
}

function pickNextEndlessSrsId(scopeKey, excludeSet = new Set()) {
  const ap = getAutopilotContext();
  // Walk chronologically through configured active exams: focus exam first, then upcoming exams
  const orderedScopes = [ap.focusExam.scopeId, ...ap.followingExams.map((e) => e.scopeId)];
  for (const sid of orderedScopes) {
    const s = computeSrsScopeSummary(sid);
    for (const id of s.newIds) {
      if (!excludeSet.has(id)) return id;
    }
  }
  const todayRec = getOrBuildTodaySrsState(scopeKey);
  const allPool = getPoolForScopeKey(orderedScopes.join(','));
  const notOkToday = allPool
    .filter((q) => state.srs[q.id] && !excludeSet.has(q.id) && todayRec.results[q.id] !== 'ok')
    .sort((a, b) => (state.srs[a.id].due || 0) - (state.srs[b.id].due || 0));
  if (notOkToday.length > 0) return notOkToday[0].id;

  const soonestAny = allPool
    .filter((q) => state.srs[q.id] && !excludeSet.has(q.id))
    .sort((a, b) => (state.srs[a.id].due || 0) - (state.srs[b.id].due || 0));
  return soonestAny.length > 0 ? soonestAny[0].id : null;
}

function enqueueEndlessSrsCard({ prepend = false, extraExclude = [] } = {}) {
  if (!srsSession || !srsSession.endless) return false;
  const scopeKey = srsSession.scopeKey || getScopeKey();
  const exclude = new Set([...srsSession.queue, ...extraExclude]);
  const nextId = pickNextEndlessSrsId(scopeKey, exclude);
  if (nextId == null) return false;

  if (prepend) {
    srsSession.queue.unshift(nextId);
  } else {
    srsSession.queue.push(nextId);
  }

  const todayRec = getOrBuildTodaySrsState(scopeKey);
  if (!todayRec.questionIds.includes(nextId)) {
    todayRec.questionIds.push(nextId);
  }
  if (!srsSession.initialQueue.includes(nextId)) {
    srsSession.initialQueue.push(nextId);
    srsSession.totalInitial = srsSession.initialQueue.length;
  }
  return true;
}

async function startSrsSession(mode = 'all') {
  if (examSession && !(await exitExam())) return;

  const ap = getAutopilotContext();
  const scopeKey = ap.focusExam.scopeId;
  const todayKey = getLocalDayKey();
  const todayRec = getOrBuildTodaySrsState(scopeKey);
  const s = ap.focusSummary;

  // Always include today's full remaining target (focus exam + due reviews from other active exams)
  const remainingToday = [...s.dueIds, ...ap.extraDueIds, ...s.todayNewIds];

  // If user clicks main "Heute lernen / Fortsetzen" while a same-day round is already active, resume seamlessly!
  if (
    mode === 'all' &&
    srsSession &&
    srsSession.date === todayKey &&
    srsSession.scopeKey === scopeKey &&
    Array.isArray(srsSession.queue) &&
    srsSession.queue.length > 0
  ) {
    srsSession.title = getSrsSessionTitle(srsSession);
    saveActiveSrsState();
    currentIdx = 0;
    renderActiveChips();
    switchView('quiz');
    return;
  }

  let addQueue = [];
  let title = formatDailySrsTitle(scopeKey);
  let endless = false;
  let baseTarget = todayRec.questionIds.length;
  if (mode === 'all') {
    if (remainingToday.length > 0) {
      addQueue = remainingToday;
    } else {
      const firstAhead = pickNextEndlessSrsId(scopeKey);
      if (firstAhead != null) {
        addQueue = [firstAhead];
        endless = true;
        title = 'Vorauslernen';
      }
    }
  } else if (mode === 'extra10') {
    addQueue = s.newIds.slice(0, 10);
  } else if (mode === 'ahead') {
    addQueue = s.aheadIds.slice(0, 25);
  }

  if (addQueue.length === 0) {
    showToast('Keine Fragen in dieser Lernplan-Warteschlange.');
    return;
  }

  // Merge new/remaining items into today's persistent daily list so progress & heatmap NEVER reset mid-day
  const existingInitSet = new Set(todayRec.questionIds);
  for (const id of [...remainingToday, ...addQueue]) {
    if (!existingInitSet.has(id)) {
      todayRec.questionIds.push(id);
      existingInitSet.add(id);
    }
  }

  // If a same-day session is already paused and user clicked Extra/Ahead, append to the existing queue!
  let nextQueue;
  if (
    mode !== 'all' &&
    srsSession &&
    srsSession.date === todayKey &&
    srsSession.scopeKey === scopeKey &&
    Array.isArray(srsSession.queue) &&
    srsSession.queue.length > 0
  ) {
    const qSet = new Set(srsSession.queue);
    nextQueue = [...srsSession.queue];
    for (const id of addQueue) {
      if (!qSet.has(id)) {
        nextQueue.push(id);
        qSet.add(id);
      }
    }
  } else {
    nextQueue = [...addQueue];
  }

  // Pause any regular study session so SRS runs cleanly
  if (state.activeSessionId) {
    const prevSess = getActiveSession();
    if (prevSess) prevSess.currentIdx = currentIdx;
    state.activeSessionId = null;
    saveState();
  }
  clearFreshRound();

  const initialQueue = [...todayRec.questionIds];
  const nextQueueSet = new Set(nextQueue);
  let doneCount = 0;
  for (const id of initialQueue) {
    if (!nextQueueSet.has(id) || todayRec.results[id] === 'ok') doneCount++;
  }

  srsSession = {
    date: todayKey,
    scopeKey,
    mode: 'all',
    endless,
    baseTarget,
    title,
    initialQueue,
    queue: nextQueue,
    doneCount,
    totalInitial: initialQueue.length,
    currentAnswered: false,
    currentOrigIdx: null,
    lastOutcome: null,
    results: { ...todayRec.results },
    struck: {},
    stmtMarks: {},
    calcNotes: {},
    highlights: {},
  };
  currentIdx = 0;
  saveActiveSrsState();
  renderActiveChips();
  switchView('quiz');
}

function exitSrsSession({ goToPlan = true } = {}) {
  if (srsSession) {
    if (srsSession.currentAnswered) {
      commitCurrentSrsAnswer();
    }
    if (srsSession.queue.length === 0) {
      clearActiveSrsState();
    } else {
      saveActiveSrsState();
    }
  }
  renderActiveChips();
  updatePlanDueBadge();
  if (goToPlan) {
    switchView('learn');
  } else {
    renderQuestion();
  }
}

function renderSrsBanner() {
  if (!els.srsBanner) return;
  if (!srsSession || examSession) {
    els.srsBanner.hidden = true;
    return;
  }
  srsSession.title = getSrsSessionTitle(srsSession);
  els.srsBanner.hidden = false;
  els.srsBannerTitle.textContent = srsSession.title;
}

function renderSrsRatingBar(q) {
  if (!els.srsNavInfo) return;
  if (!srsSession || examSession || !srsSession.currentAnswered || !srsSession.lastOutcome || !q) {
    els.srsNavInfo.hidden = true;
    els.btnNext.textContent = 'Weiter →';
    return;
  }
  const { isCorrect, nextCard } = srsSession.lastOutcome;
  els.srsNavInfo.className = 'srs-nav-info ' + (isCorrect ? 'is-ok' : 'is-err');
  const mainTxt = isCorrect
    ? `Nächste Wiederholung in ${formatSrsInterval(nextCard.interval)}`
    : 'Kommt in dieser Runde gleich nochmal';
  els.srsNavInfo.textContent = `${mainTxt} (${nextCard.reps}× richtig · ${nextCard.lapses}× falsch)`;
  els.srsNavInfo.hidden = false;

  const isLast = !srsSession.endless && isCorrect && srsSession.queue.length <= 1;
  els.btnNext.textContent = isLast ? 'Runde abschließen ✓' : 'Weiter →';
}

function commitCurrentSrsAnswer() {
  if (!srsSession || !srsSession.currentAnswered) return;
  recordQuestionPace();
  clearTimeout(autoNextTimer);
  const qid = srsSession.queue.shift();
  const isCorrect = Boolean(srsSession.lastOutcome && srsSession.lastOutcome.isCorrect);

  if (!isCorrect && qid != null) {
    const insertPos = Math.min(srsSession.queue.length, 3);
    srsSession.queue.splice(insertPos, 0, qid);
    // In endless mode, pull 1 fresh card ahead of a missed card so it doesn't repeat back-to-back
    if (srsSession.endless && srsSession.queue.length === 1 && srsSession.queue[0] === qid) {
      enqueueEndlessSrsCard({ prepend: true, extraExclude: [qid] });
    }
  } else {
    srsSession.doneCount++;
  }

  srsSession.currentAnswered = false;
  srsSession.currentOrigIdx = null;
  srsSession.lastOutcome = null;
  if (qid != null) {
    delete srsSession.struck[qid];
    delete srsSession.stmtMarks[qid];
    delete srsSession.calcNotes[qid];
    delete srsSession.highlights[qid];
  }
  currentIdx = 0;
}

function advanceSrsQueue() {
  if (!srsSession || !srsSession.currentAnswered) return;
  commitCurrentSrsAnswer();

  if (srsSession.endless && srsSession.queue.length === 0) {
    enqueueEndlessSrsCard();
  }

  updatePlanDueBadge();

  if (srsSession.queue.length === 0) {
    const done = srsSession.doneCount;
    clearActiveSrsState();
    switchView('learn');
    showToast(`Anki-Runde abgeschlossen! ${done} Fragen gelernt.`);
    return;
  }

  saveActiveSrsState();
  renderQuestion();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getActiveSession() {
  if (examSession || srsSession || !state.activeSessionId) return null;
  const sess = (state.sessions || []).find((s) => s.id === state.activeSessionId) || null;
  if (!sess) state.activeSessionId = null;
  return sess;
}

function getSessionQuestions(sess) {
  if (!sess || !Array.isArray(sess.questionIds)) return [];
  return sess.questionIds.map((id) => QUESTION_BY_ID.get(id)).filter(Boolean);
}

function computeSessionStats(sess) {
  const qs = getSessionQuestions(sess);
  const total = qs.length;
  let answered = 0;
  let ok = 0;
  let err = 0;
  const wrongIds = [];
  for (const q of qs) {
    const a = sess.answers[q.id];
    if (a !== undefined) {
      answered++;
      if (a === q.correct) ok++;
      else {
        err++;
        wrongIds.push(q.id);
      }
    }
  }
  const pct = answered ? Math.round((ok / answered) * 100) : 0;
  const isDone = total > 0 && answered >= total;
  return { total, answered, ok, err, pct, isDone, wrongIds };
}

function shortenChapterTitle(ch) {
  const idx = ch.indexOf(' – ');
  return idx > 0 ? ch.slice(0, idx) : ch;
}

function buildSessionTitle({
  chapters = [],
  subtopics = [],
  statuses = [],
  drug = null,
  search = '',
  statusOverride = null,
} = {}) {
  const parts = [];
  if (chapters.length === 1) {
    parts.push(chapters[0]);
  } else if (chapters.length > 1) {
    const shortList = chapters.slice(0, 2).map(shortenChapterTitle);
    parts.push(chapters.length > 2 ? `${shortList.join(', ')} +${chapters.length - 2}` : shortList.join(', '));
  }
  if (subtopics.length === 1 && chapters.length !== 1) {
    parts.push(subtopics[0]);
  } else if (subtopics.length > 0 && chapters.length === 1) {
    parts.push(subtopics.length === 1 ? subtopics[0] : `${subtopics.length} Unterthemen`);
  }
  if (drug) parts.push(`Wirkstoff: ${drug}`);
  if (search) parts.push(`Suche: „${search}“`);

  if (statusOverride) {
    parts.push(statusOverride);
  } else if (statuses.length > 0) {
    const stLabels = statuses.map((st) => {
      if (st === 'UNANSWERED') return 'Offen';
      if (st === 'WRONG') return 'Fehler';
      if (st === 'CORRECT') return 'Richtig';
      if (st === 'MARKED') return 'Markiert';
      if (st === 'UNCERTAIN') return 'Unsicher';
      return st;
    });
    parts.push(stLabels.join(' + '));
  }

  return parts.length > 0 ? parts.join(' · ') : `${getScopeSummary().trigger} · Alle`;
}

function formatSessionDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const timeStr = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return `Heute, ${timeStr}`;
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  const isYest =
    d.getFullYear() === yest.getFullYear() &&
    d.getMonth() === yest.getMonth() &&
    d.getDate() === yest.getDate();
  if (isYest) return `Gestern, ${timeStr}`;
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) + `, ${timeStr}`;
}

function startNewSession({ title, questionIds, filters = null, scopeKey = getScopeKey(), scopeLabel = getScopeSummary().trigger }) {
  const validIds = [...new Set(questionIds)].filter((id) => QUESTION_BY_ID.has(id));
  if (validIds.length === 0) return null;

  const existing = (state.sessions || []).find(
    (s) =>
      s.title === title &&
      Object.keys(s.answers || {}).length === 0 &&
      s.questionIds.length === validIds.length &&
      s.questionIds.every((id, i) => id === validIds[i])
  );

  const nowIso = new Date().toISOString();
  let sess;
  if (existing) {
    existing.updatedAt = nowIso;
    existing.currentIdx = 0;
    state.sessions = [existing, ...state.sessions.filter((s) => s.id !== existing.id)];
    sess = existing;
  } else {
    sess = {
      id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: title || 'Kreuz-Sitzung',
      scopeKey,
      scopeLabel,
      questionIds: validIds,
      answers: {},
      struck: {},
      stmtMarks: {},
      calcNotes: {},
      highlights: {},
      currentIdx: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
      finishedAt: null,
      filters,
    };
    state.sessions = [sess, ...(state.sessions || [])].slice(0, MAX_STUDY_SESSIONS);
  }

  state.activeSessionId = sess.id;
  clearActiveSrsState({ persist: false });
  clearFreshRound();
  currentIdx = 0;
  saveState();
  renderActiveChips();
  renderQuestion();
  return sess;
}

function promoteCurrentViewToSession({ useFreshRound = false } = {}) {
  if (filtered.length === 0) return null;
  const nowIso = new Date().toISOString();
  const filters = {
    chapters: [...selectedChapters],
    subtopics: [...selectedSubtopics],
    statuses: [...selectedStatuses],
    drug: activeDrugFilter || null,
    search: els.search.value.trim() || '',
  };
  const qIds = filtered.map((q) => q.id);
  let answers = {};
  let struck = {};
  let stmtMarks = {};
  let calcNotes = {};
  let highlights = {};

  if (useFreshRound && freshRound) {
    answers = { ...freshRound.answers };
    struck = { ...freshRound.struck };
    stmtMarks = { ...freshRound.stmtMarks };
    calcNotes = { ...(freshRound.calcNotes || {}) };
    highlights = normalizeHighlightsMap(freshRound.highlights);
  } else {
    for (const id of qIds) {
      if (state.answers[id] !== undefined) answers[id] = state.answers[id];
      if (Array.isArray(state.struck[id]) && state.struck[id].length > 0) {
        struck[id] = [...state.struck[id]];
      }
      if (state.stmtMarks[id] && Object.keys(state.stmtMarks[id]).length > 0) {
        stmtMarks[id] = { ...state.stmtMarks[id] };
      }
      if (state.calcNotes && state.calcNotes[id]) {
        calcNotes[id] = state.calcNotes[id];
      }
      if (state.highlights && Array.isArray(state.highlights[id]) && state.highlights[id].length > 0) {
        highlights[id] = state.highlights[id].map((r) => [...r]);
      }
    }
  }

  const sess = {
    id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: buildSessionTitle(filters),
    scopeKey: getScopeKey(),
    scopeLabel: getScopeSummary().trigger,
    questionIds: qIds,
    answers,
    struck,
    stmtMarks,
    calcNotes,
    highlights,
    currentIdx: Math.max(0, Math.min(currentIdx, qIds.length - 1)),
    createdAt: nowIso,
    updatedAt: nowIso,
    finishedAt: null,
    shuffled: listShuffleSeed != null,
    filters,
  };
  const st = computeSessionStats(sess);
  if (st.isDone) sess.finishedAt = nowIso;

  state.sessions = [sess, ...(state.sessions || [])].slice(0, MAX_STUDY_SESSIONS);
  state.activeSessionId = sess.id;
  state.sessionsMigrated = true;
  clearFreshRound();
  saveState();
  renderActiveChips();
  return sess;
}

function adoptLegacyProgressAsSession() {
  if (state.sessionsMigrated || (state.sessions && state.sessions.length > 0)) return false;
  if (examSession || srsSession || getActiveSession() || filtered.length === 0) return false;
  const hasAnyAnswerInView = filtered.some((q) => state.answers[q.id] !== undefined);
  if (!hasAnyAnswerInView) return false;
  const sess = promoteCurrentViewToSession({ useFreshRound: false });
  if (sess) {
    renderSessionBanner();
    return true;
  }
  return false;
}

async function openSession(sessionId) {
  if (examSession && !(await exitExam())) return;
  const sess = (state.sessions || []).find((s) => s.id === sessionId);
  if (!sess) return;
  const qs = getSessionQuestions(sess);
  if (qs.length === 0) {
    showToast('Sitzung enthält keine gültigen Fragen mehr.');
    return;
  }

  sess.updatedAt = new Date().toISOString();
  state.sessions = [sess, ...state.sessions.filter((s) => s.id !== sess.id)];
  state.activeSessionId = sess.id;
  clearActiveSrsState({ persist: false });
  clearFreshRound();
  currentIdx = Math.max(0, Math.min(sess.currentIdx || 0, qs.length - 1));
  saveState();
  renderActiveChips();
  switchView('quiz');
}

function exitActiveSession({ goToSessions = false } = {}) {
  const sess = getActiveSession();
  if (sess) {
    sess.currentIdx = currentIdx;
    sess.updatedAt = new Date().toISOString();
  }
  state.activeSessionId = null;
  clearFreshRound();
  saveState();
  renderActiveChips();
  if (goToSessions) {
    switchView('learn');
    showToast('Sitzung pausiert – unter „Übersicht“ jederzeit fortsetzbar.');
  } else {
    applyFilters();
  }
}

async function renameSession(sessionId) {
  const sess = (state.sessions || []).find((s) => s.id === sessionId);
  if (!sess) return;
  const next = await appPrompt({
    title: 'Sitzung umbenennen',
    message: 'Name der Kreuz-Sitzung:',
    defaultValue: sess.title,
    placeholder: 'Name der Sitzung',
    confirmText: 'Speichern',
  });
  if (next === null) return;
  const trimmed = next.trim();
  if (!trimmed) return;
  sess.title = trimmed;
  sess.updatedAt = new Date().toISOString();
  saveState();
  renderSessionBanner();
  if (activeView === 'learn') renderSessionsList();
  showToast('Sitzung umbenannt.');
}

async function deleteSession(sessionId) {
  const sess = (state.sessions || []).find((s) => s.id === sessionId);
  if (!sess) return;
  const ok = await appConfirm({
    title: 'Sitzung entfernen?',
    message: `Sitzung „${sess.title}“ aus dem Verlauf entfernen?`,
    hint: 'Dein allgemeiner Lernfortschritt bleibt erhalten.',
    confirmText: 'Entfernen',
    danger: true,
  });
  if (!ok) return;
  state.sessions = state.sessions.filter((s) => s.id !== sessionId);
  if (state.activeSessionId === sessionId) {
    state.activeSessionId = null;
  }
  state.sessionsMigrated = true;
  saveState();
  if (activeView === 'learn') renderSessionsList();
  else renderQuestion();
  showToast('Sitzung entfernt.');
}

async function restartSession(sessionId) {
  const sess = (state.sessions || []).find((s) => s.id === sessionId);
  if (!sess) return;
  if (examSession && !(await exitExam())) return;
  const created = startNewSession({
    title: sess.title,
    questionIds: sess.questionIds,
    filters: sess.filters || null,
    scopeKey: sess.scopeKey || getScopeKey(),
    scopeLabel: sess.scopeLabel || getScopeSummary().trigger,
  });
  if (created) {
    switchView('quiz');
    showToast(`Neue Sitzung gestartet (${created.questionIds.length} Fragen).`);
  }
}

async function retryWrongFromSession(sessionId) {
  const sess = (state.sessions || []).find((s) => s.id === sessionId);
  if (!sess) return;
  const stats = computeSessionStats(sess);
  if (stats.wrongIds.length === 0) {
    showToast('Keine Fehler in dieser Sitzung.');
    return;
  }
  if (examSession && !(await exitExam())) return;
  const baseTitle = sess.title.replace(/\s*·\s*(?:Alle|Offen|Fehler)$/i, '');
  const created = startNewSession({
    title: `${baseTitle} · Fehler`,
    questionIds: stats.wrongIds,
    filters: sess.filters || null,
    scopeKey: sess.scopeKey || getScopeKey(),
    scopeLabel: sess.scopeLabel || getScopeSummary().trigger,
  });
  if (created) {
    switchView('quiz');
    showToast(`Fehler-Sitzung gestartet (${stats.wrongIds.length} Fragen).`);
  }
}

function renderSessionBanner() {
  if (!els.sessionBanner) return;
  const sess = getActiveSession();
  if (!sess || examSession) {
    els.sessionBanner.hidden = true;
    return;
  }
  const st = computeSessionStats(sess);
  els.sessionBanner.hidden = false;
  els.sessionBanner.classList.toggle('is-done', st.isDone);
  els.sessionBannerBadge.textContent = st.isDone ? '✓ Fertig' : 'Übung';
  els.sessionBannerBadge.className = st.isDone ? 'badge badge-success' : 'badge badge-study';
  els.sessionBannerTitle.textContent = sess.title;

  if (st.err > 0) {
    els.btnSessionRetryWrong.hidden = false;
    els.btnSessionRetryWrong.textContent = 'Fehler kreuzen';
  } else {
    els.btnSessionRetryWrong.hidden = true;
  }
  if (st.isDone) {
    els.btnSessionExit.textContent = 'Zurück';
    els.btnSessionExit.title = 'Zurück zur Übersicht';
    els.btnSessionExit.setAttribute('aria-label', 'Zurück zur Übersicht');
    els.btnSessionExit.className = 'btn btn-sm';
  } else {
    els.btnSessionExit.innerHTML =
      '<svg class="btn-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4.5" height="16" rx="1.2"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/></svg>';
    els.btnSessionExit.title = 'Pausieren';
    els.btnSessionExit.setAttribute('aria-label', 'Pausieren');
    els.btnSessionExit.className = 'btn btn-sm btn-danger-outline btn-icon-only';
  }
}

function renderSessionsList() {
  if (!els.sessionList) return;
  const allSessions = state.sessions || [];
  const allExamHistory = state.examHistory || [];
  const items = [];

  // 1. Currently running (or un-exited finished) examSimulation
  if (examSession && Array.isArray(examSession.questions) && examSession.questions.length > 0) {
    const isDone = Boolean(examSession.finished);
    items.push({
      kind: 'activeExam',
      type: 'exam',
      isDone,
      pinned: true,
      sortTs: Number.MAX_SAFE_INTEGER,
    });
  }

  // 2. Pending sidebar freshRound (before first answer)
  if (!examSession && !srsSession && !getActiveSession() && freshRound && filtered.length > 0) {
    const pendingSess = {
      id: '__pending_fresh__',
      title: buildSessionTitle({
        chapters: [...selectedChapters],
        subtopics: [...selectedSubtopics],
        statuses: [...selectedStatuses],
        drug: activeDrugFilter || null,
        search: els.search.value.trim() || '',
      }),
      scopeKey: getScopeKey(),
      scopeLabel: getScopeSummary().trigger,
      questionIds: filtered.map((q) => q.id),
      answers: freshRound.answers || {},
      updatedAt: new Date().toISOString(),
    };
    const pendingStats = computeSessionStats(pendingSess);
    if (pendingStats.total > 0) {
      items.push({
        kind: 'study',
        type: 'study',
        sess: pendingSess,
        stats: pendingStats,
        pending: true,
        isDone: false,
        pinned: true,
        sortTs: Number.MAX_SAFE_INTEGER - 1,
      });
    }
  }

  // 3. Saved study sessions
  for (const s of allSessions) {
    const stats = computeSessionStats(s);
    if (stats.total === 0) continue;
    const isCurrent = state.activeSessionId === s.id && !examSession && !srsSession;
    const ts = Date.parse(s.updatedAt || s.createdAt || '') || 0;
    items.push({
      kind: 'study',
      type: 'study',
      sess: s,
      stats,
      pending: false,
      isDone: stats.isDone,
      isCurrent,
      pinned: isCurrent,
      sortTs: ts,
    });
  }

  // 4. Completed exam simulations (history)
  allExamHistory.forEach((h, idx) => {
    const ts = Date.parse(h.date || '') || 0;
    items.push({
      kind: 'examHistory',
      type: 'exam',
      entry: h,
      historyIdx: idx,
      isDone: true,
      pinned: false,
      sortTs: ts,
    });
  });

  // Sort: pinned/active items first, then newest timestamp first
  items.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.sortTs - a.sortTs;
  });

  const hasSavedHistory = allSessions.length > 0 || allExamHistory.length > 0;
  if (els.btnClearSessions) {
    els.btnClearSessions.hidden = !hasSavedHistory;
  }

  if (sessionListFilter !== 'all' && sessionListFilter !== 'active' && sessionListFilter !== 'done') {
    sessionListFilter = 'all';
  }
  const showFilters = items.length > 2 || sessionListFilter !== 'all';
  if (els.sessionFilterTabs) {
    els.sessionFilterTabs.hidden = !showFilters;
    els.sessionFilterTabs.querySelectorAll('button[data-sfilter]').forEach((btn) => {
      btn.classList.toggle('btn-active', btn.dataset.sfilter === sessionListFilter);
    });
  }
  if (els.sessionToolbar) {
    els.sessionToolbar.hidden = !showFilters;
  }

  const visible = items.filter((item) => {
    if (sessionListFilter === 'active') return !item.isDone;
    if (sessionListFilter === 'done') return item.isDone;
    return true;
  });

  els.sessionList.innerHTML = '';
  if (visible.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'session-empty';
    empty.textContent =
      items.length === 0
        ? 'Noch keine Sitzungen. Starte oben mit „+ Neue Sitzung“.'
        : sessionListFilter === 'active'
          ? 'Keine laufenden Sitzungen.'
          : 'Keine fertigen Sitzungen.';
    els.sessionList.appendChild(empty);
    return;
  }

  for (const item of visible) {
    if (item.kind === 'activeExam') {
      const total = examSession.questions.length;
      const answered = Object.keys(examSession.answers).length;
      const row = document.createElement('div');
      row.className = 'chapter-row is-current';

      const top = document.createElement('div');
      top.className = 'chapter-row-top';
      const name = document.createElement('div');
      name.className = 'chapter-name';
      name.textContent = `Klausur (${total} Fragen)`;

      const meta = document.createElement('div');
      meta.className = 'chapter-meta';
      if (examSession.finished) {
        const st = computeExamStats(examSession);
        meta.textContent = `${st.passed ? 'Bestanden' : 'Nicht bestanden'} · ${st.correct}/${st.total} richtig · ${st.pct}% Quote · ⏱ ${formatTime(examSession.elapsedSec)}`;
      } else {
        meta.textContent = `${answered}/${total} beantwortet · ⏱ ${formatTime(examSession.elapsedSec)}`;
      }
      top.append(name, meta);

      const bar = document.createElement('div');
      bar.className = 'dual-bar';
      if (examSession.finished) {
        const st = computeExamStats(examSession);
        const okBar = document.createElement('div');
        okBar.className = 'dual-bar-ok';
        okBar.style.width = `${(st.correct / st.total) * 100}%`;
        const errBar = document.createElement('div');
        errBar.className = 'dual-bar-err';
        errBar.style.width = `${(st.wrong / st.total) * 100}%`;
        bar.append(okBar, errBar);
      } else {
        const progBar = document.createElement('div');
        progBar.className = 'dual-bar-ok';
        progBar.style.width = `${(answered / total) * 100}%`;
        bar.appendChild(progBar);
      }

      const actions = document.createElement('div');
      actions.className = 'chapter-actions';
      const btnResume = document.createElement('button');
      btnResume.type = 'button';
      btnResume.className = 'btn btn-sm btn-primary';
      btnResume.textContent = examSession.finished ? 'Auswertung ansehen' : 'Fortsetzen';
      btnResume.addEventListener('click', () => switchView('quiz'));

      const btnStop = document.createElement('button');
      btnStop.type = 'button';
      btnStop.className = 'btn btn-sm btn-danger-outline';
      btnStop.textContent = 'Beenden';
      btnStop.addEventListener('click', async () => {
        if (await exitExam({ goToLearn: false })) {
          renderSessionsList();
        }
      });

      actions.append(btnResume, btnStop);
      row.append(top, bar, actions);
      els.sessionList.appendChild(row);
      continue;
    }

    if (item.kind === 'examHistory') {
      const h = item.entry;
      const total = Math.max(1, Number(h.total) || 1);
      const ok = Number(h.correct) || 0;
      const err = Math.max(0, total - ok);

      const row = document.createElement('div');
      row.className = 'chapter-row';

      const top = document.createElement('div');
      top.className = 'chapter-row-top';
      const name = document.createElement('div');
      name.className = 'chapter-name';
      name.textContent = h.scopeLabel ? `Klausur · ${h.scopeLabel}` : `Klausur (${total} Fragen)`;

      const meta = document.createElement('div');
      meta.className = 'chapter-meta';
      meta.textContent = `${h.passed ? 'Bestanden' : 'Nicht bestanden'} · ${ok}/${total} richtig · ${h.pct}% Quote · ⏱ ${formatTime(h.elapsedSec || 0)} · ${formatSessionDate(h.date)}`;
      top.append(name, meta);

      const bar = document.createElement('div');
      bar.className = 'dual-bar';
      const okBar = document.createElement('div');
      okBar.className = 'dual-bar-ok';
      okBar.style.width = `${(ok / total) * 100}%`;
      const errBar = document.createElement('div');
      errBar.className = 'dual-bar-err';
      errBar.style.width = `${(err / total) * 100}%`;
      bar.append(okBar, errBar);

      const actions = document.createElement('div');
      actions.className = 'chapter-actions';

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'btn btn-sm btn-danger-outline';
      btnDel.title = 'Eintrag entfernen';
      btnDel.textContent = 'Löschen';
      btnDel.addEventListener('click', () => {
        state.examHistory.splice(item.historyIdx, 1);
        saveState();
        renderSessionsList();
        showToast('Eintrag entfernt.');
      });

      actions.append(btnDel);
      row.append(top, bar, actions);
      els.sessionList.appendChild(row);
      continue;
    }

    // Study session row (identical .chapter-row design to Fortschritt nach Dellas-Kapitel)
    const { sess, stats, pending } = item;
    const row = document.createElement('div');
    const isCurrent = pending || Boolean(item.isCurrent);
    row.className = 'chapter-row' + (isCurrent ? ' is-current' : '');

    const top = document.createElement('div');
    top.className = 'chapter-row-top';

    const name = document.createElement('div');
    name.className = 'chapter-name';
    name.textContent = sess.title;

    const meta = document.createElement('div');
    meta.className = 'chapter-meta';
    const accTxt = stats.answered ? `${stats.pct}% Quote` : 'noch offen';
    meta.textContent = `${stats.answered}/${stats.total} gekreuzt · ${stats.ok} richtig · ${stats.err} falsch · ${accTxt}`;
    top.append(name, meta);

    const bar = document.createElement('div');
    bar.className = 'dual-bar';
    const okBar = document.createElement('div');
    okBar.className = 'dual-bar-ok';
    okBar.style.width = `${(stats.ok / stats.total) * 100}%`;
    const errBar = document.createElement('div');
    errBar.className = 'dual-bar-err';
    errBar.style.width = `${(stats.err / stats.total) * 100}%`;
    bar.append(okBar, errBar);

    const actions = document.createElement('div');
    actions.className = 'chapter-actions';

    const btnOpen = document.createElement('button');
    btnOpen.type = 'button';
    btnOpen.className = 'btn btn-sm btn-primary';
    btnOpen.textContent = stats.isDone ? 'Ansehen' : 'Fortsetzen';
    btnOpen.addEventListener('click', () => {
      if (pending) {
        promoteCurrentViewToSession({ useFreshRound: true });
        switchView('quiz');
      } else {
        openSession(sess.id);
      }
    });

    actions.appendChild(btnOpen);

    if (!pending) {
      const btnErr = document.createElement('button');
      btnErr.type = 'button';
      btnErr.className = 'btn btn-sm';
      btnErr.textContent = 'Fehler kreuzen';
      btnErr.disabled = stats.err === 0;
      btnErr.addEventListener('click', () => retryWrongFromSession(sess.id));

      const btnRestart = document.createElement('button');
      btnRestart.type = 'button';
      btnRestart.className = 'btn btn-sm';
      btnRestart.title = 'Von vorn starten';
      btnRestart.textContent = 'Neu starten';
      btnRestart.addEventListener('click', () => restartSession(sess.id));

      const btnRename = document.createElement('button');
      btnRename.type = 'button';
      btnRename.className = 'btn btn-sm';
      btnRename.title = 'Umbenennen';
      btnRename.textContent = 'Umbenennen';
      btnRename.addEventListener('click', () => renameSession(sess.id));

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'btn btn-sm btn-danger-outline';
      btnDel.title = 'Löschen';
      btnDel.textContent = 'Löschen';
      btnDel.addEventListener('click', () => deleteSession(sess.id));

      actions.append(btnErr, btnRestart, btnRename, btnDel);
    }

    row.append(top, bar, actions);
    els.sessionList.appendChild(row);
  }
}

function getActiveList() {
  if (examSession) {
    if (examSession.finished && examSession.reviewOnlyWrong) {
      return examSession.questions.filter((q) => examSession.answers[q.id] !== q.correct);
    }
    return examSession.questions;
  }
  if (srsSession) {
    return srsSession.queue.map((id) => QUESTION_BY_ID.get(id)).filter(Boolean);
  }
  const activeSess = getActiveSession();
  if (activeSess) return getSessionQuestions(activeSess);
  return filtered;
}

function createFreshRound() {
  return {
    id: Date.now(),
    scopeKey: getScopeKey(),
    answers: {},
    struck: {},
    stmtMarks: {},
    calcNotes: {},
    highlights: {},
  };
}

function saveFreshRoundToSession() {
  try {
    if (freshRound) {
      sessionStorage.setItem(FRESH_ROUND_SESSION_KEY, JSON.stringify(freshRound));
    } else {
      sessionStorage.removeItem(FRESH_ROUND_SESSION_KEY);
    }
  } catch (_) {}
}

function loadFreshRoundFromSession(scopeKey) {
  try {
    const raw = sessionStorage.getItem(FRESH_ROUND_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.scopeKey !== scopeKey) return null;
    return {
      id: typeof parsed.id === 'number' ? parsed.id : Date.now(),
      scopeKey,
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      struck: parsed.struck && typeof parsed.struck === 'object' ? parsed.struck : {},
      stmtMarks: parsed.stmtMarks && typeof parsed.stmtMarks === 'object' ? parsed.stmtMarks : {},
      calcNotes: parsed.calcNotes && typeof parsed.calcNotes === 'object' ? parsed.calcNotes : {},
      highlights: normalizeHighlightsMap(parsed.highlights),
    };
  } catch (_) {
    return null;
  }
}

function clearFreshRound() {
  freshRound = null;
  saveFreshRoundToSession();
}

function getAnswerFor(qid) {
  if (examSession) return examSession.answers[qid];
  if (srsSession) {
    return srsSession.currentAnswered && srsSession.queue[0] === qid ? srsSession.currentOrigIdx : undefined;
  }
  const activeSess = getActiveSession();
  if (activeSess) return activeSess.answers[qid];
  if (freshRound) return freshRound.answers[qid];
  return state.answers[qid];
}

function getStruckFor(qid) {
  if (examSession) return examSession.struck[qid] || [];
  if (srsSession) return srsSession.struck[qid] || [];
  const activeSess = getActiveSession();
  if (activeSess) return activeSess.struck[qid] || [];
  if (freshRound) return freshRound.struck[qid] || [];
  return state.struck[qid] || [];
}

function getStmtMarksFor(qid) {
  if (examSession) return (examSession.stmtMarks && examSession.stmtMarks[qid]) || {};
  if (srsSession) return (srsSession.stmtMarks && srsSession.stmtMarks[qid]) || {};
  const activeSess = getActiveSession();
  if (activeSess) return (activeSess.stmtMarks && activeSess.stmtMarks[qid]) || {};
  if (freshRound) return freshRound.stmtMarks[qid] || {};
  return state.stmtMarks[qid] || {};
}

function getCalcNoteFor(qid) {
  if (examSession) return (examSession.calcNotes && examSession.calcNotes[qid]) || '';
  if (srsSession) return (srsSession.calcNotes && srsSession.calcNotes[qid]) || '';
  const activeSess = getActiveSession();
  if (activeSess) return (activeSess.calcNotes && activeSess.calcNotes[qid]) || '';
  if (freshRound) return (freshRound.calcNotes && freshRound.calcNotes[qid]) || '';
  return (state.calcNotes && state.calcNotes[qid]) || '';
}

function setCalcNoteFor(qid, text) {
  const activeSess = getActiveSession();
  const container = examSession
    ? (examSession.calcNotes || (examSession.calcNotes = {}))
    : srsSession
      ? (srsSession.calcNotes || (srsSession.calcNotes = {}))
      : activeSess
        ? (activeSess.calcNotes || (activeSess.calcNotes = {}))
        : freshRound
          ? (freshRound.calcNotes || (freshRound.calcNotes = {}))
          : (state.calcNotes || (state.calcNotes = {}));
  if (text) container[qid] = text;
  else delete container[qid];
  if (examSession) saveActiveExamState();
  else if (srsSession) saveActiveSrsState();
  else if (activeSess) saveState();
  else if (freshRound) saveFreshRoundToSession();
  else saveState();
}

function getHighlightsFor(qid) {
  const activeSess = getActiveSession();
  const raw = examSession
    ? (examSession.highlights && examSession.highlights[qid])
    : srsSession
      ? (srsSession.highlights && srsSession.highlights[qid])
      : activeSess
        ? (activeSess.highlights && activeSess.highlights[qid])
        : freshRound
          ? (freshRound.highlights && freshRound.highlights[qid])
          : (state.highlights && state.highlights[qid]);
  return Array.isArray(raw) ? raw : [];
}

function setHighlightsFor(qid, ranges) {
  const activeSess = getActiveSession();
  const container = examSession
    ? (examSession.highlights || (examSession.highlights = {}))
    : srsSession
      ? (srsSession.highlights || (srsSession.highlights = {}))
      : activeSess
        ? (activeSess.highlights || (activeSess.highlights = {}))
        : freshRound
          ? (freshRound.highlights || (freshRound.highlights = {}))
          : (state.highlights || (state.highlights = {}));
  const cleaned = normalizeHighlightRanges(ranges);
  if (cleaned.length > 0) container[qid] = cleaned;
  else delete container[qid];
  if (examSession) saveActiveExamState();
  else if (srsSession) saveActiveSrsState();
  else if (activeSess) saveState();
  else if (freshRound) saveFreshRoundToSession();
  else saveState();
}

function isRangeFullyHighlighted(ranges, start, end) {
  for (const [s, e] of ranges) {
    if (s <= start && e >= end) return true;
  }
  return false;
}

function trimRangeWhitespace(start, end, fullText) {
  let s = start;
  let e = end;
  while (s < e && /\s/.test(fullText[s])) s++;
  while (e > s && /\s/.test(fullText[e - 1])) e--;
  return s < e ? [s, e] : null;
}

function toggleHighlightRange(existing, start, end, fullText) {
  const maxLen = fullText.length;
  const norm = normalizeHighlightRanges(existing, maxLen);
  if (isRangeFullyHighlighted(norm, start, end)) {
    const next = [];
    for (const [s, e] of norm) {
      if (e <= start || s >= end) {
        next.push([s, e]);
      } else {
        if (s < start) {
          const left = trimRangeWhitespace(s, start, fullText);
          if (left) next.push(left);
        }
        if (e > end) {
          const right = trimRangeWhitespace(end, e, fullText);
          if (right) next.push(right);
        }
      }
    }
    return normalizeHighlightRanges(next, maxLen);
  }
  return normalizeHighlightRanges([...norm, [start, end]], maxLen);
}

function getSelectionOffsetsInElement(root, sel) {
  if (!root || !sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
  try {
    const range = sel.getRangeAt(0);
    if (!range.intersectsNode(root)) return null;

    const rootRange = document.createRange();
    rootRange.selectNodeContents(root);
    const clamped = range.cloneRange();
    if (clamped.compareBoundaryPoints(Range.START_TO_START, rootRange) < 0) {
      clamped.setStart(rootRange.startContainer, rootRange.startOffset);
    }
    if (clamped.compareBoundaryPoints(Range.END_TO_END, rootRange) > 0) {
      clamped.setEnd(rootRange.endContainer, rootRange.endOffset);
    }
    if (clamped.collapsed) return null;

    const pre = document.createRange();
    pre.selectNodeContents(root);
    pre.setEnd(clamped.startContainer, clamped.startOffset);

    const fullText = root.textContent || '';
    let start = pre.toString().length;
    let end = start + clamped.toString().length;

    while (start < end && /\s/.test(fullText[start])) start++;
    while (end > start && /\s/.test(fullText[end - 1])) end--;
    if (start >= end) return null;
    return [start, end];
  } catch (_) {
    return null;
  }
}

function applyQuestionHighlights(root, ranges) {
  if (!root || !ranges.length) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let offset = 0;
  let node;
  while ((node = walker.nextNode())) {
    const len = node.nodeValue ? node.nodeValue.length : 0;
    if (len > 0) {
      textNodes.push({ node, start: offset, end: offset + len });
      offset += len;
    }
  }

  for (const item of textNodes) {
    const overlapping = [];
    for (let i = 0; i < ranges.length; i++) {
      const [hStart, hEnd] = ranges[i];
      if (hEnd <= item.start || hStart >= item.end) continue;
      overlapping.push({
        idx: i,
        localStart: Math.max(hStart, item.start) - item.start,
        localEnd: Math.min(hEnd, item.end) - item.start,
      });
    }
    if (overlapping.length === 0) continue;

    const parent = item.node.parentNode;
    if (!parent) continue;
    const insideAbbr = Boolean(
      parent instanceof Element && parent.closest('.ph-abbr')
    );
    const text = item.node.nodeValue;
    const frag = document.createDocumentFragment();
    let cursor = 0;

    for (const seg of overlapping) {
      if (seg.localStart > cursor) {
        frag.appendChild(document.createTextNode(text.slice(cursor, seg.localStart)));
      }
      const mark = document.createElement('mark');
      mark.className = 'q-highlight';
      mark.dataset.hlIdx = String(seg.idx);
      if (!insideAbbr) {
        mark.title = 'Klicken zum Entfernen der Markierung';
      }
      mark.textContent = text.slice(seg.localStart, seg.localEnd);
      frag.appendChild(mark);
      cursor = seg.localEnd;
    }
    if (cursor < text.length) {
      frag.appendChild(document.createTextNode(text.slice(cursor)));
    }
    parent.replaceChild(frag, item.node);
  }
}

function renderQuestionText(q) {
  if (!q || !els.qText) return;
  els.qText.innerHTML = formatPharmaHtml(q.text, { glossary: false });
  const fullText = els.qText.textContent || '';
  const ranges = normalizeHighlightRanges(getHighlightsFor(q.id), fullText.length);
  applyQuestionHighlights(els.qText, ranges);
}

let hlTouchBtn = null;
let pendingTouchRange = null;

function hideTouchHighlightBtn() {
  pendingTouchRange = null;
  if (hlTouchBtn) hlTouchBtn.hidden = true;
}

function initQuestionHighlighter() {
  if (!els.qText || hlTouchBtn) return;

  hlTouchBtn = document.createElement('button');
  hlTouchBtn.type = 'button';
  hlTouchBtn.id = 'hlTouchBtn';
  hlTouchBtn.className = 'hl-touch-btn';
  hlTouchBtn.hidden = true;
  hlTouchBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
  });
  hlTouchBtn.addEventListener('click', () => {
    const q = getActiveList()[currentIdx];
    if (!q || !pendingTouchRange) {
      hideTouchHighlightBtn();
      return;
    }
    const [start, end] = pendingTouchRange;
    const fullText = els.qText.textContent || '';
    const next = toggleHighlightRange(getHighlightsFor(q.id), start, end, fullText);
    setHighlightsFor(q.id, next);
    renderQuestionText(q);
    try {
      window.getSelection?.()?.removeAllRanges?.();
    } catch (_) {}
    hideTouchHighlightBtn();
  });
  document.body.appendChild(hlTouchBtn);

  let selectionStartedInQuestion = false;
  let lastPointerType = 'mouse';
  let suppressNextQuestionClick = false;
  let suppressClickTimer = null;

  els.qText.addEventListener('pointerdown', (e) => {
    lastPointerType = e.pointerType || 'mouse';
    if (e.button === 0 || e.pointerType === 'touch') {
      selectionStartedInQuestion = true;
    }
  });

  document.addEventListener('pointerup', (e) => {
    const wasInQuestion = selectionStartedInQuestion;
    selectionStartedInQuestion = false;
    lastPointerType = e.pointerType || lastPointerType;

    if (e.pointerType === 'touch') return;
    if (e.button !== 0) return;
    if (activeView !== 'quiz' || els.quizCard.hidden) return;

    const sel = window.getSelection?.();
    if (!sel || sel.isCollapsed) return;

    const anchorIn = sel.anchorNode ? els.qText.contains(sel.anchorNode) : false;
    const focusIn = sel.focusNode ? els.qText.contains(sel.focusNode) : false;
    if (!wasInQuestion && !(anchorIn && focusIn)) return;

    const offsets = getSelectionOffsetsInElement(els.qText, sel);
    if (!offsets) return;

    const q = getActiveList()[currentIdx];
    if (!q) return;

    const fullText = els.qText.textContent || '';
    const next = toggleHighlightRange(getHighlightsFor(q.id), offsets[0], offsets[1], fullText);
    setHighlightsFor(q.id, next);
    renderQuestionText(q);
    try {
      sel.removeAllRanges();
    } catch (_) {}
    suppressNextQuestionClick = true;
    clearTimeout(suppressClickTimer);
    suppressClickTimer = setTimeout(() => {
      suppressNextQuestionClick = false;
    }, 80);
  });

  els.qText.addEventListener('click', (e) => {
    if (suppressNextQuestionClick) {
      suppressNextQuestionClick = false;
      clearTimeout(suppressClickTimer);
      return;
    }
    const sel = window.getSelection?.();
    if (sel && !sel.isCollapsed && sel.toString().trim()) return;

    const mark = e.target instanceof Element ? e.target.closest('mark.q-highlight') : null;
    if (!mark || !els.qText.contains(mark)) return;

    const q = getActiveList()[currentIdx];
    if (!q) return;
    const idx = Number(mark.dataset.hlIdx);
    const fullText = els.qText.textContent || '';
    const ranges = normalizeHighlightRanges(getHighlightsFor(q.id), fullText.length);
    if (!Number.isInteger(idx) || idx < 0 || idx >= ranges.length) return;

    ranges.splice(idx, 1);
    setHighlightsFor(q.id, ranges);
    renderQuestionText(q);
    hideAbbrTooltip();
  });

  // Sync hover state across split highlight segments (e.g. around <abbr>, <sub>, <sup>)
  let hoveredHlIdx = null;
  const setHoveredHl = (idx) => {
    if (hoveredHlIdx === idx) return;
    if (hoveredHlIdx !== null) {
      els.qText
        .querySelectorAll(`mark.q-highlight[data-hl-idx="${hoveredHlIdx}"]`)
        .forEach((m) => m.classList.remove('hl-hover'));
    }
    hoveredHlIdx = idx;
    if (hoveredHlIdx !== null) {
      els.qText
        .querySelectorAll(`mark.q-highlight[data-hl-idx="${hoveredHlIdx}"]`)
        .forEach((m) => m.classList.add('hl-hover'));
    }
  };

  els.qText.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const mark = e.target instanceof Element ? e.target.closest('mark.q-highlight') : null;
    setHoveredHl(mark && els.qText.contains(mark) ? mark.dataset.hlIdx : null);
  });

  els.qText.addEventListener('pointerleave', () => {
    setHoveredHl(null);
  });

  // Touch selection floating highlight button
  document.addEventListener('selectionchange', () => {
    if (lastPointerType !== 'touch' || activeView !== 'quiz' || els.quizCard.hidden) {
      hideTouchHighlightBtn();
      return;
    }
    const sel = window.getSelection?.();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      hideTouchHighlightBtn();
      return;
    }
    const anchorIn = sel.anchorNode ? els.qText.contains(sel.anchorNode) : false;
    const focusIn = sel.focusNode ? els.qText.contains(sel.focusNode) : false;
    if (!anchorIn && !focusIn) {
      hideTouchHighlightBtn();
      return;
    }
    const offsets = getSelectionOffsetsInElement(els.qText, sel);
    if (!offsets) {
      hideTouchHighlightBtn();
      return;
    }
    const q = getActiveList()[currentIdx];
    if (!q) {
      hideTouchHighlightBtn();
      return;
    }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    if (!rect.width && !rect.height) {
      hideTouchHighlightBtn();
      return;
    }

    pendingTouchRange = offsets;
    const fullText = els.qText.textContent || '';
    const existing = normalizeHighlightRanges(getHighlightsFor(q.id), fullText.length);
    const remove = isRangeFullyHighlighted(existing, offsets[0], offsets[1]);
    hlTouchBtn.textContent = remove ? '✕ Markierung entfernen' : '🖍️ Gelb markieren';

    const centerX = Math.max(84, Math.min(rect.left + rect.width / 2, window.innerWidth - 84));
    const topY = rect.top > 56 ? rect.top - 10 : rect.bottom + 46;
    hlTouchBtn.style.left = `${Math.round(centerX)}px`;
    hlTouchBtn.style.top = `${Math.round(topY)}px`;
    hlTouchBtn.hidden = false;
  });

  window.addEventListener('scroll', hideTouchHighlightBtn, true);
  window.addEventListener('resize', hideTouchHighlightBtn);
}

function updateCalcNotesMeta(text) {
  const hasContent = text.trim().length > 0;
  els.calcNotesBadge.hidden = !hasContent;
  els.btnClearCalcNotes.disabled = text.length === 0;
}

// Theme
const THEME_ICON_MOON = '<svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
const THEME_ICON_SUN = '<svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const isLight = state.theme === 'light';
  els.btnTheme.innerHTML = isLight ? THEME_ICON_MOON : THEME_ICON_SUN;
  els.btnTheme.title = isLight ? 'Dunkelmodus aktivieren' : 'Hellen Modus aktivieren';
  els.btnTheme.setAttribute('aria-label', els.btnTheme.title);
}

// Mobile sidebar drawer
function setDrawerOpen(open) {
  const isOpen = Boolean(open);
  els.sidebarPanel.classList.remove('is-swiping');
  els.sidebarBackdrop.classList.remove('is-swiping');
  els.sidebarPanel.style.transform = '';
  els.sidebarBackdrop.style.opacity = '';
  document.body.classList.remove('sidebar-swiping');

  els.sidebarPanel.classList.toggle('open', isOpen);
  els.sidebarBackdrop.classList.toggle('open', isOpen);
  const isMobile = window.matchMedia('(max-width: 960px)').matches;
  document.body.classList.toggle('drawer-open', isOpen && isMobile);

  if (els.btnMobileFilters) els.btnMobileFilters.setAttribute('aria-expanded', String(isOpen));
  if (els.btnSidebarEdgeTab) els.btnSidebarEdgeTab.setAttribute('aria-expanded', String(isOpen));
}

function initMobileSidebarSwipe() {
  const sidebar = els.sidebarPanel;
  const backdrop = els.sidebarBackdrop;
  if (!sidebar || !backdrop) return;

  const mq = window.matchMedia('(max-width: 960px)');
  const onMqChange = () => {
    if (!mq.matches) setDrawerOpen(false);
  };
  if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onMqChange);
  else if (typeof mq.addListener === 'function') mq.addListener(onMqChange);

  const hasScrollableAncestorLeft = (el) => {
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (cur === sidebar) return false;
      if (cur.scrollWidth > cur.clientWidth + 2 && cur.scrollLeft > 0) {
        const style = window.getComputedStyle(cur);
        if (style.overflowX === 'auto' || style.overflowX === 'scroll') return true;
      }
      cur = cur.parentElement;
    }
    return false;
  };

  let tracking = false;
  let dragging = false;
  let locked = null; // 'x' | 'y'
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocityX = 0;
  let drawerWidth = 320;
  let wasOpen = false;
  let currentProgress = 0;

  const resetSwipe = () => {
    tracking = false;
    dragging = false;
    locked = null;
  };

  document.addEventListener('touchstart', (e) => {
    if (!mq.matches || activeView !== 'quiz' || e.touches.length !== 1) return;
    if (document.querySelector('dialog[open]')) return;
    if (els.fbSelectOverlay && !els.fbSelectOverlay.hidden) return;
    if (document.body.classList.contains('sidebar-resizing')) return;

    const target = e.target;
    if (target && target.closest('input, textarea, select, [contenteditable="true"], .card-resize-handle')) return;

    wasOpen = sidebar.classList.contains('open');
    if (!wasOpen) {
      if (target && target.closest('.topbar')) return;
      if (hasScrollableAncestorLeft(target)) return;
      const sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0) return;
    }

    const t = e.touches[0];
    startX = t.clientX;
    startY = t.clientY;
    lastX = t.clientX;
    lastTime = performance.now();
    velocityX = 0;
    drawerWidth = sidebar.offsetWidth || Math.min(330, window.innerWidth * 0.86);
    currentProgress = wasOpen ? 1 : 0;
    tracking = true;
    dragging = false;
    locked = null;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!tracking || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;

    if (locked === null) {
      if (Math.hypot(dx, dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx) * 0.85) {
        locked = 'y';
        tracking = false;
        return;
      }
      if ((!wasOpen && dx > 0) || (wasOpen && dx < 0)) {
        if (!wasOpen) {
          const sel = window.getSelection();
          if (sel && sel.toString().trim().length > 0) {
            tracking = false;
            return;
          }
        }
        locked = 'x';
        dragging = true;
        sidebar.classList.add('is-swiping');
        backdrop.classList.add('is-swiping');
        document.body.classList.add('sidebar-swiping');
      } else {
        locked = 'y';
        tracking = false;
        return;
      }
    }

    if (!dragging) return;
    e.preventDefault();

    const now = performance.now();
    const dt = now - lastTime;
    if (dt > 0) {
      velocityX = (t.clientX - lastX) / dt;
    }
    lastX = t.clientX;
    lastTime = now;

    const translateX = wasOpen
      ? Math.min(0, Math.max(-drawerWidth, dx))
      : Math.min(0, Math.max(-drawerWidth, -drawerWidth + dx));

    currentProgress = Math.min(1, Math.max(0, 1 + translateX / drawerWidth));
    sidebar.style.transform = `translate3d(${translateX}px, 0, 0)`;
    backdrop.style.opacity = String(currentProgress);
  }, { passive: false });

  const finishSwipe = () => {
    if (!tracking) return;
    if (dragging) {
      const shouldOpen = wasOpen
        ? !(currentProgress < 0.75 || velocityX < -0.35)
        : (currentProgress > 0.28 || velocityX > 0.35);
      setDrawerOpen(shouldOpen);
    }
    resetSwipe();
  };

  document.addEventListener('touchend', finishSwipe, { passive: true });
  document.addEventListener('touchcancel', () => {
    if (dragging) setDrawerOpen(wasOpen);
    resetSwipe();
  }, { passive: true });
}

// View switching
function switchView(view, { persist = true } = {}) {
  hideAbbrTooltip();
  hideTouchHighlightBtn();
  const nextView = normalizeActiveView(view) || 'learn';
  activeView = nextView;
  if (persist && state.activeView !== nextView) {
    state.activeView = nextView;
    saveState();
  }
  if (els.viewLearn) els.viewLearn.hidden = nextView !== 'learn';
  if (els.viewStudy) els.viewStudy.hidden = nextView !== 'study';
  els.viewQuiz.hidden = nextView !== 'quiz';
  els.viewStats.hidden = nextView !== 'stats';
  document.body.classList.toggle('is-study-view', nextView === 'study');

  highlightNavTab(nextView);
  if (els.btnMobileFilters) els.btnMobileFilters.hidden = nextView !== 'quiz';
  if (els.btnSidebarEdgeTab) els.btnSidebarEdgeTab.hidden = nextView !== 'quiz';
  if (nextView !== 'quiz') setDrawerOpen(false);

  if (nextView === 'learn') renderLearnView();
  if (nextView === 'study') renderStudyView();
  if (nextView === 'stats') renderStatsView();
  if (nextView === 'quiz') renderQuestion();
}

// ============================================================================
// LERNEN VIEW (Dellas PDF-Reader-Übersicht)
// ============================================================================
const DELLAS_STUDY_CHAPTERS = [
  { code: '01',   part: 1, title: 'Grundlagen der Pharmakologie' },
  { code: '02',   part: 1, title: 'Vegetatives Nervensystem' },
  { code: '03',   part: 1, title: 'Renin-Angiotensin-Aldosteron-System' },
  { code: '04',   part: 1, title: 'Gefäßwirksame Pharmaka' },
  { code: '05',   part: 1, title: 'Antiarrhythmika' },
  { code: '06',   part: 1, title: 'Arzneimittel im Gerinnungssystem' },
  { code: '07',   part: 1, title: 'Diuretika' },
  { code: '08',   part: 1, title: 'Hypothalamische & hypophysäre Hormone' },
  { code: '09.2', part: 1, title: 'Glukokortikoide (inkl. 9.3 Mineralokortikoide)' },
  { code: '09.4', part: 1, title: 'Sexualhormone (Steroidhormone)' },
  { code: '10',   part: 1, title: 'Gewebehormone (Histamin, Serotonin & Eikosanoide)' },
  { code: '11',   part: 1, title: 'Pankreashormone & Antidiabetika' },
  { code: '12.2', part: 1, title: 'Schilddrüsenhormone & Thyreostatika' },
  { code: '12.4', part: 1, title: 'Kalzium- & Knochenstoffwechsel' },
  { code: '13',   part: 1, title: 'Lipid- & Harnsäuresenker' },
  { code: '14',   part: 1, title: 'Pharmaka bei Lungenerkrankungen' },
  { code: '15',   part: 1, title: 'Magen- & Darmfunktion' },
  { code: '16',   part: 1, title: 'Analgetika' },
  { code: '17',   part: 1, title: 'Anästhetika' },
  { code: '18',   part: 1, title: 'Sedativa & Hypnotika' },
  { code: '19',   part: 1, title: 'Neuroleptika (Antipsychotika) & Lithiumsalze' },
  { code: '20',   part: 1, title: 'Antidepressiva & Antidementiva' },
  { code: '21',   part: 1, title: 'Antikonvulsiva (Anfallssuppressiva)' },
  { code: '22',   part: 1, title: 'Antiparkinsonmittel' },
  { code: '23',   part: 1, title: 'Antimikrobielle Substanzen' },
  { code: '24',   part: 1, title: 'Zytostatika' },
  { code: '25',   part: 1, title: 'Immunsystem & Immunsuppressiva' },
  { code: '26',   part: 2, title: 'Blutdrucktherapie' },
  { code: '27',   part: 2, title: 'Therapie der Herzinsuffizienz' },
  { code: '28',   part: 2, title: 'Therapie der koronaren Herzkrankheit' },
  { code: '29',   part: 2, title: 'Antithrombotische & thrombolytische Therapie' },
  { code: '30',   part: 2, title: 'Therapie von Herzrhythmusstörungen' },
  { code: '31',   part: 2, title: 'Wasser-, Elektrolyt- & Säure-Basen-Haushalt' },
  { code: '32',   part: 2, title: 'Therapie von Anämien' },
  { code: '33',   part: 2, title: 'Therapie von Atemwegserkrankungen' },
  { code: '34',   part: 2, title: 'Therapie von Erkrankungen im GI-Trakt' },
  { code: '35',   part: 2, title: 'Therapie von Schilddrüsenerkrankungen' },
  { code: '36',   part: 2, title: 'Therapie der Osteoporose' },
  { code: '37',   part: 2, title: 'Therapie des Diabetes mellitus' },
  { code: '38',   part: 2, title: 'Therapie von Hyperlipoproteinämien & Gicht' },
  { code: '39',   part: 2, title: 'Praktische Schmerztherapie' },
  { code: '40',   part: 2, title: 'Therapie rheumatischer Erkrankungen' },
  { code: '41',   part: 2, title: 'Antimikrobielle Therapie' },
  { code: '42',   part: 2, title: 'Therapie neurologischer Erkrankungen' },
  { code: '43',   part: 2, title: 'Therapie psychiatrischer Erkrankungen' },
  { code: '44',   part: 2, title: 'Therapie von Haut- & Augenerkrankungen' },
  { code: '45',   part: 2, title: 'Gynäkologie, Urologie & Anästhesie' },
  { code: '46',   part: 2, title: 'Therapie von Vergiftungen' },
];

const STUDY_CHEVRON_SVG = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>';
const STUDY_MOBILE_MQ = window.matchMedia('(max-width: 900px)');

let studyViewBuilt = false;
let studyActiveChapterCodes = null;
let studyBlockSearchText = new Map();
let studyLastActiveChapterId = '';
let studySpyTicking = false;

function parseStudyChapterCodes(chaptersStr) {
  const matches = String(chaptersStr || '').match(/\d+(?:\.\d+)?/g) || [];
  return matches.map((m) => (m.includes('.') ? m.padStart(4, '0') : m.padStart(2, '0')));
}

function resolveStudyChapterCode(rawChapter) {
  const codes = parseStudyChapterCodes(rawChapter);
  if (codes.length === 0) return null;
  let code = codes[0];
  if (code === '09.1') code = '09.4';
  if (!studyActiveChapterCodes) {
    studyActiveChapterCodes = new Set();
    for (const entry of getAllDiagramEntries()) {
      for (const c of parseStudyChapterCodes(entry.chapters)) {
        studyActiveChapterCodes.add(c);
      }
    }
  }
  return studyActiveChapterCodes.has(code) ? code : null;
}

function findCatalogChapterForStudyCode(code) {
  const targetCode = code === '09.4' ? '09.1' : code;
  const re = new RegExp(`^Kap\\.\\s*${targetCode.replace('.', '\\.')}\\b`);
  const match = ALL_QUESTIONS.find((q) => re.test(q.chapter || ''));
  return match ? match.chapter : null;
}

function setStudySidebarOpen(open, { persist = true } = {}) {
  if (!els.viewStudy || !els.btnStudySidebarToggle) return;
  els.viewStudy.classList.toggle('is-sidebar-collapsed', !open);
  els.btnStudySidebarToggle.setAttribute('aria-expanded', String(open));
  if (persist && !STUDY_MOBILE_MQ.matches && state.studySidebarOpen !== open) {
    state.studySidebarOpen = open;
    saveState();
  }
}

function applyStudyTabVisibility() {
  const enabled = Boolean(state.showStudyTab);
  if (els.tabStudy) els.tabStudy.hidden = !enabled;
  if (!enabled && activeView === 'study') {
    switchView('learn');
  }
}

function updateStudyActiveToc() {
  studySpyTicking = false;
  if (!els.studyViewport || !els.studyCanvas || activeView !== 'study') return;
  const pages = Array.from(els.studyCanvas.querySelectorAll('.study-page'));
  const blocks = Array.from(els.studyCanvas.querySelectorAll('.study-block'));
  const tocLinks = Array.from(els.studyTocScroll.querySelectorAll('.study-toc-link'));
  const tocSublinks = Array.from(els.studyTocScroll.querySelectorAll('.study-toc-sublink'));
  const vpTop = els.studyViewport.getBoundingClientRect().top;

  let currentPage = null;
  for (const page of pages) {
    if (page.hidden) continue;
    const rect = page.getBoundingClientRect();
    if (rect.top - vpTop <= 100) currentPage = page;
    else break;
  }
  if (!currentPage) currentPage = pages.find((p) => !p.hidden) || null;

  const activeId = currentPage ? currentPage.id : '';
  if (activeId !== studyLastActiveChapterId) {
    studyLastActiveChapterId = activeId;
    const sidebarOpen = els.viewStudy && !els.viewStudy.classList.contains('is-sidebar-collapsed');
    for (const link of tocLinks) {
      const isActive = link.dataset.target === activeId;
      link.classList.toggle('is-active', isActive);
      if (isActive && sidebarOpen) {
        link.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  let currentBlock = null;
  for (const block of blocks) {
    if (block.hidden) continue;
    const rect = block.getBoundingClientRect();
    if (rect.top - vpTop <= 140) currentBlock = block;
    else break;
  }
  const activeBlockId = currentBlock ? currentBlock.id : '';
  for (const sub of tocSublinks) {
    sub.classList.toggle('is-active', sub.dataset.target === activeBlockId);
  }
}

function applyStudySearch() {
  if (!studyViewBuilt || !els.studySearchInput) return;
  const q = (els.studySearchInput.value || '').trim().toLowerCase();
  if (els.viewStudy) els.viewStudy.classList.toggle('is-searching', q.length > 0);
  if (els.btnStudySearchClear) els.btnStudySearchClear.hidden = q.length === 0;

  const blocks = Array.from(els.studyCanvas.querySelectorAll('.study-block'));
  const pages = Array.from(els.studyCanvas.querySelectorAll('.study-page'));
  const tocItems = Array.from(els.studyTocScroll.querySelectorAll('.study-toc-item'));
  let visibleBlocks = 0;

  for (const block of blocks) {
    const show = !q || (studyBlockSearchText.get(block) || '').includes(q);
    block.hidden = !show;
    if (show) visibleBlocks++;

    const drugs = block.querySelectorAll('.ov-drug[data-drug]');
    for (const d of drugs) {
      const aliases = (d.getAttribute('data-drug') || '').toLowerCase().split('|');
      const hit = q.length >= 2 && aliases.some((a) => a.includes(q));
      d.classList.toggle('is-match', hit);
      const svgRow = d.closest('.svg-row');
      if (svgRow) svgRow.classList.toggle('is-match', hit);
    }
  }

  const visibleChapters = new Set();
  let part1Visible = 0;
  let part2Visible = 0;

  for (const page of pages) {
    const pageBlocks = Array.from(page.querySelectorAll('.study-block'));
    const visibleCount = pageBlocks.filter((b) => !b.hidden).length;
    const hasVisibleBlock = visibleCount > 0;
    page.classList.toggle('is-single-visible', visibleCount === 1);

    const refLinks = Array.from(page.querySelectorAll('.study-ref-link'));
    let hasVisibleRef = false;
    for (const rl of refLinks) {
      const target = document.getElementById('study-diag-' + rl.dataset.refId);
      const ok = target && !target.hidden;
      rl.hidden = !ok;
      if (ok) hasVisibleRef = true;
    }
    const refWrap = page.querySelector('.study-refs');
    if (refWrap) refWrap.hidden = !hasVisibleRef;

    const showPage = hasVisibleBlock || (!q && hasVisibleRef);
    page.hidden = !showPage;
    if (showPage) {
      visibleChapters.add(page.dataset.chapter);
      if (page.dataset.part === '1') part1Visible++;
      else part2Visible++;
    }
  }

  for (const item of tocItems) {
    const show = visibleChapters.has(item.dataset.tocChapter);
    item.hidden = !show;
    const sublist = item.querySelector('.study-toc-sublist');
    const chev = item.querySelector('.study-toc-chevron');
    if (sublist && chev) {
      const subItems = Array.from(sublist.querySelectorAll('[data-toc-diag]'));
      for (const si of subItems) {
        const target = document.getElementById('study-diag-' + si.dataset.tocDiag);
        si.hidden = !target || target.hidden;
      }
      if (q && show) {
        sublist.hidden = false;
        chev.setAttribute('aria-expanded', 'true');
      } else if (!q) {
        const keepOpen = item.dataset.userOpen === '1';
        sublist.hidden = !keepOpen;
        chev.setAttribute('aria-expanded', String(keepOpen));
      }
    }
  }

  const p1 = $('studyPart1Divider');
  const p2 = $('studyPart2Divider');
  const empty = $('studyEmptyNotice');
  if (p1) p1.hidden = part1Visible === 0;
  if (p2) p2.hidden = part2Visible === 0;
  if (empty) empty.hidden = visibleBlocks > 0;
  if (els.studySearchMeta) els.studySearchMeta.textContent = q ? String(visibleBlocks) : '';
  studyLastActiveChapterId = '';
  updateStudyActiveToc();
}

async function startStudyChapterQuiz(catalogChapter) {
  if (!catalogChapter) return;
  if (examSession && !(await exitExam())) return;
  const scopedHits = getScopedQuestions().filter((q) => q.chapter === catalogChapter);
  const hits = scopedHits.length > 0 ? scopedHits : ALL_QUESTIONS.filter((q) => q.chapter === catalogChapter);
  if (hits.length === 0) return;

  if (scopedHits.length > 0) {
    await jumpToFilter(catalogChapter, 'ALL');
    return;
  }

  state.activeSessionId = null;
  startNewSession({
    title: catalogChapter,
    questionIds: hits.map((q) => q.id),
    filters: { chapters: [catalogChapter], subtopics: [], statuses: [], drug: null, search: '' },
  });
  switchView('quiz');
}

function openStudyChapter(code) {
  if (!state.showStudyTab || !code) return;
  switchView('study');
  if (els.studySearchInput && els.studySearchInput.value) {
    els.studySearchInput.value = '';
    applyStudySearch();
  }
  const targetId = 'study-kap-' + code.replace('.', '-');
  requestAnimationFrame(() => {
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      studyLastActiveChapterId = '';
      setTimeout(updateStudyActiveToc, 250);
    }
  });
}

function renderStudyView() {
  if (!els.viewStudy || !els.studyTocScroll || !els.studyCanvas) return;
  if (studyViewBuilt) {
    requestAnimationFrame(updateStudyActiveToc);
    return;
  }
  studyViewBuilt = true;

  const entries = getAllDiagramEntries().map((entry) => {
    const codes = parseStudyChapterCodes(entry.chapters);
    const isSvg = /<svg\b/i.test(entry.svg || '');
    const kindLabel =
      entry.kind ||
      (entry.category === 'formula'
        ? isSvg ? 'Diagramm' : 'Formeln'
        : entry.category === 'mechanism'
          ? isSvg ? 'Schema' : 'Tabelle'
          : 'Tabelle');
    return {
      ...entry,
      codes,
      primaryCode: codes[0] || '01',
      secondaryCodes: codes.slice(1),
      kindLabel,
    };
  });

  if (els.studyDocSub) {
    els.studyDocSub.textContent = `Kap. 01–46 · ${entries.length} Übersichten`;
  }

  const primaryByChapter = new Map();
  const refsByChapter = new Map();
  for (const ch of DELLAS_STUDY_CHAPTERS) {
    primaryByChapter.set(ch.code, []);
    refsByChapter.set(ch.code, []);
  }
  for (const entry of entries) {
    if (!primaryByChapter.has(entry.primaryCode)) primaryByChapter.set(entry.primaryCode, []);
    primaryByChapter.get(entry.primaryCode).push(entry);
    for (const sec of entry.secondaryCodes) {
      if (refsByChapter.has(sec)) refsByChapter.get(sec).push(entry);
    }
  }

  const activeChapters = DELLAS_STUDY_CHAPTERS.filter(
    (ch) => (primaryByChapter.get(ch.code)?.length || 0) > 0 || (refsByChapter.get(ch.code)?.length || 0) > 0
  );
  const part1 = activeChapters.filter((c) => c.part === 1);
  const part2 = activeChapters.filter((c) => c.part === 2);

  const renderTocGroupHtml = (partId, partTitle, chapters) => {
    const items = chapters
      .map((ch) => {
        const prims = primaryByChapter.get(ch.code) || [];
        const refs = refsByChapter.get(ch.code) || [];
        const slug = ch.code.replace('.', '-');
        const hasChildren = prims.length > 1;
        const isRefOnly = prims.length === 0 && refs.length > 0;
        const fullTitle = `Kap. ${ch.code} – ${ch.title}`;

        const toggleBtn = hasChildren
          ? `<button type="button" class="study-toc-chevron" aria-expanded="false" aria-label="Unterpunkte für Kapitel ${escapeHtml(ch.code)} umschalten">${STUDY_CHEVRON_SVG}</button>`
          : '<span class="study-toc-chevron-spacer" aria-hidden="true"></span>';

        const refMark = isRefOnly
          ? '<span class="study-toc-ref-mark" title="Verweise auf Teil I">↗</span>'
          : '';

        const childrenHtml = hasChildren
          ? `<ul class="study-toc-sublist" hidden>${prims
              .map(
                (entry) => `<li data-toc-diag="${escapeHtml(entry.id)}"><a class="study-toc-sublink" href="#study-diag-${escapeHtml(entry.id)}" data-target="study-diag-${escapeHtml(entry.id)}" title="${escapeHtml(entry.shortTitle)}">${escapeHtml(entry.shortTitle)}</a></li>`
              )
              .join('')}</ul>`
          : '';

        return `<li class="study-toc-item${isRefOnly ? ' is-ref-only' : ''}" data-toc-chapter="${escapeHtml(ch.code)}">
          <div class="study-toc-row">
            ${toggleBtn}
            <a class="study-toc-link" href="#study-kap-${slug}" data-target="study-kap-${slug}" title="${escapeHtml(fullTitle)}">
              <span class="study-toc-code">${escapeHtml(ch.code)}</span>
              <span class="study-toc-label">${escapeHtml(ch.title)}</span>
              ${refMark}
            </a>
          </div>
          ${childrenHtml}
        </li>`;
      })
      .join('');

    return `<details class="study-toc-part" data-part="${partId}" open>
      <summary class="study-toc-part-head">
        <span class="study-toc-part-chevron">${STUDY_CHEVRON_SVG}</span>
        <span>${escapeHtml(partTitle)}</span>
      </summary>
      <ul class="study-toc-list">${items}</ul>
    </details>`;
  };

  els.studyTocScroll.innerHTML =
    renderTocGroupHtml('1', 'Teil I · Allgemeine Pharma', part1) +
    renderTocGroupHtml('2', 'Teil II · Spezielle Pharma', part2);

  const renderPageHtml = (ch) => {
    const prims = primaryByChapter.get(ch.code) || [];
    const refs = refsByChapter.get(ch.code) || [];
    const slug = ch.code.replace('.', '-');
    const catalogChapter = findCatalogChapterForStudyCode(ch.code);
    const quizBtnHtml = catalogChapter
      ? `<button type="button" class="study-quiz-btn" data-study-quiz="${escapeHtml(catalogChapter)}" title="Fragen zu diesem Kapitel kreuzen">Kreuzen →</button>`
      : '';

    const renderBlockHtml = (entry) => {
      const captionHtml =
        entry.caption && entry.caption.trim()
          ? `<div class="diag-caption">${applyGermanTypography(formatPharmaHtml(entry.caption))}</div>`
          : '';
      return `<article class="study-block" id="study-diag-${escapeHtml(entry.id)}" data-id="${escapeHtml(entry.id)}">
          <header class="study-block-head">
            <h3 class="study-block-title">${formatPharmaHtml(entry.title)}</h3>
            <span class="study-block-meta">${escapeHtml(entry.kindLabel)} · ${escapeHtml(entry.chapters)}</span>
          </header>
          <div class="diag-body">
            ${applyGermanTypography(entry.svg || '')}
            ${captionHtml}
          </div>
        </article>`;
    };

    const firstBlockHtml = prims.length > 0 ? renderBlockHtml(prims[0]) : '';
    const restBlocksHtml = prims.slice(1).map(renderBlockHtml).join('');

    const refsHtml =
      refs.length > 0
        ? `<div class="study-refs">
            <span class="study-refs-label">Siehe auch (Teil I):</span>
            <div class="study-refs-list">${refs
              .map(
                (r) =>
                  `<a class="study-ref-link" href="#study-diag-${escapeHtml(r.id)}" data-ref-id="${escapeHtml(r.id)}">↗ ${formatPharmaHtml(r.shortTitle, { glossary: false })} <span class="study-ref-chap">(${escapeHtml(r.chapters)})</span></a>`
              )
              .join('')}</div>
          </div>`
        : '';

    const headHtml = `<header class="study-page-head">
        <div class="study-page-head-main">
          <span class="study-page-num">Kapitel ${escapeHtml(ch.code)}</span>
          <h2 class="study-page-title">${escapeHtml(ch.title)}</h2>
        </div>
        ${quizBtnHtml}
      </header>`;

    const pageClasses = ['study-page'];
    if (prims.length === 0) pageClasses.push('is-ref-page');
    if (prims.length === 1) pageClasses.push('is-single-block');

    const contentHtml = firstBlockHtml
      ? `<div class="study-page-lead">${headHtml}${firstBlockHtml}</div>${restBlocksHtml ? `<div class="study-blocks">${restBlocksHtml}</div>` : ''}`
      : headHtml;

    return `<section class="${pageClasses.join(' ')}" id="study-kap-${slug}" data-chapter="${escapeHtml(ch.code)}" data-part="${ch.part}">
      ${contentHtml}
      ${refsHtml}
    </section>`;
  };

  els.studyCanvas.innerHTML =
    `<header class="study-print-header"><span class="study-print-title">Dellas Pharmakologie – Übersicht</span><span class="study-print-sub">Kap. 01–46 · ${entries.length} Übersichten</span></header>` +
    `<div class="study-part-divider" id="studyPart1Divider">Teil I · Allgemeine Pharmakologie (Kap. 01–25)</div>` +
    part1.map(renderPageHtml).join('') +
    `<div class="study-part-divider" id="studyPart2Divider">Teil II · Spezielle Pharmakologie (Kap. 26–46)</div>` +
    part2.map(renderPageHtml).join('') +
    `<div class="study-empty-notice" id="studyEmptyNotice" hidden>Keine Einträge für diese Suche gefunden.</div>`;

  // Enrich drug tooltips & glossary annotations on all rendered blocks
  studyBlockSearchText = new Map();
  for (const block of els.studyCanvas.querySelectorAll('.study-block')) {
    const bodyEl = block.querySelector('.diag-body');
    if (bodyEl) {
      for (const drugEl of bodyEl.querySelectorAll('.ov-drug[data-drug]')) {
        if (drugEl.hasAttribute('data-full')) continue;
        const primaryDrug = (drugEl.getAttribute('data-drug') || '').split('|')[0].trim();
        const info = primaryDrug ? getDrugInfo(primaryDrug) : null;
        if (info) {
          drugEl.setAttribute('data-glossary-tip', '1');
          drugEl.setAttribute('data-kind', 'drug');
          drugEl.setAttribute('data-full', info);
          drugEl.title = info;
        }
      }
      annotateGlossaryInElement(bodyEl);
    }
    studyBlockSearchText.set(block, (block.textContent || '').toLowerCase());
  }

  // Set initial sidebar state (collapsed on mobile, remembered on desktop)
  setStudySidebarOpen(STUDY_MOBILE_MQ.matches ? false : state.studySidebarOpen !== false, { persist: false });
  requestAnimationFrame(updateStudyActiveToc);
}

// Filters init & multi-select helpers
function renderCheckboxList(container, items, selectedSet, onToggle) {
  container.innerHTML = '';
  const frag = document.createDocumentFragment();
  for (const item of items) {
    const label = document.createElement('label');
    label.className = 'check-row';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = item.value;
    cb.checked = selectedSet.has(item.value);
    cb.addEventListener('change', () => {
      if (cb.checked) selectedSet.add(item.value);
      else selectedSet.delete(item.value);
      onToggle();
    });
    const span = document.createElement('span');
    span.textContent = item.count != null ? `${item.label} (${item.count})` : item.label;
    label.append(cb, span);
    frag.appendChild(label);
  }
  container.appendChild(frag);
}

function updateMultiSelectLabels() {
  const scoped = getScopedQuestions();
  const info = getScopeSummary();
  // Chapters
  if (selectedChapters.size === 0) {
    els.msChapterLabel.textContent = `Alle Kapitel in ${info.short} (${scoped.length})`;
    els.msChapterLabel.classList.remove('has-selection');
  } else if (selectedChapters.size === 1) {
    els.msChapterLabel.textContent = [...selectedChapters][0];
    els.msChapterLabel.classList.add('has-selection');
  } else {
    els.msChapterLabel.textContent = `${selectedChapters.size} Kapitel ausgewählt`;
    els.msChapterLabel.classList.add('has-selection');
  }

  // Subtopics
  if (selectedSubtopics.size === 0) {
    els.msSubtopicLabel.textContent = 'Alle Unterthemen';
    els.msSubtopicLabel.classList.remove('has-selection');
  } else if (selectedSubtopics.size === 1) {
    els.msSubtopicLabel.textContent = [...selectedSubtopics][0];
    els.msSubtopicLabel.classList.add('has-selection');
  } else {
    els.msSubtopicLabel.textContent = `${selectedSubtopics.size} Unterthemen ausgewählt`;
    els.msSubtopicLabel.classList.add('has-selection');
  }

  // Status
  if (selectedStatuses.size === 0) {
    els.msStatusLabel.textContent = 'Alle Fragen';
    els.msStatusLabel.classList.remove('has-selection');
  } else if (selectedStatuses.size === 1) {
    const val = [...selectedStatuses][0];
    els.msStatusLabel.textContent = STATUS_LABEL_MAP.get(val) || val;
    els.msStatusLabel.classList.add('has-selection');
  } else {
    els.msStatusLabel.textContent = `${selectedStatuses.size} Status ausgewählt`;
    els.msStatusLabel.classList.add('has-selection');
  }
}

function initFilters() {
  const scoped = getScopedQuestions();
  const chMap = new Map();
  for (const q of scoped) {
    chMap.set(q.chapter, (chMap.get(q.chapter) || 0) + 1);
  }

  const sortedChapters = [...chMap.entries()].sort((a, b) =>
    a[0].localeCompare(b[0], 'de', { numeric: true })
  );
  renderChapterOptions(sortedChapters);
  renderStatusOptions();

  // Also populate Exam chapter checkboxes
  els.examChapterChecks.innerHTML = '';
  for (const [ch, cnt] of sortedChapters) {
    const label = document.createElement('label');
    label.className = 'check-row';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = ch;
    cb.checked = true;
    cb.addEventListener('change', () => {
      saveExamSetupState();
      updateExamPoolInfo();
    });
    const span = document.createElement('span');
    span.textContent = `${ch} (${cnt})`;
    label.append(cb, span);
    els.examChapterChecks.appendChild(label);
  }
  restoreExamSetupState();

  updateSubtopicOptions();
  updateMultiSelectLabels();
}

function renderChapterOptions(sortedChaptersArg = null) {
  let sortedChapters = sortedChaptersArg;
  if (!sortedChapters) {
    const chMap = new Map();
    for (const q of getScopedQuestions()) {
      chMap.set(q.chapter, (chMap.get(q.chapter) || 0) + 1);
    }
    sortedChapters = [...chMap.entries()].sort((a, b) =>
      a[0].localeCompare(b[0], 'de', { numeric: true })
    );
  }
  const items = sortedChapters.map(([ch, cnt]) => ({ value: ch, label: ch, count: cnt }));
  renderCheckboxList(els.msChapterList, items, selectedChapters, () => {
    updateSubtopicOptions();
    updateMultiSelectLabels();
    applyFilters(null, { fresh: true });
  });
}

function renderStatusOptions() {
  renderCheckboxList(els.msStatusList, STATUS_OPTIONS, selectedStatuses, () => {
    updateMultiSelectLabels();
    applyFilters(null, { fresh: true });
  });
}

function updateSubtopicOptions() {
  const subMap = new Map();
  for (const q of getScopedQuestions()) {
    if (selectedChapters.size > 0 && !selectedChapters.has(q.chapter)) continue;
    subMap.set(q.subtopic, (subMap.get(q.subtopic) || 0) + 1);
  }
  // Drop selected subtopics that are no longer in the chosen chapters
  for (const s of [...selectedSubtopics]) {
    if (!subMap.has(s)) selectedSubtopics.delete(s);
  }
  const items = [...subMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'de'))
    .map(([sub, cnt]) => ({ value: sub, label: sub, count: cnt }));

  renderCheckboxList(els.msSubtopicList, items, selectedSubtopics, () => {
    updateMultiSelectLabels();
    applyFilters(null, { fresh: true });
  });
  updateMultiSelectLabels();
}

function hasActiveFilters() {
  return (
    selectedChapters.size > 0 ||
    selectedSubtopics.size > 0 ||
    selectedStatuses.size > 0 ||
    els.search.value.trim() !== '' ||
    activeDrugFilter !== null
  );
}

function renderActiveChips() {
  if (examSession || srsSession || getActiveSession()) {
    els.activeChips.hidden = true;
    return;
  }
  const chips = [];
  for (const ch of [...selectedChapters].sort((a, b) => a.localeCompare(b, 'de', { numeric: true }))) {
    chips.push({
      label: `Kapitel: ${ch}`,
      clear: () => {
        selectedChapters.delete(ch);
        renderChapterOptions();
        updateSubtopicOptions();
        applyFilters(null, { fresh: true });
      },
    });
  }
  for (const sub of [...selectedSubtopics].sort((a, b) => a.localeCompare(b, 'de'))) {
    chips.push({
      label: `Unterthema: ${sub}`,
      clear: () => {
        selectedSubtopics.delete(sub);
        updateSubtopicOptions();
        applyFilters(null, { fresh: true });
      },
    });
  }
  for (const st of selectedStatuses) {
    chips.push({
      label: `Status: ${STATUS_LABEL_MAP.get(st) || st}`,
      clear: () => {
        selectedStatuses.delete(st);
        renderStatusOptions();
        updateMultiSelectLabels();
        applyFilters(null, { fresh: true });
      },
    });
  }
  if (activeDrugFilter) {
    chips.push({
      label: `Wirkstoff: ${activeDrugFilter}`,
      clear: () => {
        activeDrugFilter = null;
        renderDrugs();
        applyFilters(null, { fresh: true });
      },
    });
  }
  if (els.search.value.trim()) {
    chips.push({
      label: `Suche: „${els.search.value.trim()}“`,
      clear: () => {
        els.search.value = '';
        applyFilters(null, { fresh: true });
      },
    });
  }

  const active = chips.length > 0;
  els.btnClearFilters.hidden = !active;
  els.filterDot.hidden = !active;
  els.activeChips.hidden = !active;
  els.activeChips.innerHTML = '';

  for (const c of chips) {
    const span = document.createElement('span');
    span.className = 'filter-chip';
    const txt = document.createElement('span');
    txt.textContent = c.label;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = 'Filter entfernen';
    btn.textContent = '×';
    btn.addEventListener('click', c.clear);
    span.append(txt, btn);
    els.activeChips.appendChild(span);
  }
}

function clearAllFilters() {
  selectedChapters.clear();
  selectedSubtopics.clear();
  selectedStatuses.clear();
  els.search.value = '';
  activeDrugFilter = null;
  renderChapterOptions();
  updateSubtopicOptions();
  renderStatusOptions();
  updateMultiSelectLabels();
  applyFilters(null, { fresh: true });
}

function matchesSelectedStatuses(q) {
  if (selectedStatuses.size === 0) return true;
  const ans = state.answers[q.id];
  for (const st of selectedStatuses) {
    if (st === 'UNANSWERED' && ans === undefined) return true;
    if (st === 'WRONG' && ans !== undefined && ans !== q.correct) return true;
    if (st === 'CORRECT' && ans === q.correct) return true;
    if (st === 'MARKED' && state.marked[q.id]) return true;
    if (st === 'UNCERTAIN' && q.uncertain) return true;
  }
  return false;
}

function applyFilters(
  preserveCurrentId = null,
  { keepShuffle = false, fallbackIndex = 0, pinPreserveId = false, fresh = false, forceFresh = false } = {}
) {
  const qStr = els.search.value.trim().toLowerCase();
  if (!keepShuffle) listShuffleSeed = null;

  if (fresh) {
    if (srsSession) clearActiveSrsState();
    if (state.activeSessionId) {
      const prevSess = getActiveSession();
      if (prevSess) {
        prevSess.currentIdx = currentIdx;
        prevSess.updatedAt = new Date().toISOString();
      }
      state.activeSessionId = null;
      saveState();
    }
    if (forceFresh || hasActiveFilters()) {
      freshRound = createFreshRound();
      saveFreshRoundToSession();
    } else {
      clearFreshRound();
    }
  }

  filtered = getScopedQuestions().filter((q) => {
    if (selectedChapters.size > 0 && !selectedChapters.has(q.chapter)) return false;
    if (selectedSubtopics.size > 0 && !selectedSubtopics.has(q.subtopic)) return false;
    const isPinned = pinPreserveId && preserveCurrentId != null && q.id === preserveCurrentId;
    if (!isPinned && !matchesSelectedStatuses(q)) return false;
    if (activeDrugFilter && !(q.drugs || []).includes(activeDrugFilter)) return false;
    if (qStr) {
      const hay = [
        q.id,
        q.origLabel || '',
        q.collection || '',
        q.text,
        ...(q.statements || []),
        ...q.options,
        q.explanation,
        q.subtopic,
        q.dellas,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(qStr)) return false;
    }
    return true;
  });

  if (listShuffleSeed != null) {
    filtered = seededShuffle(filtered, listShuffleSeed);
  }

  if (preserveCurrentId != null) {
    const idx = filtered.findIndex((q) => q.id === preserveCurrentId);
    if (idx >= 0) {
      currentIdx = idx;
    } else if (filtered.length > 0) {
      currentIdx = Math.min(Math.max(0, fallbackIndex), filtered.length - 1);
    } else {
      currentIdx = 0;
    }
  } else {
    currentIdx = 0;
  }

  renderActiveChips();
  renderDrugs();
  renderQuestion();
}

// Drug Filter
function toggleDrugFilter(drugName) {
  if (examSession) {
    showToast('Wirkstoff-Filter im Klausurmodus deaktiviert.');
    return;
  }
  activeDrugFilter = activeDrugFilter === drugName ? null : drugName;
  applyFilters(null, { fresh: true });
  if (activeDrugFilter) {
    showToast(`Filter aktiv: ${drugName} (${filtered.length} Fragen)`);
    setDrawerOpen(false);
  }
}

function renderDrugs() {
  const filterText = els.drugFilterInput.value.trim().toLowerCase();
  const sortMode = els.drugSort.value || state.drugSort || 'freq_desc';

  // Count drug frequencies within the current exam scope & chapter/subtopic filter
  const counts = new Map();
  for (const q of getScopedQuestions()) {
    if (selectedChapters.size > 0 && !selectedChapters.has(q.chapter)) continue;
    if (selectedSubtopics.size > 0 && !selectedSubtopics.has(q.subtopic)) continue;
    const ans = state.answers[q.id];
    const isWrong = ans !== undefined && ans !== q.correct;
    for (const d of q.drugs || []) {
      let entry = counts.get(d);
      if (!entry) {
        entry = { name: d, count: 0, wrong: 0 };
        counts.set(d, entry);
      }
      entry.count++;
      if (isWrong) entry.wrong++;
    }
  }

  let items = [...counts.values()];
  if (filterText) {
    items = items.filter((d) => d.name.toLowerCase().includes(filterText));
  }

  items.sort((a, b) => {
    if (sortMode === 'freq_desc') {
      return b.count - a.count || a.name.localeCompare(b.name, 'de');
    }
    if (sortMode === 'freq_asc') {
      return a.count - b.count || a.name.localeCompare(b.name, 'de');
    }
    if (sortMode === 'alpha_desc') {
      return b.name.localeCompare(a.name, 'de');
    }
    if (sortMode === 'wrong_desc') {
      return b.wrong - a.wrong || b.count - a.count || a.name.localeCompare(b.name, 'de');
    }
    return a.name.localeCompare(b.name, 'de');
  });

  els.drugCount.textContent = String(items.length);
  els.drugPills.innerHTML = '';

  if (items.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'muted-sm';
    empty.textContent = 'Kein Wirkstoff gefunden.';
    els.drugPills.appendChild(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const item of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill' + (activeDrugFilter === item.name ? ' active' : '');
    btn.textContent =
      sortMode === 'wrong_desc' && item.wrong > 0
        ? `${item.name} (${item.wrong}✗ / ${item.count})`
        : `${item.name} (${item.count})`;
    const drugInfo = getDrugInfo(item.name);
    if (drugInfo) {
      btn.setAttribute('data-glossary-tip', '1');
      btn.setAttribute('data-kind', 'drug');
      btn.setAttribute('data-full', drugInfo);
    } else {
      btn.title = `${item.name}: ${item.count} Fragen${item.wrong ? `, davon ${item.wrong} falsch` : ''}`;
    }
    btn.addEventListener('click', () => toggleDrugFilter(item.name));
    frag.appendChild(btn);
  }
  els.drugPills.appendChild(frag);
}

// Progress stats
function updateStats() {
  const setProgBar = (okPct, errPct = 0, { neutral = false } = {}) => {
    const okW = Math.max(0, Math.min(100, okPct));
    const errW = Math.max(0, Math.min(100 - okW, errPct));
    if (els.progFill) {
      els.progFill.classList.toggle('is-neutral', neutral);
      els.progFill.style.width = `${okW}%`;
    }
    if (els.progFillErr) {
      els.progFillErr.style.width = `${errW}%`;
    }
    if (els.progBar) {
      els.progBar.setAttribute('aria-valuenow', String(Math.round(okW + errW)));
    }
  };

  if (examSession) {
    const total = examSession.questions.length;
    const answered = Object.keys(examSession.answers).length;
    const pct = total ? Math.round((answered / total) * 100) : 0;
    if (els.progScopeTitle) els.progScopeTitle.textContent = 'Fortschritt · Klausur';
    els.progText.textContent = `${answered} / ${total} beantwortet`;
    els.progPct.textContent = `${pct}%`;
    if (examSession.finished) {
      const st = computeExamStats(examSession);
      setProgBar(total ? (st.correct / total) * 100 : 0, total ? (st.wrong / total) * 100 : 0);
      els.statCorrect.textContent = String(st.correct);
      els.statWrong.textContent = String(st.wrong);
      els.statAcc.textContent = `${st.pct}%`;
    } else {
      setProgBar(pct, 0, { neutral: true });
      els.statCorrect.textContent = '–';
      els.statWrong.textContent = '–';
      els.statAcc.textContent = '–';
    }
    return;
  }

  if (srsSession) {
    const allIds =
      Array.isArray(srsSession.initialQueue) && srsSession.initialQueue.length
        ? srsSession.initialQueue
        : srsSession.queue;
    const total = allIds.length;
    const queueSet = new Set(srsSession.queue);
    const results = srsSession.results || {};
    let correct = 0;
    let wrong = 0;
    for (const id of allIds) {
      const res = results[id];
      if (!queueSet.has(id) || res === 'ok') correct++;
      else if (res === 'err') wrong++;
    }
    const answered = correct + wrong;
    const isEndless = Boolean(srsSession.endless);
    if (els.progScopeTitle) {
      els.progScopeTitle.textContent = isEndless ? 'Fortschritt · Vorauslernen' : 'Fortschritt · Tagesziel';
    }
    if (isEndless) {
      const scopePool = getPoolForScopeKey(srsSession.scopeKey || getScopeKey());
      const poolTotal = scopePool.length;
      let poolOk = 0;
      let poolErr = 0;
      for (const q of scopePool) {
        const card = state.srs && state.srs[q.id];
        if (!card) continue;
        if (card.state === 'relearning' || card.state === 'learning') poolErr++;
        else poolOk++;
      }
      const poolStudied = poolOk + poolErr;
      const pct = poolTotal ? Math.round((poolStudied / poolTotal) * 100) : 0;
      els.progText.textContent = `${correct} heute · ${poolStudied} / ${poolTotal} gelernt`;
      els.progPct.textContent = `${pct}%`;
      setProgBar(poolTotal ? (poolOk / poolTotal) * 100 : 0, poolTotal ? (poolErr / poolTotal) * 100 : 0);
    } else {
      const pct = total ? Math.round((correct / total) * 100) : 0;
      const rem = Math.max(0, total - correct);
      els.progText.textContent =
        rem > 0 ? `${correct} / ${total} erledigt · noch ${formatEstTimeShort(rem, { includeRetries: true })}` : `${correct} / ${total} erledigt`;
      els.progPct.textContent = `${pct}%`;
      setProgBar(total ? (correct / total) * 100 : 0, total ? (wrong / total) * 100 : 0);
    }
    els.statCorrect.textContent = String(correct);
    els.statWrong.textContent = String(wrong);
    els.statAcc.textContent = answered ? `${Math.round((correct / answered) * 100)}%` : '–';
    return;
  }

  const activeSess = getActiveSession();
  if (activeSess) {
    const st = computeSessionStats(activeSess);
    const pct = st.total ? Math.round((st.answered / st.total) * 100) : 0;
    const rem = Math.max(0, st.total - st.answered);
    if (els.progScopeTitle) els.progScopeTitle.textContent = 'Fortschritt · Sitzung';
    els.progText.textContent =
      rem > 0 ? `${st.answered} / ${st.total} beantwortet · noch ${formatEstTimeShort(rem)}` : `${st.answered} / ${st.total} beantwortet`;
    els.progPct.textContent = `${pct}%`;
    setProgBar(st.total ? (st.ok / st.total) * 100 : 0, st.total ? (st.err / st.total) * 100 : 0);
    els.statCorrect.textContent = String(st.ok);
    els.statWrong.textContent = String(st.err);
    els.statAcc.textContent = st.answered ? `${st.pct}%` : '–';
    return;
  }

  const pool = getScopedQuestions();
  const total = pool.length;
  let answered = 0;
  let correct = 0;
  let wrong = 0;
  for (const q of pool) {
    const a = state.answers[q.id];
    if (a !== undefined) {
      answered++;
      if (a === q.correct) correct++;
      else wrong++;
    }
  }
  const pct = total ? Math.round((answered / total) * 100) : 0;
  if (els.progScopeTitle) els.progScopeTitle.textContent = `Fortschritt · ${getScopeSummary().short}`;
  els.progText.textContent = `${answered} / ${total} beantwortet`;
  els.progPct.textContent = `${pct}%`;
  setProgBar(total ? (correct / total) * 100 : 0, total ? (wrong / total) * 100 : 0);
  els.statCorrect.textContent = String(correct);
  els.statWrong.textContent = String(wrong);
  els.statAcc.textContent = answered ? `${Math.round((correct / answered) * 100)}%` : '–';
}

function saveQuizSessionSnapshot(questionId = null, questionIndex = 0) {
  const sessionSnap = {
    chapters: [...selectedChapters],
    subtopics: [...selectedSubtopics],
    statuses: [...selectedStatuses],
    drug: activeDrugFilter || null,
    search: els.search.value.trim() || '',
    listShuffleSeed,
    questionId,
    questionIndex,
  };
  state.lastSession = sessionSnap;
  state.lastSessionByScope[getScopeKey()] = sessionSnap;
  saveState();
}

// Clean Kreuzen sidebar: always hide legacy Filter & Wirkstoff drawers and keep Heatmap open
function updateSidebarContext() {
  if (els.secFilters) els.secFilters.hidden = true;
  if (els.secDrugs) els.secDrugs.hidden = true;
  if (els.secHeatmap && !els.secHeatmap.open) {
    setDetailsOpen(els.secHeatmap, true);
  }
  scheduleHeatmapAutoHeight();
}

// Render current question
function renderQuestion() {
  hideAbbrTooltip();
  hideTouchHighlightBtn();
  updateSidebarContext();
  updateStats();
  updatePlanDueBadge();
  renderExamBanner();
  renderSrsBanner();
  renderSessionBanner();

  const list = getActiveList();
  if (list.length === 0) {
    renderSidebarHeatmap(list);
    if (!examSession && !srsSession && !getActiveSession() && activeView === 'quiz') {
      saveQuizSessionSnapshot(null, 0);
    }
    els.quizCard.hidden = true;
    els.emptyState.hidden = false;
    return;
  }
  if (srsSession) currentIdx = 0;
  if (currentIdx >= list.length) currentIdx = list.length - 1;
  if (currentIdx < 0) currentIdx = 0;

  renderSidebarHeatmap(list);

  els.quizCard.hidden = false;
  els.emptyState.hidden = true;

  const q = list[currentIdx];
  const activeSess = getActiveSession();
  const nextPaceKey = `${examSession ? 'exam' : srsSession ? `srs:${srsSession.doneCount}` : activeSess ? `sess:${activeSess.id}` : 'free'}:${q.id}`;
  if (activePaceKey !== nextPaceKey) {
    recordQuestionPace();
    activePaceKey = nextPaceKey;
    activePaceStartedAt = document.visibilityState === 'visible' ? Date.now() : 0;
    activePaceAnswered = false;
  }
  if (examSession) {
    saveActiveExamState();
  } else if (srsSession) {
    saveActiveSrsState();
  } else if (activeSess) {
    if (activeSess.currentIdx !== currentIdx) {
      activeSess.currentIdx = currentIdx;
      saveState();
    }
  } else if (q && activeView === 'quiz') {
    saveQuizSessionSnapshot(q.id, currentIdx);
  }

  const userAns = getAnswerFor(q.id);
  const showEval = examSession
    ? examSession.finished
    : srsSession
      ? srsSession.currentAnswered
      : userAns !== undefined && state.mode === 'learn';

  if (srsSession) {
    const srsAll = Array.isArray(srsSession.initialQueue) && srsSession.initialQueue.length
      ? srsSession.initialQueue
      : srsSession.queue;
    const srsPos = srsAll.indexOf(q.id);
    els.qCounter.textContent = srsSession.endless
      ? `Frage ${srsPos >= 0 ? srsPos + 1 : 1} · Vorauslernen`
      : `Frage ${srsPos >= 0 ? srsPos + 1 : 1} / ${srsAll.length}`;
  } else {
    els.qCounter.textContent = `Frage ${currentIdx + 1} / ${list.length}`;
  }
  els.qOrigId.textContent = q.origLabel || `Orig. #${q.id}`;
  els.qDellas.innerHTML = formatPharmaHtml(q.dellas || q.chapter, { glossary: false });
  const studyCode = state.showStudyTab && !examSession ? resolveStudyChapterCode(q.dellas || q.chapter) : null;
  els.qDellas.dataset.studyCode = studyCode || '';
  els.qDellas.classList.toggle('is-study-link', Boolean(studyCode));
  if (studyCode) {
    els.qDellas.setAttribute('role', 'button');
    els.qDellas.setAttribute('tabindex', '0');
    els.qDellas.title = 'Kapitel im Tab „Lernen“ öffnen';
  } else {
    els.qDellas.removeAttribute('role');
    els.qDellas.removeAttribute('tabindex');
    els.qDellas.removeAttribute('title');
  }
  els.qSubtopic.innerHTML = formatPharmaHtml(q.subtopic, { glossary: false });
  els.qUncertain.hidden = !q.uncertain;

  renderQuestionText(q);

  // K-type statements (1..4)
  if (q.statements && q.statements.length > 0) {
    els.statementsBox.hidden = false;
    els.statementsList.innerHTML = '';
    const marks = getStmtMarksFor(q.id);
    q.statements.forEach((stmtText, idx) => {
      const li = document.createElement('li');
      const m = marks[idx] || 0;
      li.className = 'statement-item' + (m === 1 ? ' stmt-true' : m === 2 ? ' stmt-false' : '');
      li.setAttribute('role', 'button');
      li.tabIndex = 0;
      li.title = m === 1
        ? 'Als richtig markiert – klicken für falsch (✗)'
        : m === 2
          ? 'Als falsch markiert – klicken zum Zurücksetzen'
          : 'Klicken zum Abhaken (✓) oder Ausschließen (✗)';

      const num = document.createElement('span');
      num.className = 'stmt-num';
      num.textContent = m === 1 ? `${idx + 1}) ✓` : m === 2 ? `${idx + 1}) ✗` : `${idx + 1})`;

      const body = document.createElement('span');
      body.innerHTML = formatPharmaHtml(stmtText, { glossary: false });

      const toggle = () => {
        const curSess = getActiveSession();
        const container = examSession
          ? (examSession.stmtMarks || (examSession.stmtMarks = {}))
          : srsSession
            ? (srsSession.stmtMarks || (srsSession.stmtMarks = {}))
            : curSess
              ? (curSess.stmtMarks || (curSess.stmtMarks = {}))
              : freshRound
                ? freshRound.stmtMarks
                : state.stmtMarks;
        const cur = (container[q.id] && container[q.id][idx]) || 0;
        const next = (cur + 1) % 3;
        if (!container[q.id]) container[q.id] = {};
        if (next === 0) delete container[q.id][idx];
        else container[q.id][idx] = next;
        if (examSession) saveActiveExamState();
        else if (srsSession) saveActiveSrsState();
        else if (curSess) {
          curSess.updatedAt = new Date().toISOString();
          saveState();
        } else if (freshRound) saveFreshRoundToSession();
        else saveState();
        renderQuestion();
      };
      li.addEventListener('click', toggle);
      li.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggle();
        }
      });

      li.append(num, body);
      els.statementsList.appendChild(li);
    });
  } else {
    els.statementsBox.hidden = true;
  }

  // Inline table (e.g. Question #4)
  if (q.table) {
    els.tableWrap.hidden = false;
    els.tableWrap.innerHTML = '';
    const table = document.createElement('table');
    table.className = 'data-table';
    const thead = document.createElement('thead');
    const trH = document.createElement('tr');
    for (const h of q.table.headers) {
      const th = document.createElement('th');
      th.innerHTML = formatPharmaHtml(h, { glossary: false });
      trH.appendChild(th);
    }
    thead.appendChild(trH);
    const tbody = document.createElement('tbody');
    for (const row of q.table.rows) {
      const tr = document.createElement('tr');
      for (const cell of row) {
        const td = document.createElement('td');
        td.innerHTML = formatPharmaHtml(cell, { glossary: false });
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.append(thead, tbody);
    els.tableWrap.appendChild(table);
  } else {
    els.tableWrap.hidden = true;
  }

  // Mark indicator & clear answer button
  if (els.qMarkedBadge) els.qMarkedBadge.hidden = !state.marked[q.id];

  const hasQuestionData =
    userAns !== undefined ||
    getStruckFor(q.id).length > 0 ||
    Object.keys(getStmtMarksFor(q.id)).length > 0 ||
    getHighlightsFor(q.id).length > 0 ||
    getCalcNoteFor(q.id).trim().length > 0;
  els.btnClearAnswer.hidden =
    !hasQuestionData || Boolean(srsSession) || (examSession && examSession.finished);

  // Optional formula hint before answering on calculation questions (not in exam mode)
  const qDiagrams = Array.isArray(q.diagrams) ? q.diagrams : [];
  const formulaCardId = qDiagrams.includes('dosierung-formeln')
    ? 'dosierung-formeln'
    : qDiagrams.includes('pk-formeln')
      ? 'pk-formeln'
      : q.type === 'numeric'
        ? 'dosierung-formeln'
        : null;
  const isCalcQuestion = Boolean(formulaCardId) || q.type === 'numeric';
  const questionContextKey = `${examSession ? 'exam:' + examSession.seed : srsSession ? 'srs:' + srsSession.doneCount : activeSess ? 'sess:' + activeSess.id : freshRound ? 'fresh:' + freshRound.id : 'learn'}:${q.id}`;
  const showFormulaHint =
    Boolean(state.showDiagrams) &&
    !examSession &&
    !showEval &&
    isCalcQuestion;

  if (showFormulaHint) {
    const fDiag = getDiagram(formulaCardId || 'pk-formeln');
    if (fDiag) {
      els.formulaHintBox.hidden = false;
      if (els.formulaHintSummary) {
        const kind = fDiag.kind || 'Formeln';
        els.formulaHintSummary.innerHTML = `<span class="diag-head-main"><span class="diag-kind-badge">${escapeHtml(kind)}</span><span class="diag-head-title">${formatPharmaHtml(fDiag.title)}</span></span>`;
      }
      if (lastFormulaHintKey !== questionContextKey) {
        setDetailsOpen(els.formulaHintBox, Boolean(state.formulaHintOpen));
        els.formulaHintBody.innerHTML = `${fDiag.svg}<div class="diag-caption">${formatPharmaHtml(fDiag.caption)}</div>`;
        lastFormulaHintKey = questionContextKey;
      }
    } else {
      els.formulaHintBox.hidden = true;
      setDetailsOpen(els.formulaHintBox, false);
      lastFormulaHintKey = null;
    }
  } else {
    els.formulaHintBox.hidden = true;
    setDetailsOpen(els.formulaHintBox, false);
    lastFormulaHintKey = null;
  }

  // Collapsible scratchpad / calculation notes on calculation questions
  if (isCalcQuestion) {
    els.calcNotesBox.hidden = false;
    const noteText = getCalcNoteFor(q.id);
    if (lastCalcNotesKey !== questionContextKey) {
      setDetailsOpen(els.calcNotesBox, Boolean(state.calcNotesOpen));
      els.calcNotesInput.value = noteText;
      lastCalcNotesKey = questionContextKey;
    } else if (els.calcNotesInput.value !== noteText) {
      els.calcNotesInput.value = noteText;
    }
    updateCalcNotesMeta(noteText);
  } else {
    els.calcNotesBox.hidden = true;
    setDetailsOpen(els.calcNotesBox, false);
    lastCalcNotesKey = null;
  }

  const struckSet = new Set(getStruckFor(q.id));
  const order = getOptionOrder(q);

  if (els.expBox.parentElement === els.optList) {
    els.optList.after(els.expBox);
  }
  els.optList.innerHTML = '';
  let correctRow = null;
  if (q.type === 'numeric') {
    if (!window._numericInputs) window._numericInputs = {};
    const wrap = document.createElement('div');
    wrap.className = 'numeric-answer-box';
    if (showEval) {
      wrap.classList.add(userAns === q.correct ? 'correct' : 'wrong');
    }

    const row = document.createElement('div');
    row.className = 'numeric-answer-row';

    const inp = document.createElement('input');
    inp.type = 'text';
    inp.inputMode = 'decimal';
    inp.className = 'numeric-input';
    inp.placeholder = 'Ergebnis eingeben …';
    inp.autocomplete = 'off';
    inp.setAttribute('aria-label', `Zahlenwert in ${q.numericUnit || 'Einheit'}`);
    inp.value = window._numericInputs[q.id] || '';
    if (showEval) {
      inp.disabled = true;
    }

    const unitEl = document.createElement('span');
    unitEl.className = 'numeric-unit';
    unitEl.textContent = q.numericUnit || '';

    const submitNumeric = () => {
      const raw = inp.value.trim();
      if (!raw) {
        inp.focus();
        return;
      }
      window._numericInputs[q.id] = raw;
      const parsed = Number(raw.replace(/\s+/g, '').replace(',', '.'));
      const tol = q.numericTolerance != null ? q.numericTolerance : 0.05;
      const isMatch = Number.isFinite(parsed) && Math.abs(parsed - q.numericAnswer) <= tol;
      selectOption(q, isMatch ? q.correct : 1);
    };

    inp.addEventListener('input', () => {
      window._numericInputs[q.id] = inp.value;
    });
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        submitNumeric();
      }
    });

    row.append(inp, unitEl);

    if (!showEval) {
      const btnCheck = document.createElement('button');
      btnCheck.type = 'button';
      btnCheck.className = 'btn btn-primary numeric-submit-btn';
      btnCheck.textContent = examSession ? 'Speichern' : 'Prüfen';
      btnCheck.addEventListener('click', submitNumeric);
      row.appendChild(btnCheck);

      if (!examSession) {
        const btnReveal = document.createElement('button');
        btnReveal.type = 'button';
        btnReveal.className = 'btn numeric-reveal-btn';
        btnReveal.textContent = 'Lösung zeigen';
        btnReveal.addEventListener('click', () => {
          window._numericInputs[q.id] = '';
          selectOption(q, 1);
        });
        row.appendChild(btnReveal);
      }
    } else {
      const resBadge = document.createElement('span');
      resBadge.className = 'numeric-result-badge';
      const solStr = q.solutionLetter || `${String(q.numericAnswer).replace('.', ',')} ${q.numericUnit || ''}`.trim();
      resBadge.textContent = userAns === q.correct ? `✓ ${solStr}` : `Lösung: ${solStr}`;
      row.appendChild(resBadge);
    }

    wrap.appendChild(row);
    els.optList.appendChild(wrap);
    correctRow = wrap;
  } else {
    order.forEach((origIdx, displayIdx) => {
      const optText = q.options[origIdx];
      const row = document.createElement('div');
      row.className = 'option-row';
      if (origIdx === q.correct) correctRow = row;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      if (struckSet.has(origIdx)) btn.classList.add('struck');
      if (userAns === origIdx) btn.classList.add('selected');

      let indicator = '';
      if (showEval) {
        if (origIdx === q.correct) {
          btn.classList.add('correct');
          indicator = '✓';
        } else if (userAns === origIdx && origIdx !== q.correct) {
          btn.classList.add('wrong');
          indicator = '✗';
        }
      }
      if (showEval) {
        btn.classList.add('locked');
        btn.setAttribute('aria-disabled', 'true');
      }

      const letterEl = document.createElement('span');
      letterEl.className = 'opt-letter';
      letterEl.textContent = LETTERS[displayIdx] || String(displayIdx + 1);

      const textEl = document.createElement('span');
      textEl.className = 'opt-text';
      textEl.innerHTML = formatPharmaHtml(optText, { glossary: false }); // Escaped & formatted with sub/sup (no glossary spoilers)

      btn.append(letterEl, textEl);
      if (indicator) {
        const indEl = document.createElement('span');
        indEl.className = 'opt-indicator';
        indEl.textContent = indicator;
        indEl.title = origIdx === q.correct ? 'Richtige Antwort' : 'Deine falsche Auswahl';
        btn.appendChild(indEl);
      }

      btn.addEventListener('click', () => selectOption(q, origIdx));
      btn.addEventListener('contextmenu', (ev) => {
        ev.preventDefault();
        toggleStrike(q.id, origIdx);
      });

      const strike = document.createElement('button');
      strike.type = 'button';
      strike.className = 'strike-btn' + (struckSet.has(origIdx) ? ' active' : '');
      strike.title = 'Antwort durchstreichen (oder Rechtsklick)';
      strike.textContent = '×';
      strike.addEventListener('click', () => toggleStrike(q.id, origIdx));

      row.append(btn, strike);
      els.optList.appendChild(row);
    });
  }

  // Explanation box (placed inline directly below the correct option, AMBOSS-style)
  if (showEval) {
    const correctDisplayPos = order.indexOf(q.correct);
    const correctDisplayLetter = q.type === 'numeric'
      ? (q.solutionLetter || `${String(q.numericAnswer).replace('.', ',')} ${q.numericUnit || ''}`.trim())
      : (LETTERS[correctDisplayPos] || q.solutionLetter);
    const isOk = userAns === q.correct;
    const isUnanswered = userAns === undefined;

    if (correctRow) {
      correctRow.classList.add('has-inline-exp');
      correctRow.after(els.expBox);
      els.expBox.className = 'explanation inline-exp show ' + (isOk ? 'correct' : 'wrong');
    } else {
      els.optList.after(els.expBox);
      els.expBox.className = 'explanation show ' + (isOk ? 'correct' : 'wrong');
    }
    if (isUnanswered) {
      els.expTitle.textContent = `○ Nicht beantwortet – Richtig wäre ${correctDisplayLetter}`;
    } else if (isOk) {
      els.expTitle.textContent = `✓ Richtig! (${correctDisplayLetter})`;
    } else {
      els.expTitle.textContent = `✗ Falsch – Richtig wäre ${correctDisplayLetter}`;
    }

    els.expBody.innerHTML = formatExplanationHtml(q);

    if (q.uncertain) {
      els.expUncertain.hidden = false;
      els.expUncertain.innerHTML = `⚠️ Hinweis: ${formatPharmaHtml(q.uncertainNote || 'Lösung laut Fragenkatalog unsicher / Frage unklar – bitte im Dellas gegenprüfen.')}`;
    } else {
      els.expUncertain.hidden = true;
    }

    if (state.showDrugTags && q.drugs && q.drugs.length > 0 && !examSession) {
      els.expDrugs.hidden = false;
      els.expDrugs.innerHTML = '<span>Wirkstoffe:</span>';
      for (const d of q.drugs) {
        const pill = document.createElement('span');
        pill.className = 'pill';
        pill.textContent = d;
        const drugInfo = getDrugInfo(d);
        if (drugInfo) {
          pill.setAttribute('data-glossary-tip', '1');
          pill.setAttribute('data-kind', 'drug');
          pill.setAttribute('data-full', drugInfo);
          pill.style.cursor = 'help';
        } else {
          pill.style.cursor = 'default';
        }
        els.expDrugs.appendChild(pill);
      }
    } else {
      els.expDrugs.hidden = true;
    }

    // Contextual SVG diagrams & formula cards below explanation
    if (state.showDiagrams && qDiagrams.length > 0) {
      els.expDiagrams.hidden = false;
      els.expDiagrams.innerHTML = '';
      for (const did of qDiagrams) {
        const d = getDiagram(did);
        if (!d) continue;
        const card = document.createElement('details');
        card.className = 'diag-card';
        card.dataset.did = did;
        const initialOpen = isDiagramCardOpen(did, d);
        if (initialOpen) card.open = true;

        let lastOpen = initialOpen;
        card.addEventListener('toggle', () => {
          if (card.open === lastOpen) return;
          lastOpen = card.open;
          if (!state.diagramOpen || typeof state.diagramOpen !== 'object') {
            state.diagramOpen = {};
          }
          state.diagramOpen[did] = card.open;
          const visibleCards = Array.from(els.expDiagrams.querySelectorAll('details.diag-card'));
          if (visibleCards.length > 0 && visibleCards.every((el) => el.open === card.open)) {
            state.diagramsDefaultOpen = card.open;
          }
          saveState();
        });

        const sum = document.createElement('summary');
        sum.className = 'diag-head';
        const kind = d.kind || 'Tabelle';
        sum.innerHTML = `<span class="diag-head-main"><span class="diag-kind-badge">${escapeHtml(kind)}</span><span class="diag-head-title">${formatPharmaHtml(d.title)}</span></span>`;

        const body = document.createElement('div');
        body.className = 'diag-body';
        body.innerHTML = d.svg;

        // Highlight drugs relevant to the question stem, correct answer & explanation (not distractors)
        const drugNodes = body.querySelectorAll('.ov-drug[data-drug]');
        if (drugNodes.length > 0) {
          const correctOpt = typeof q.correct === 'number' && q.options ? q.options[q.correct] : '';
          const hay = [
            q.text || '',
            ...(q.statements || []),
            correctOpt || '',
            q.explanation || '',
          ]
            .join(' ')
            .toLowerCase();
          drugNodes.forEach((el) => {
            const rawDrug = el.getAttribute('data-drug') || '';
            const aliases = rawDrug
              .split('|')
              .map((s) => s.trim())
              .filter(Boolean);
            if (aliases.some((name) => hay.includes(name.toLowerCase()))) {
              el.classList.add('is-match');
              const svgRow = el.closest('.svg-row');
              if (svgRow) {
                svgRow.classList.add('is-match');
                const site = svgRow.getAttribute('data-site');
                if (site) {
                  body.querySelectorAll(`.svg-site[data-site="${site}"]`).forEach((s) => s.classList.add('is-match'));
                }
              }
            }
            const primaryDrug = aliases[0] || '';
            const info = !el.hasAttribute('data-full') && primaryDrug ? getDrugInfo(primaryDrug) : null;
            if (info) {
              el.setAttribute('data-glossary-tip', '1');
              el.setAttribute('data-kind', 'drug');
              el.setAttribute('data-full', info);
              el.title = info;
            }
          });
        }
        annotateGlossaryInElement(body);

        if (d.caption && d.caption.trim()) {
          const cap = document.createElement('div');
          cap.className = 'diag-caption';
          cap.innerHTML = formatPharmaHtml(d.caption);
          body.appendChild(cap);
        }

        card.append(sum, body);
        els.expDiagrams.appendChild(card);
      }
    } else {
      els.expDiagrams.hidden = true;
      els.expDiagrams.innerHTML = '';
    }
  } else {
    if (els.expBox.parentElement === els.optList) {
      els.optList.after(els.expBox);
    }
    els.expBox.className = 'explanation';
    els.expDiagrams.hidden = true;
    els.expDiagrams.innerHTML = '';
  }

  renderSrsRatingBar(q);

  els.btnPrev.disabled = Boolean(srsSession) || currentIdx === 0;
  els.btnNext.disabled = srsSession ? !srsSession.currentAnswered : currentIdx === list.length - 1;
  scheduleHeatmapAutoHeight();
}

function ensureExplanationVisible() {
  if (!els.expBox || !els.expBox.classList.contains('show')) return;
  requestAnimationFrame(() => {
    const rect = els.expBox.getBoundingClientRect();
    const navBar = els.btnNext?.closest('.nav-bar');
    const navH = navBar ? navBar.getBoundingClientRect().height : 56;
    const availBottom = window.innerHeight - navH - 12;
    if (rect.bottom > availBottom) {
      const delta = Math.min(rect.bottom - availBottom, Math.max(0, rect.top - 72));
      if (delta > 8) window.scrollBy({ top: delta, behavior: 'smooth' });
    }
  });
}

function selectOption(q, origIdx) {
  activePaceAnswered = true;
  if (examSession) {
    if (examSession.finished) return;
    clearTimeout(autoNextTimer);
    examSession.answers[q.id] = origIdx;
    renderQuestion();
    return;
  }

  if (srsSession) {
    if (srsSession.currentAnswered) return;
    clearTimeout(autoNextTimer);
    const isCorrect = origIdx === q.correct;
    const prevCard = state.srs[q.id] || null;
    const nextCard = computeSrsNext(prevCard, isCorrect, getSrsPlanForQuestion(q, srsSession.scopeKey || getScopeKey()));
    state.srs[q.id] = nextCard;
    state.answers[q.id] = origIdx;
    recordSrsDailyLog(!prevCard, isCorrect, q.id);
    srsSession.currentAnswered = true;
    srsSession.currentOrigIdx = origIdx;
    srsSession.lastOutcome = { isCorrect, nextCard };
    if (!srsSession.results || typeof srsSession.results !== 'object') srsSession.results = {};
    srsSession.results[q.id] = isCorrect ? 'ok' : 'err';
    recordTodaySrsOutcome(q.id, isCorrect, srsSession.scopeKey || getScopeKey());
    saveActiveSrsState();
    renderQuestion();
    ensureExplanationVisible();

    if (state.autoNext && isCorrect) {
      autoNextTimer = setTimeout(() => advanceSrsQueue(), 1200);
    }
    return;
  }

  if (state.mode === 'learn' && getAnswerFor(q.id) !== undefined) {
    return;
  }

  clearTimeout(autoNextTimer);
  let activeSess = getActiveSession();
  if (!activeSess) {
    activeSess = promoteCurrentViewToSession({ useFreshRound: Boolean(freshRound) });
  }
  let justFinishedSession = null;
  if (activeSess) {
    const wasDone = computeSessionStats(activeSess).isDone;
    activeSess.answers[q.id] = origIdx;
    activeSess.currentIdx = currentIdx;
    activeSess.updatedAt = new Date().toISOString();
    const afterStats = computeSessionStats(activeSess);
    if (!wasDone && afterStats.isDone) {
      activeSess.finishedAt = activeSess.updatedAt;
      justFinishedSession = afterStats;
    }
  } else if (freshRound) {
    freshRound.answers[q.id] = origIdx;
    saveFreshRoundToSession();
  }
  state.answers[q.id] = origIdx;
  syncSrsFromNormalAnswer(q, origIdx);
  saveState();
  if (state.drugSort === 'wrong_desc') renderDrugs();
  renderQuestion();
  if (state.mode === 'learn') ensureExplanationVisible();
  if (justFinishedSession) {
    showToast(
      `✓ Sitzung abgeschlossen: ${justFinishedSession.ok}/${justFinishedSession.total} richtig (${justFinishedSession.pct} %)`
    );
  }

  if (state.autoNext && state.mode === 'learn' && origIdx === q.correct) {
    const list = getActiveList();
    if (currentIdx < list.length - 1) {
      autoNextTimer = setTimeout(() => {
        currentIdx++;
        renderQuestion();
      }, 1200);
    }
  }
}

function toggleStrike(qid, origIdx) {
  const activeSess = getActiveSession();
  const container = examSession
    ? examSession.struck
    : srsSession
      ? srsSession.struck
      : activeSess
        ? (activeSess.struck || (activeSess.struck = {}))
        : freshRound
          ? freshRound.struck
          : state.struck;
  const arr = container[qid] ? [...container[qid]] : [];
  const pos = arr.indexOf(origIdx);
  if (pos >= 0) arr.splice(pos, 1);
  else arr.push(origIdx);
  container[qid] = arr;
  if (examSession) saveActiveExamState();
  else if (srsSession) saveActiveSrsState();
  else if (activeSess) {
    activeSess.updatedAt = new Date().toISOString();
    saveState();
  } else if (freshRound) saveFreshRoundToSession();
  else saveState();
  renderQuestion();
}

// Exam mode functions
function saveExamSetupState() {
  const prev = state.examSetup && typeof state.examSetup === 'object' ? state.examSetup : {};
  const uncheckedByScope =
    prev.uncheckedChaptersByScope && typeof prev.uncheckedChaptersByScope === 'object'
      ? { ...prev.uncheckedChaptersByScope }
      : {};
  const unchecked = [...els.examChapterChecks.querySelectorAll('input:not(:checked)')].map(
    (cb) => cb.value
  );
  uncheckedByScope[getScopeKey()] = unchecked;

  state.examSetup = {
    mode: newSessionMode,
    count: els.examCount.value,
    source: els.examSource.value,
    timeLimit: els.examTimeLimit.value,
    shuffleOpts: els.examShuffleOpts.checked,
    shuffleOrder: els.studyShuffleOrder ? els.studyShuffleOrder.checked : false,
    syncProgress: els.examSyncProgress.checked,
    uncheckedChaptersByScope: uncheckedByScope,
  };
  saveState();
}

function setNewSessionMode(mode, { persist = true } = {}) {
  newSessionMode = mode === 'exam' ? 'exam' : 'study';
  const isExam = newSessionMode === 'exam';
  if (els.sessionModeGrid) {
    els.sessionModeGrid.querySelectorAll('.session-mode-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.smode === newSessionMode);
    });
  }
  if (els.studyNameField) els.studyNameField.hidden = isExam;
  if (els.studyShuffleRow) els.studyShuffleRow.hidden = isExam;
  if (els.examTimeField) els.examTimeField.hidden = !isExam;
  if (els.examSyncRow) els.examSyncRow.hidden = !isExam;
  if (els.btnStartExam) {
    els.btnStartExam.textContent = isExam ? 'Klausur starten' : 'Übung starten';
  }
  updateExamPoolInfo();
  if (persist) saveExamSetupState();
}

function restoreExamSetupState() {
  const saved = state.examSetup;
  if (!saved || typeof saved !== 'object') {
    setNewSessionMode('study', { persist: false });
    return;
  }
  if (saved.mode === 'exam' || saved.mode === 'study') {
    newSessionMode = saved.mode;
  }
  if (typeof saved.count === 'string' && [...els.examCount.options].some((o) => o.value === saved.count)) {
    els.examCount.value = saved.count;
  }
  if (typeof saved.source === 'string' && [...els.examSource.options].some((o) => o.value === saved.source)) {
    els.examSource.value = saved.source;
  }
  if (
    typeof saved.timeLimit === 'string' &&
    [...els.examTimeLimit.options].some((o) => o.value === saved.timeLimit)
  ) {
    els.examTimeLimit.value = saved.timeLimit;
  }
  if (typeof saved.shuffleOpts === 'boolean') els.examShuffleOpts.checked = saved.shuffleOpts;
  if (typeof saved.shuffleOrder === 'boolean' && els.studyShuffleOrder) {
    els.studyShuffleOrder.checked = saved.shuffleOrder;
  }
  if (typeof saved.syncProgress === 'boolean') els.examSyncProgress.checked = saved.syncProgress;

  const uncheckedList =
    saved.uncheckedChaptersByScope && Array.isArray(saved.uncheckedChaptersByScope[getScopeKey()])
      ? saved.uncheckedChaptersByScope[getScopeKey()]
      : null;
  if (uncheckedList) {
    const uncheckedSet = new Set(uncheckedList);
    els.examChapterChecks.querySelectorAll('input').forEach((cb) => {
      cb.checked = !uncheckedSet.has(cb.value);
    });
  }
  setNewSessionMode(newSessionMode, { persist: false });
}

function getExamEligibleQuestions() {
  const checkedChapters = new Set(
    [...els.examChapterChecks.querySelectorAll('input:checked')].map((cb) => cb.value)
  );
  const src = els.examSource.value;

  return getScopedQuestions().filter((q) => {
    if (!checkedChapters.has(q.chapter)) return false;
    const ans = state.answers[q.id];
    if (src === 'UNANSWERED' && ans !== undefined) return false;
    if (src === 'WRONG' && (ans === undefined || ans === q.correct)) return false;
    if (src === 'MARKED' && !state.marked[q.id]) return false;
    return true;
  });
}

function updateExamPoolInfo() {
  const eligible = getExamEligibleQuestions();
  const reqCount = els.examCount.value === 'ALL' ? eligible.length : parseInt(els.examCount.value, 10);
  const actual = Math.min(eligible.length, reqCount);
  const label = newSessionMode === 'exam' ? 'Klausur' : 'Übung';
  const estStr = actual > 0 ? ` (${formatEstTimeShort(actual)})` : '';
  els.examPoolInfo.textContent = `Verfügbar: ${eligible.length} Fragen · ${label}: ${actual} Fragen${estStr}`;
  els.btnStartExam.disabled = actual === 0;
}

function startExamTimer() {
  stopExamTimer();
  if (!examSession || examSession.finished) return;
  examSession.timerId = setInterval(() => {
    if (!examSession || examSession.finished) return;
    examSession.elapsedSec++;
    updateExamTimerDisplay();
    if (examSession.limitSec > 0 && examSession.elapsedSec >= examSession.limitSec) {
      finishExam(true);
    }
  }, 1000);
}

function saveActiveExamState() {
  if (!examSession) {
    if (state.activeExam) {
      state.activeExam = null;
      saveState();
    }
    return;
  }
  state.activeExam = {
    questionIds: examSession.questions.map((q) => q.id),
    answers: examSession.answers,
    struck: examSession.struck,
    calcNotes: examSession.calcNotes || {},
    highlights: examSession.highlights || {},
    finished: examSession.finished,
    reviewOnlyWrong: examSession.reviewOnlyWrong,
    shuffleOptions: examSession.shuffleOptions,
    syncProgress: examSession.syncProgress,
    limitSec: examSession.limitSec,
    elapsedSec: examSession.elapsedSec,
    seed: examSession.seed,
    currentIdx,
  };
  saveState();
}

function computeExamStats(session) {
  let correct = 0;
  let wrong = 0;
  const byChapter = new Map();
  for (const q of session.questions) {
    const a = session.answers[q.id];
    const ok = a === q.correct;
    if (ok) correct++;
    else wrong++;

    if (!byChapter.has(q.chapter)) byChapter.set(q.chapter, { total: 0, ok: 0 });
    const entry = byChapter.get(q.chapter);
    entry.total++;
    if (ok) entry.ok++;
  }
  const total = session.questions.length;
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const passed = pct >= 60;
  return { total, correct, wrong, pct, passed, byChapter };
}

function restoreActiveExam() {
  const saved = state.activeExam;
  if (!saved || !Array.isArray(saved.questionIds) || saved.questionIds.length === 0) {
    return false;
  }
  const questions = saved.questionIds
    .map((id) => QUESTION_BY_ID.get(id))
    .filter(Boolean);
  if (questions.length === 0) {
    state.activeExam = null;
    saveState();
    return false;
  }

  stopExamTimer();
  examSession = {
    questions,
    answers: saved.answers && typeof saved.answers === 'object' ? { ...saved.answers } : {},
    struck: saved.struck && typeof saved.struck === 'object' ? { ...saved.struck } : {},
    calcNotes: saved.calcNotes && typeof saved.calcNotes === 'object' ? { ...saved.calcNotes } : {},
    highlights: normalizeHighlightsMap(saved.highlights),
    finished: Boolean(saved.finished),
    reviewOnlyWrong: Boolean(saved.reviewOnlyWrong),
    shuffleOptions: saved.shuffleOptions !== false,
    syncProgress: saved.syncProgress !== false,
    limitSec: Number(saved.limitSec) || 0,
    elapsedSec: Math.max(0, Number(saved.elapsedSec) || 0),
    timerId: null,
    seed: Number(saved.seed) || 1,
  };

  const list = getActiveList();
  const savedIdx = typeof saved.currentIdx === 'number' ? saved.currentIdx : 0;
  currentIdx = list.length > 0 ? Math.min(Math.max(0, savedIdx), list.length - 1) : 0;

  if (examSession.finished) {
    renderExamResultCard(computeExamStats(examSession));
  } else {
    els.examResultCard.hidden = true;
    startExamTimer();
  }
  return true;
}

function openExamSetupModal(forcedMode = null) {
  renderExamScopeLists();
  updateScopeLabels();
  if (els.studySessionName) els.studySessionName.value = '';
  if (forcedMode === 'study' || forcedMode === 'exam') {
    setNewSessionMode(forcedMode, { persist: false });
  } else {
    setNewSessionMode(newSessionMode, { persist: false });
  }
  if (els.examSetupModal && !els.examSetupModal.open) {
    els.examSetupModal.showModal();
  }
}

async function startStudyFromModal() {
  const eligible = getExamEligibleQuestions();
  if (eligible.length === 0) {
    showToast('Keine passenden Fragen für diese Auswahl.');
    return;
  }
  if (examSession && !(await exitExam({ goToLearn: false }))) return;

  const reqCount = els.examCount.value === 'ALL' ? eligible.length : parseInt(els.examCount.value, 10);
  const wantShuffleOrder = Boolean(els.studyShuffleOrder && els.studyShuffleOrder.checked);
  const pool = wantShuffleOrder
    ? seededShuffle(eligible, Math.floor(Math.random() * 1000000) || 1)
    : eligible;
  const chosen = pool.slice(0, reqCount);

  // Sync option-shuffle preference from modal
  state.shuffleOptions = Boolean(els.examShuffleOpts.checked);
  els.chkShuffleOptions.checked = state.shuffleOptions;

  const customName = els.studySessionName ? els.studySessionName.value.trim() : '';
  const allChCount = els.examChapterChecks.querySelectorAll('input').length;
  const checkedCh = [...els.examChapterChecks.querySelectorAll('input:checked')].map((cb) => cb.value);
  const srcVal = els.examSource.value;
  let title = customName;
  if (!title) {
    const parts = [];
    if (checkedCh.length > 0 && checkedCh.length < allChCount) {
      parts.push(checkedCh.length === 1 ? checkedCh[0] : `${checkedCh.length} Kapitel`);
    } else {
      parts.push(getScopeSummary().trigger);
    }
    if (srcVal === 'UNANSWERED') parts.push('Offen');
    else if (srcVal === 'WRONG') parts.push('Fehler');
    else if (srcVal === 'MARKED') parts.push('Markiert');
    title = parts.join(' · ');
  }

  if (els.examSetupModal && els.examSetupModal.open) {
    els.examSetupModal.close();
  }
  saveExamSetupState();

  const created = startNewSession({
    title,
    questionIds: chosen.map((q) => q.id),
    scopeKey: getScopeKey(),
    scopeLabel: getScopeSummary().trigger,
    filters: {
      chapters: checkedCh.length < allChCount ? checkedCh : [],
      statuses: srcVal !== 'ALL' ? [srcVal] : [],
    },
  });
  if (created) {
    if (wantShuffleOrder) {
      created.shuffled = true;
      saveState();
    }
    switchView('quiz');
    showToast(`Übungs-Sitzung gestartet (${chosen.length} Fragen)`);
  }
}

function startConfiguredSession() {
  if (newSessionMode === 'exam') {
    startExam();
  } else {
    startStudyFromModal();
  }
}

function startExam() {
  const eligible = getExamEligibleQuestions();
  if (eligible.length === 0) {
    showToast('Keine passenden Fragen für diese Klausur-Auswahl.');
    return;
  }
  clearActiveSrsState({ persist: false });

  const reqCount = els.examCount.value === 'ALL' ? eligible.length : parseInt(els.examCount.value, 10);
  const seed = Math.floor(Math.random() * 1000000);
  const chosen = seededShuffle(eligible, seed).slice(0, reqCount);
  const secPerQ = parseInt(els.examTimeLimit.value, 10) || 0;
  const limitSec = secPerQ > 0 ? secPerQ * chosen.length : 0;

  stopExamTimer();
  examSession = {
    questions: chosen,
    answers: {},
    struck: {},
    calcNotes: {},
    highlights: {},
    finished: false,
    reviewOnlyWrong: false,
    shuffleOptions: els.examShuffleOpts.checked,
    syncProgress: els.examSyncProgress.checked,
    limitSec,
    elapsedSec: 0,
    timerId: null,
    seed,
  };

  startExamTimer();

  currentIdx = 0;
  els.examResultCard.hidden = true;
  if (els.examSetupModal && els.examSetupModal.open) {
    els.examSetupModal.close();
  }
  saveActiveExamState();
  switchView('quiz');
  showToast(`Klausur gestartet (${chosen.length} Fragen)`);
}

function stopExamTimer() {
  if (examSession && examSession.timerId) {
    clearInterval(examSession.timerId);
    examSession.timerId = null;
  }
}

function updateExamTimerDisplay() {
  if (!examSession) return;
  if (examSession.limitSec > 0) {
    const left = Math.max(0, examSession.limitSec - examSession.elapsedSec);
    els.examTimer.textContent = `⏱ ${formatTime(left)}`;
    els.examTimer.classList.toggle('low', left <= 120);
  } else {
    els.examTimer.textContent = `⏱ ${formatTime(examSession.elapsedSec)}`;
    els.examTimer.classList.remove('low');
  }
}

function renderExamBanner() {
  if (!examSession) {
    els.examBanner.hidden = true;
    els.examResultCard.hidden = true;
    return;
  }
  els.examBanner.hidden = false;
  els.btnFinishExam.hidden = examSession.finished;
  updateExamTimerDisplay();
}

async function finishExam(autoTimeout = false) {
  if (!examSession || examSession.finished) return;
  const total = examSession.questions.length;
  const unanswered = total - Object.keys(examSession.answers).length;
  if (!autoTimeout && unanswered > 0) {
    const ok = await appConfirm({
      title: 'Klausur auswerten?',
      message: `Es sind noch ${unanswered} ${unanswered === 1 ? 'Frage' : 'Fragen'} unbeantwortet. Klausur jetzt auswerten?`,
      confirmText: 'Jetzt auswerten',
    });
    if (!ok) return;
  }

  stopExamTimer();
  examSession.finished = true;

  for (const q of examSession.questions) {
    const a = examSession.answers[q.id];
    if (examSession.syncProgress && a !== undefined) {
      state.answers[q.id] = a;
    }
  }

  const stats = computeExamStats(examSession);
  const { correct, pct, passed } = stats;

  state.examHistory.unshift({
    date: new Date().toISOString(),
    scopeLabel: getScopeSummary().label,
    total,
    correct,
    pct,
    passed,
    elapsedSec: examSession.elapsedSec,
  });
  state.examHistory = state.examHistory.slice(0, 20);
  currentIdx = 0;
  saveActiveExamState();

  renderExamResultCard(stats);
  renderQuestion();
  if (autoTimeout) showToast('Zeit abgelaufen – Klausur wurde ausgewertet.');
}

function renderExamResultCard({ total, correct, wrong, pct, passed, byChapter }) {
  els.examResultCard.hidden = false;
  els.examResultCard.className = 'card exam-result ' + (passed ? 'passed' : 'failed');
  els.examResultCard.innerHTML = '';

  const head = document.createElement('div');
  head.className = 'exam-result-head';

  const left = document.createElement('div');
  const verdict = document.createElement('div');
  verdict.className = 'exam-verdict';
  verdict.textContent = passed
    ? `✓ Bestanden! ${pct}% (${correct} / ${total})`
    : `✗ Nicht bestanden: ${pct}% (${correct} / ${total})`;
  const sub = document.createElement('div');
  sub.className = 'muted-sm';
  sub.textContent = `Bestehensgrenze: 60 % · Benötigte Zeit: ${formatTime(examSession.elapsedSec)} · Fehler/Offen: ${wrong}`;
  left.append(verdict, sub);

  const actions = document.createElement('div');
  actions.className = 'btn-row';

  const btnWrongOnly = document.createElement('button');
  btnWrongOnly.type = 'button';
  btnWrongOnly.className = 'btn btn-sm ' + (examSession.reviewOnlyWrong ? 'btn-primary' : '');
  btnWrongOnly.textContent = 'Nur Fehler';
  btnWrongOnly.disabled = wrong === 0;
  btnWrongOnly.addEventListener('click', () => {
    examSession.reviewOnlyWrong = true;
    currentIdx = 0;
    renderExamResultCard({ total, correct, wrong, pct, passed, byChapter });
    renderQuestion();
  });

  const btnAllReview = document.createElement('button');
  btnAllReview.type = 'button';
  btnAllReview.className = 'btn btn-sm ' + (!examSession.reviewOnlyWrong ? 'btn-primary' : '');
  btnAllReview.textContent = 'Alle';
  btnAllReview.addEventListener('click', () => {
    examSession.reviewOnlyWrong = false;
    currentIdx = 0;
    renderExamResultCard({ total, correct, wrong, pct, passed, byChapter });
    renderQuestion();
  });

  actions.append(btnWrongOnly, btnAllReview);
  head.append(left, actions);
  els.examResultCard.appendChild(head);

  // Per-chapter breakdown badges
  const chWrap = document.createElement('div');
  chWrap.className = 'badges';
  [...byChapter.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'de', { numeric: true }))
    .forEach(([ch, stat]) => {
      const p = Math.round((stat.ok / stat.total) * 100);
      const b = document.createElement('span');
      b.className = 'badge';
      b.textContent = `${ch}: ${stat.ok}/${stat.total} (${p}%)`;
      chWrap.appendChild(b);
    });
  els.examResultCard.appendChild(chWrap);
}

async function exitExam({ goToLearn = false } = {}) {
  if (examSession && !examSession.finished) {
    const ok = await appConfirm({
      title: 'Klausur abbrechen?',
      message: 'Laufende Klausur wirklich abbrechen?',
      confirmText: 'Klausur abbrechen',
      cancelText: 'Weiterklausurieren',
      danger: true,
    });
    if (!ok) return false;
  }
  stopExamTimer();
  examSession = null;
  state.activeExam = null;
  saveState();
  els.examResultCard.hidden = true;
  currentIdx = 0;
  renderActiveChips();
  if (goToLearn) {
    switchView('learn');
  } else {
    renderQuestion();
  }
  return true;
}

function getGradeShortFromPct(pct) {
  const n = Number(pct) || 0;
  if (n >= 90) return 'Note 1';
  if (n >= 80) return 'Note 2';
  if (n >= 70) return 'Note 3';
  if (n >= 60) return 'Note 4';
  return '< 60 %';
}

function computeStudyStreakDays() {
  const log = state.srsDailyLog && typeof state.srsDailyLog === 'object' ? state.srsDailyLog : {};
  const todayKey = getLocalDayKey(new Date());
  const todayEntry = log[todayKey];
  const todayActive = Boolean(todayEntry && (Number(todayEntry.reviewed) || 0) > 0);
  let offset = todayActive ? 0 : 1;
  let streakDays = 0;
  while (offset < 3650) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const entry = log[getLocalDayKey(d)];
    if (entry && (Number(entry.reviewed) || 0) > 0) {
      streakDays++;
      offset++;
    } else {
      break;
    }
  }
  return { streakDays, todayActive };
}

async function startLeechSession(leechIds) {
  if (!Array.isArray(leechIds) || leechIds.length === 0) return;
  if (examSession && !(await exitExam())) return;
  startNewSession({
    title: 'Oft falsch (Problemfragen)',
    questionIds: leechIds,
    filters: {
      chapters: [],
      subtopics: [],
      statuses: [],
      drug: null,
      search: '',
    },
  });
  switchView('quiz');
}

// Statistics View
function renderStatsView() {
  renderExamScopeLists();
  updateScopeLabels();
  const pool = getScopedQuestions();
  const srsSummary = computeSrsScopeSummary();

  let answered = 0;
  let correct = 0;
  let wrong = 0;
  let marked = 0;
  let uncertain = 0;
  const leechEntries = [];

  const chStats = new Map();
  for (const q of pool) {
    if (!chStats.has(q.chapter)) {
      chStats.set(q.chapter, { total: 0, answered: 0, ok: 0, err: 0, marked: 0 });
    }
    const cs = chStats.get(q.chapter);
    cs.total++;
    const a = state.answers[q.id];
    if (a !== undefined) {
      answered++;
      cs.answered++;
      if (a === q.correct) {
        correct++;
        cs.ok++;
      } else {
        wrong++;
        cs.err++;
      }
    }
    if (state.marked[q.id]) {
      marked++;
      cs.marked++;
    }
    if (q.uncertain) uncertain++;
    const card = state.srs && state.srs[q.id];
    if (card && (Number(card.lapses) || 0) >= 2) {
      leechEntries.push({
        id: q.id,
        lapses: Number(card.lapses) || 0,
        difficulty: Number(card.difficulty) || 5,
      });
    }
  }
  leechEntries.sort((a, b) => b.lapses - a.lapses || b.difficulty - a.difficulty);
  const leechIds = leechEntries.map((x) => x.id);

  const { gradeCfg, plan, daysLeft } = srsSummary;
  const totalPool = pool.length;
  const openCount = Math.max(0, totalPool - answered);
  const progressPct = totalPool ? Math.round((answered / totalPool) * 100) : 0;
  const accNum = answered ? Math.round((correct / answered) * 100) : null;
  const acc = accNum !== null ? `${accNum}%` : '–';
  const targetPct = srsSummary.targetMinPct || gradeCfg.minPct;
  const hasExam = daysLeft != null && daysLeft >= 0 && Boolean(plan.examDate);

  const matureCount = srsSummary.examReadyCount;
  const youngCount = Math.max(0, srsSummary.reviewCount - srsSummary.examReadyCount);
  const learningCount = srsSummary.learningCount;
  const newCount = srsSummary.newIds.length;
  const readyPct = totalPool ? Math.round((matureCount / totalPool) * 100) : 0;

  // Header status badge (countdown + schedule health)
  if (els.statsPlanBadge) {
    if (hasExam) {
      const countdown =
        daysLeft === 0 ? 'Heute Klausur' : daysLeft === 1 ? 'Morgen Klausur' : `Noch ${daysLeft}d`;
      let statusTxt = '';
      let tone = 'is-ok';
      if (newCount === 0 && srsSummary.dueIds.length === 0) {
        statusTxt = 'Alles im Plan';
        tone = 'is-ok';
      } else if (srsSummary.needsGradeAdjustment || (srsSummary.realBufferDays != null && srsSummary.realBufferDays < 0)) {
        statusTxt = srsSummary.autoDailyNew > 0 ? `Knapp (${srsSummary.autoDailyNew} neu/Tag)` : 'Knapp';
        tone = 'is-err';
      } else if (srsSummary.realBufferDays != null && srsSummary.realBufferDays >= 3) {
        statusTxt = `Im Plan · ${srsSummary.realBufferDays}d Puffer`;
        tone = 'is-ok';
      } else if (srsSummary.realBufferDays != null && srsSummary.realBufferDays > 0) {
        statusTxt = `${srsSummary.realBufferDays}d Puffer`;
        tone = 'is-warn';
      } else {
        statusTxt = 'Im Plan';
        tone = 'is-warn';
      }
      els.statsPlanBadge.textContent = `${countdown} · ${statusTxt}`;
      els.statsPlanBadge.className = `overall-status-pill ${tone}`;
      els.statsPlanBadge.title =
        `Klausur: ${formatIsoDateDE(plan.examDate)} · Ziel: ${gradeCfg.label} (≥ ${targetPct}%)` +
        (newCount > 0 ? ` · Neuer Stoff vorauss. durch am ${srsSummary.finishDateDE}` : ' · Alle Fragen mindestens einmal gelernt');
      els.statsPlanBadge.hidden = false;
    } else {
      els.statsPlanBadge.hidden = true;
    }
  }

  // Sync bar mode toggle
  if (els.overallBarModeControl) {
    els.overallBarModeControl.querySelectorAll('input[name="overallBarMode"]').forEach((inp) => {
      inp.checked = inp.value === overallBarMode;
    });
  }

  const isMaturityMode = overallBarMode === 'maturity';
  if (els.statsOverallCount) {
    els.statsOverallCount.textContent = isMaturityMode
      ? `${matureCount}/${totalPool} reif`
      : `${answered}/${totalPool}`;
  }

  // Bar segments + target marker + legend
  const pctOf = (n) => (totalPool ? `${(n / totalPool) * 100}%` : '0%');
  if (els.statsOverallBar) {
    els.statsOverallBar.setAttribute('aria-valuenow', String(isMaturityMode ? readyPct : progressPct));
  }
  if (els.statsOverallSeg1 && els.statsOverallSeg2 && els.statsOverallSeg3) {
    if (isMaturityMode) {
      els.statsOverallSeg1.className = 'overall-bar-seg seg-mature';
      els.statsOverallSeg1.style.width = pctOf(matureCount);
      els.statsOverallSeg2.className = 'overall-bar-seg seg-young';
      els.statsOverallSeg2.style.width = pctOf(youngCount);
      els.statsOverallSeg3.className = 'overall-bar-seg seg-relearn';
      els.statsOverallSeg3.style.width = pctOf(learningCount);
    } else {
      els.statsOverallSeg1.className = 'overall-bar-seg seg-ok';
      els.statsOverallSeg1.style.width = pctOf(correct);
      els.statsOverallSeg2.className = 'overall-bar-seg seg-err';
      els.statsOverallSeg2.style.width = pctOf(wrong);
      els.statsOverallSeg3.className = 'overall-bar-seg';
      els.statsOverallSeg3.style.width = '0%';
    }
  }
  if (els.statsOverallTarget) {
    if (totalPool > 0 && targetPct > 0 && targetPct < 100) {
      els.statsOverallTarget.style.left = `${targetPct}%`;
      els.statsOverallTarget.title = `Zielmarke: ${targetPct} % (${gradeCfg.label})`;
      els.statsOverallTarget.hidden = false;
    } else {
      els.statsOverallTarget.hidden = true;
    }
  }
  if (els.statsOverallLegend) {
    const legendItems = isMaturityMode
      ? [
          { dot: 'seg-mature', label: 'Klausur-reif', count: matureCount },
          { dot: 'seg-young', label: 'Jung', count: youngCount },
          { dot: 'seg-relearn', label: 'Lernen', count: learningCount },
          { dot: 'seg-open', label: 'Neu', count: newCount },
        ]
      : [
          { dot: 'seg-ok', label: 'Richtig', count: correct },
          { dot: 'seg-err', label: 'Falsch', count: wrong },
          { dot: 'seg-open', label: 'Offen', count: openCount },
        ];
    els.statsOverallLegend.innerHTML = '';
    for (const item of legendItems) {
      const span = document.createElement('span');
      span.className = 'overall-legend-item';
      const dot = document.createElement('i');
      dot.className = `overall-dot ${item.dot}`;
      const txt = document.createTextNode(`${item.label} `);
      const num = document.createElement('strong');
      num.textContent = String(item.count);
      span.append(dot, txt, num);
      els.statsOverallLegend.appendChild(span);
    }
  }

  const progSub =
    openCount > 0 ? `${answered}/${totalPool} · ${openCount} offen` : `Alle ${totalPool} gekreuzt`;
  const progTitle =
    openCount > 0
      ? `${answered} von ${totalPool} Fragen beantwortet (${openCount} offen, ca. ${formatEstTimeShort(openCount)} neuer Stoff)`
      : `Alle ${totalPool} Fragen mindestens einmal beantwortet`;

  const accSub =
    answered > 0 ? `${correct} richtig · ${wrong} falsch` : 'Noch keine Antworten';
  const accCls =
    accNum === null ? '' : accNum >= targetPct ? 'ok' : accNum < 60 ? 'err' : '';

  const curGradeShort = getGradeShortFromPct(srsSummary.expectedExamPct);
  const forecastSub =
    hasExam && newCount > 0
      ? `Plan → ~${srsSummary.projectedExamPct}% · Ziel ${targetPct}%`
      : `${curGradeShort} · Ziel ≥ ${targetPct}%`;
  const forecastTitle =
    `Stand heute: ~${srsSummary.expectedExamPct}% (${curGradeShort})` +
    (srsSummary.studiedCount > 0 ? ` · Auf gelernte Fragen: ~${srsSummary.studiedExamPct}%` : '') +
    (hasExam ? ` · Mit Lernplan am Klausurtag: ~${srsSummary.projectedExamPct}%` : '') +
    ` · Ziel: ${gradeCfg.label} (≥ ${targetPct}%)`;
  const forecastCls =
    srsSummary.expectedExamPct >= targetPct
      ? 'ok'
      : answered > 0 && srsSummary.expectedExamPct < 60
        ? 'err'
        : '';

  const readySub =
    `${readyPct}% sicher` +
    (srsSummary.dueIds.length > 0
      ? ` · ${srsSummary.dueIds.length} fällig`
      : newCount > 0
        ? ` · ~${formatEstTimeShort(newCount)} neu`
        : ' · aktuell');
  const readyTitle = `${matureCount} klausur-reif, ${youngCount} jung, ${learningCount} im Lernen/Erneut, ${newCount} neu`;

  const tiles = [
    {
      val: `${progressPct}%`,
      lbl: 'Fortschritt',
      sub: progSub,
      title: progTitle,
      cls: progressPct === 100 ? 'ok' : '',
    },
    {
      val: acc,
      lbl: 'Trefferquote',
      sub: accSub,
      title: answered > 0 ? `Aktuelle Quote über ${answered} beantwortete Fragen` : '',
      cls: accCls,
    },
    {
      val: `~${srsSummary.expectedExamPct}%`,
      lbl: 'Klausur-Prognose',
      sub: forecastSub,
      title: forecastTitle,
      cls: forecastCls,
    },
    {
      val: `${matureCount} / ${totalPool}`,
      lbl: 'Klausur-reif',
      sub: readySub,
      title: readyTitle,
      cls: matureCount > 0 ? 'ok' : '',
    },
  ];

  els.statsKpiRow.innerHTML = '';
  for (const t of tiles) {
    const tile = document.createElement('div');
    tile.className = 'stats-tile';
    if (t.title) tile.title = t.title;
    const v = document.createElement('div');
    v.className = 'stats-tile-val' + (t.cls ? ' ' + t.cls : '');
    v.textContent = t.val;
    const l = document.createElement('div');
    l.className = 'stats-tile-lbl';
    l.textContent = t.lbl;
    const sub = document.createElement('div');
    sub.className = 'stats-tile-sub';
    sub.textContent = t.sub;
    tile.append(v, l, sub);
    els.statsKpiRow.appendChild(tile);
  }

  // Compact footer: left = streak & today's activity (+ last exam sim), right = quick-launch action chips
  if (els.statsOverallActivity) {
    const { streakDays, todayActive } = computeStudyStreakDays();
    const todayLog = srsSummary.todayLog || getTodaySrsLog();
    const todayRev = Number(todayLog.reviewed) || 0;
    const todayAcc = todayRev > 0 ? Math.round(((Number(todayLog.correct) || 0) / todayRev) * 100) : null;
    const curScopeLabel = getScopeSummary().label;
    const lastExam = (state.examHistory || []).find((h) => h && h.scopeLabel === curScopeLabel) || null;

    els.statsOverallActivity.innerHTML = '';

    const streakEl = document.createElement('span');
    streakEl.className = 'overall-act-item' + (streakDays > 0 && todayActive ? ' is-active' : '');
    streakEl.textContent =
      streakDays > 0
        ? `Serie: ${streakDays} ${streakDays === 1 ? 'Tag' : 'Tage'}`
        : 'Serie: 0 Tage';
    streakEl.title =
      streakDays > 0
        ? todayActive
          ? `${streakDays} Tage in Folge gelernt (heute aktiv)`
          : `${streakDays} Tage in Folge bis gestern – heute noch offen`
        : 'Noch keine aktive Lernserie';
    els.statsOverallActivity.appendChild(streakEl);

    const todayEl = document.createElement('span');
    todayEl.className = 'overall-act-item';
    todayEl.textContent =
      todayRev > 0
        ? `Heute: ${todayRev} (${todayAcc}%)`
        : 'Heute: 0 Fragen';
    todayEl.title =
      todayRev > 0
        ? `Heute ${todayRev} Fragen beantwortet (${todayLog.correct || 0} richtig, ${todayLog.newLearned || 0} neu)`
        : 'Heute noch keine Fragen beantwortet';
    els.statsOverallActivity.appendChild(todayEl);

    if (lastExam) {
      const simEl = document.createElement('span');
      simEl.className = 'overall-act-item' + (lastExam.passed ? ' is-ok' : ' is-err');
      simEl.textContent = `Letzte Simulation: ${lastExam.pct}%`;
      simEl.title = `${lastExam.correct}/${lastExam.total} richtig (${lastExam.passed ? 'Bestanden' : 'Nicht bestanden'})`;
      els.statsOverallActivity.appendChild(simEl);
    }
  }

  if (els.statsOverallActions) {
    els.statsOverallActions.innerHTML = '';
    const actions = [
      {
        label: `Fehler (${wrong})`,
        title: `${wrong} falsch beantwortete Fragen im aktuellen Bereich kreuzen`,
        disabled: wrong === 0,
        tone: wrong > 0 ? 'is-err' : '',
        onClick: () => jumpToFilter('ALL', 'WRONG'),
      },
      {
        label: `Oft falsch (${leechIds.length})`,
        title: `${leechIds.length} Problemfragen mit ≥ 2 Fehlversuchen (Lapses) gezielt üben`,
        disabled: leechIds.length === 0,
        tone: leechIds.length > 0 ? 'is-warn' : '',
        onClick: () => startLeechSession(leechIds),
      },
      {
        label: `Markiert ★ (${marked})`,
        title: `${marked} markierte Fragen kreuzen`,
        disabled: marked === 0,
        tone: '',
        onClick: () => jumpToFilter('ALL', 'MARKED'),
      },
      {
        label: `Offen (${openCount})`,
        title: `${openCount} noch offene Fragen kreuzen`,
        disabled: openCount === 0,
        tone: '',
        onClick: () => jumpToFilter('ALL', 'UNANSWERED'),
      },
    ];
    for (const act of actions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-xs overall-action-btn' + (act.tone ? ' ' + act.tone : '');
      btn.textContent = act.label;
      btn.title = act.title;
      btn.disabled = act.disabled;
      btn.addEventListener('click', act.onClick);
      els.statsOverallActions.appendChild(btn);
    }
  }

  renderPlanAnalytics(srsSummary);

  const sortMode =
    document.querySelector('input[name="chapterSort"]:checked')?.value === 'weakest' ? 'weakest' : 'chapter';

  els.chapterStatsList.innerHTML = '';
  [...chStats.entries()]
    .sort((a, b) => {
      if (sortMode === 'weakest') {
        const sa = a[1];
        const sb = b[1];
        // Kapitel mit Fehlern zuerst (nach Quote aufsteigend, dann meiste Fehler), dann ungesehene
        const aHasAns = sa.answered > 0 ? 1 : 0;
        const bHasAns = sb.answered > 0 ? 1 : 0;
        if (aHasAns !== bHasAns) return bHasAns - aHasAns;
        if (aHasAns && bHasAns) {
          const accA = sa.ok / sa.answered;
          const accB = sb.ok / sb.answered;
          if (Math.abs(accA - accB) > 0.001) return accA - accB;
          if (sa.err !== sb.err) return sb.err - sa.err;
        }
      }
      return a[0].localeCompare(b[0], 'de', { numeric: true });
    })
    .forEach(([ch, s]) => {
      const row = document.createElement('div');
      row.className = 'chapter-row';

      const openCount = s.total - s.answered;
      const smartMode = s.err > 0 ? 'WRONG' : openCount > 0 ? 'UNANSWERED' : 'ALL';
      const smartHint =
        smartMode === 'WRONG'
          ? `${s.err} Fehler in diesem Kapitel kreuzen`
          : smartMode === 'UNANSWERED'
            ? `${openCount} offene Fragen in diesem Kapitel kreuzen`
            : 'Alle Fragen in diesem Kapitel kreuzen';

      const top = document.createElement('div');
      top.className = 'chapter-row-top chapter-stats-top';

      const nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className = 'chapter-name-btn';
      nameBtn.textContent = ch;
      nameBtn.title = smartHint;
      nameBtn.addEventListener('click', () => jumpToFilter(ch, smartMode));

      const metaCount = document.createElement('span');
      metaCount.className = 'chapter-meta chapter-meta-count';
      metaCount.textContent = `${s.answered}/${s.total}`;

      const metaAcc = document.createElement('span');
      metaAcc.className = 'chapter-meta chapter-meta-acc';
      metaAcc.textContent = s.answered ? `${Math.round((s.ok / s.answered) * 100)}%` : '–';

      const btnErr = document.createElement('button');
      btnErr.type = 'button';
      btnErr.className = 'btn btn-xs';
      btnErr.textContent = 'Fehler';
      btnErr.title = `${s.err} Fehler in diesem Kapitel kreuzen`;
      btnErr.disabled = s.err === 0;
      btnErr.addEventListener('click', () => jumpToFilter(ch, 'WRONG'));

      const btnOpen = document.createElement('button');
      btnOpen.type = 'button';
      btnOpen.className = 'btn btn-xs';
      btnOpen.textContent = 'Offen';
      btnOpen.title = `${openCount} offene Fragen in diesem Kapitel kreuzen`;
      btnOpen.disabled = openCount === 0;
      btnOpen.addEventListener('click', () => jumpToFilter(ch, 'UNANSWERED'));

      const btnAll = document.createElement('button');
      btnAll.type = 'button';
      btnAll.className = 'btn btn-xs';
      btnAll.textContent = 'Alle';
      btnAll.title = `Alle ${s.total} Fragen in diesem Kapitel kreuzen`;
      btnAll.addEventListener('click', () => jumpToFilter(ch, 'ALL'));

      top.append(nameBtn, metaCount, metaAcc, btnErr, btnOpen, btnAll);

      const bar = document.createElement('div');
      bar.className = 'dual-bar';
      const okBar = document.createElement('div');
      okBar.className = 'dual-bar-ok';
      okBar.style.width = `${(s.ok / s.total) * 100}%`;
      const errBar = document.createElement('div');
      errBar.className = 'dual-bar-err';
      errBar.style.width = `${(s.err / s.total) * 100}%`;
      bar.append(okBar, errBar);

      row.append(top, bar);
      els.chapterStatsList.appendChild(row);
    });
}

function getSavedSessionForScope() {
  const scopeKey = getScopeKey();
  return (
    (state.lastSessionByScope && state.lastSessionByScope[scopeKey]) ||
    (scopeKey === 'allg' ? state.lastSession : null)
  );
}

function restoreQuizSession() {
  const activeSess = getActiveSession();
  if (activeSess) {
    const qs = getSessionQuestions(activeSess);
    if (qs.length > 0) {
      clearFreshRound();
      currentIdx = Math.max(0, Math.min(activeSess.currentIdx || 0, qs.length - 1));
      renderActiveChips();
      renderDrugs();
      renderQuestion();
      return true;
    }
    state.activeSessionId = null;
    saveState();
  }

  const last = getSavedSessionForScope();
  if (!last) {
    clearFreshRound();
    applyFilters();
    adoptLegacyProgressAsSession();
    return Boolean(getActiveSession());
  }

  const scoped = getScopedQuestions();
  const validChapters = new Set(scoped.map((q) => q.chapter));
  const validSubtopics = new Set(scoped.map((q) => q.subtopic));

  selectedChapters.clear();
  selectedSubtopics.clear();
  selectedStatuses.clear();

  if (Array.isArray(last.chapters)) {
    last.chapters.forEach((c) => {
      if (validChapters.has(c)) selectedChapters.add(c);
    });
  } else if (last.chapter && validChapters.has(last.chapter)) {
    selectedChapters.add(last.chapter);
  }

  if (Array.isArray(last.subtopics)) {
    last.subtopics.forEach((s) => {
      if (validSubtopics.has(s)) selectedSubtopics.add(s);
    });
  } else if (last.subtopic && validSubtopics.has(last.subtopic)) {
    selectedSubtopics.add(last.subtopic);
  }

  if (Array.isArray(last.statuses)) {
    last.statuses.forEach((st) => {
      if (STATUS_LABEL_MAP.has(st)) selectedStatuses.add(st);
    });
  }

  activeDrugFilter = typeof last.drug === 'string' && last.drug ? last.drug : null;
  els.search.value = typeof last.search === 'string' ? last.search : '';
  listShuffleSeed = typeof last.listShuffleSeed === 'number' ? last.listShuffleSeed : null;

  freshRound = hasActiveFilters() ? loadFreshRoundFromSession(getScopeKey()) : null;
  if (!freshRound) saveFreshRoundToSession();

  renderChapterOptions();
  updateSubtopicOptions();
  renderStatusOptions();
  updateMultiSelectLabels();
  applyFilters(last.questionId ?? null, {
    keepShuffle: listShuffleSeed != null,
    fallbackIndex: typeof last.questionIndex === 'number' ? last.questionIndex : 0,
    pinPreserveId: true,
  });
  adoptLegacyProgressAsSession();
  return true;
}

function resumeLastSession() {
  if (examSession) {
    switchView('quiz');
    return;
  }
  clearFreshRound();
  const scoped = getScopedQuestions();
  const last = getSavedSessionForScope();
  activeDrugFilter = null;
  els.search.value = '';
  selectedChapters.clear();
  selectedSubtopics.clear();
  selectedStatuses.clear();

  if (last) {
    const validChapters = new Set(scoped.map((q) => q.chapter));
    const validSubtopics = new Set(scoped.map((q) => q.subtopic));
    if (Array.isArray(last.chapters)) {
      last.chapters.forEach((c) => { if (validChapters.has(c)) selectedChapters.add(c); });
    } else if (last.chapter && validChapters.has(last.chapter)) {
      selectedChapters.add(last.chapter);
    }
    if (Array.isArray(last.subtopics)) {
      last.subtopics.forEach((s) => { if (validSubtopics.has(s)) selectedSubtopics.add(s); });
    } else if (last.subtopic && validSubtopics.has(last.subtopic)) {
      selectedSubtopics.add(last.subtopic);
    }
  }

  renderChapterOptions();
  updateSubtopicOptions();
  renderStatusOptions();
  updateMultiSelectLabels();
  applyFilters();

  // Prefer the next unanswered question from where the user left off (or the first unanswered overall)
  let targetIdx = -1;
  if (last && last.questionId != null) {
    const lastIdx = filtered.findIndex((q) => q.id === last.questionId);
    if (lastIdx >= 0) {
      for (let i = lastIdx; i < filtered.length; i++) {
        if (state.answers[filtered[i].id] === undefined) {
          targetIdx = i;
          break;
        }
      }
    }
  }
  if (targetIdx < 0) {
    targetIdx = filtered.findIndex((q) => state.answers[q.id] === undefined);
  }
  currentIdx = targetIdx >= 0 ? targetIdx : 0;
  switchView('quiz');
}

async function jumpToFilter(chapterVal, statusVal) {
  if (examSession && !(await exitExam())) return;
  state.activeSessionId = null;
  activeDrugFilter = null;
  els.search.value = '';
  selectedChapters.clear();
  selectedSubtopics.clear();
  selectedStatuses.clear();

  if (chapterVal && chapterVal !== 'ALL') selectedChapters.add(chapterVal);
  if (statusVal === 'WEAK') {
    selectedStatuses.add('WRONG');
    selectedStatuses.add('MARKED');
  } else if (statusVal && statusVal !== 'ALL') {
    selectedStatuses.add(statusVal);
  }

  renderChapterOptions();
  updateSubtopicOptions();
  renderStatusOptions();
  updateMultiSelectLabels();
  applyFilters(null, { fresh: true, forceFresh: true });

  const statusOverride =
    statusVal === 'ALL'
      ? 'Alle'
      : statusVal === 'WRONG'
        ? 'Fehler'
        : statusVal === 'UNANSWERED'
          ? 'Offen'
          : statusVal === 'MARKED'
            ? 'Markiert'
            : statusVal === 'WEAK'
              ? 'Fehler + Markiert'
              : null;
  const title = buildSessionTitle({
    chapters: [...selectedChapters],
    subtopics: [...selectedSubtopics],
    statuses: [...selectedStatuses],
    statusOverride,
  });

  if (filtered.length > 0) {
    startNewSession({
      title,
      questionIds: filtered.map((q) => q.id),
      filters: {
        chapters: [...selectedChapters],
        subtopics: [...selectedSubtopics],
        statuses: [...selectedStatuses],
        drug: null,
        search: '',
      },
    });
  }
  switchView('quiz');
}

// Sidebar Heatmap Overview
function renderSidebarHeatmap(listArg = null, scrollToCurrent = false) {
  if (!els.secHeatmap || !els.sidebarHeatmap || !els.heatmapCount) return;

  const isSrs = Boolean(srsSession && !examSession);
  const list = isSrs
    ? (Array.isArray(srsSession.initialQueue) && srsSession.initialQueue.length
        ? srsSession.initialQueue
        : srsSession.queue
      )
        .map((id) => QUESTION_BY_ID.get(id))
        .filter(Boolean)
    : listArg || getActiveList();

  const activeSrsQid = isSrs ? srsSession.queue[0] : null;
  if (isSrs) {
    const queueSet = new Set(srsSession.queue);
    const resMap = srsSession.results || {};
    let doneNow = 0;
    for (const q of list) {
      if (!queueSet.has(q.id) || resMap[q.id] === 'ok') doneNow++;
    }
    els.heatmapCount.textContent = list.length ? `${doneNow} / ${list.length}` : '0 / 0';
  } else {
    els.heatmapCount.textContent = list.length ? `${currentIdx + 1} / ${list.length}` : '0 / 0';
  }

  if (!els.secHeatmap.open) return;

  els.sidebarHeatmap.innerHTML = '';
  if (list.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'muted-sm';
    empty.textContent = 'Keine Fragen in der Auswahl.';
    els.sidebarHeatmap.appendChild(empty);
    return;
  }

  const groupByChapter = !examSession && !isSrs && listShuffleSeed == null && !getActiveSession()?.shuffled;
  const srsQueueSet = isSrs ? new Set(srsSession.queue) : null;
  const srsResults = isSrs && srsSession.results ? srsSession.results : null;
  const frag = document.createDocumentFragment();
  let currentCell = null;
  let prevChapter = null;

  list.forEach((q, idx) => {
    if (groupByChapter && prevChapter !== null && q.chapter !== prevChapter) {
      const brk = document.createElement('span');
      brk.className = 'hm-chapter-break';
      brk.setAttribute('aria-hidden', 'true');
      frag.appendChild(brk);
    }
    prevChapter = q.chapter;

    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'hm-cell';
    let statusLabel = 'Offen';

    if (isSrs) {
      const res = srsResults ? srsResults[q.id] : null;
      const inQueue = srsQueueSet.has(q.id);
      if (!inQueue || res === 'ok') {
        cell.classList.add('ok');
        statusLabel = 'Richtig (erledigt)';
      } else if (res === 'err') {
        cell.classList.add('err');
        statusLabel = 'Falsch (kommt nochmal)';
      }
      if (q.id === activeSrsQid) {
        cell.classList.add('current');
        currentCell = cell;
      }
    } else {
      const ans = getAnswerFor(q.id);
      if (ans !== undefined) {
        if (examSession && !examSession.finished) {
          cell.classList.add('exam-answered');
          statusLabel = 'Beantwortet';
        } else if (ans === q.correct) {
          cell.classList.add('ok');
          statusLabel = 'Richtig';
        } else {
          cell.classList.add('err');
          statusLabel = 'Falsch';
        }
      }
      if (idx === currentIdx) {
        cell.classList.add('current');
        currentCell = cell;
      }
    }
    if (state.marked[q.id]) cell.classList.add('marked');

    const topicParts = [];
    if (q.chapter) topicParts.push(q.chapter);
    if (q.subtopic && q.subtopic !== q.chapter) topicParts.push(q.subtopic);
    const topicTxt = topicParts.length ? ` – ${topicParts.join(' · ')}` : '';
    const markTxt = state.marked[q.id] ? ' · ★ Markiert' : '';
    const uncTxt = q.uncertain ? ' · * Unsicher' : '';
    cell.title = `Frage ${idx + 1} (Orig. #${q.id})${topicTxt} · ${statusLabel}${markTxt}${uncTxt}`;
    cell.setAttribute('aria-label', cell.title);
    cell.addEventListener('click', () => {
      if (isSrs && srsSession) {
        if (q.id === srsSession.queue[0] && !srsSession.currentAnswered) {
          setDrawerOpen(false);
          return;
        }
        if (srsSession.currentAnswered) {
          commitCurrentSrsAnswer();
          if (srsSession.endless && srsSession.queue.length === 0) {
            enqueueEndlessSrsCard();
          }
          updatePlanDueBadge();
          if (srsSession.queue.length === 0) {
            const done = srsSession.doneCount;
            clearActiveSrsState();
            switchView('learn');
            showToast(`Anki-Runde abgeschlossen! ${done} Fragen gelernt.`);
            return;
          }
        }
        const qPos = srsSession.queue.indexOf(q.id);
        if (qPos < 0) {
          saveActiveSrsState();
          renderQuestion();
          showToast('Diese Frage wurde in dieser Runde bereits richtig beantwortet.');
          return;
        }
        if (qPos > 0) {
          const [picked] = srsSession.queue.splice(qPos, 1);
          srsSession.queue.unshift(picked);
        }
        currentIdx = 0;
        saveActiveSrsState();
        renderQuestion();
        setDrawerOpen(false);
        return;
      }
      currentIdx = idx;
      renderQuestion();
      setDrawerOpen(false);
    });
    frag.appendChild(cell);
  });

  els.sidebarHeatmap.appendChild(frag);
  scheduleHeatmapAutoHeight();
  if (currentCell && (scrollToCurrent || els.sidebarHeatmap.scrollHeight > els.sidebarHeatmap.clientHeight + 2)) {
    currentCell.scrollIntoView({ block: 'nearest' });
  }
}

let heatmapAutoHeightRaf = null;
function syncHeatmapAutoHeight() {
  if (!els.secHeatmap || !els.sidebarHeatmap || !els.quizCard || !els.sidebarPanel) return;
  if (
    !els.secHeatmap.open ||
    activeView !== 'quiz' ||
    els.quizCard.hidden ||
    window.innerWidth <= 960
  ) {
    els.sidebarHeatmap.style.maxHeight = '';
    return;
  }

  const layout = els.sidebarPanel.parentElement;
  if (!layout) return;
  const layoutRect = layout.getBoundingClientRect();
  const sbRect = els.sidebarPanel.getBoundingClientRect();
  const gridRect = els.sidebarHeatmap.getBoundingClientRect();
  const quizRect = els.quizCard.getBoundingClientRect();
  if (quizRect.height <= 0 || gridRect.width <= 0) return;

  // Scroll-invariant document coordinates so sticky sidebar never jitters while scrolling
  const layoutTopDoc = layoutRect.top + window.scrollY;
  const quizBottomDoc = quizRect.bottom + window.scrollY;
  const gridOffsetInSidebar = (gridRect.top - sbRect.top) + els.sidebarPanel.scrollTop;
  const gridTopDocAtRest = layoutTopDoc + gridOffsetInSidebar;
  // Constant bottom chrome: collapsible-body bottom padding (~9px) + resize handle (~10px) + border (~1px)
  const bottomChrome = 20;

  if (els.secHeatmap.classList.contains('has-custom-height')) {
    els.sidebarHeatmap.style.maxHeight = '';
    return;
  }

  const maxGridH = Math.max(88, Math.floor(quizBottomDoc - gridTopDocAtRest - bottomChrome));
  const nextMaxH = `${maxGridH}px`;
  if (els.sidebarHeatmap.style.maxHeight !== nextMaxH) {
    els.sidebarHeatmap.style.maxHeight = nextMaxH;
  }
  const activeCell = els.sidebarHeatmap.querySelector('.hm-cell.current');
  if (activeCell && els.sidebarHeatmap.scrollHeight > els.sidebarHeatmap.clientHeight + 2) {
    activeCell.scrollIntoView({ block: 'nearest' });
  }
}

function scheduleHeatmapAutoHeight() {
  if (heatmapAutoHeightRaf) cancelAnimationFrame(heatmapAutoHeightRaf);
  heatmapAutoHeightRaf = requestAnimationFrame(() => {
    heatmapAutoHeightRaf = null;
    syncHeatmapAutoHeight();
  });
}

function initHeatmapAutoHeight() {
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => scheduleHeatmapAutoHeight());
    if (els.quizCard) ro.observe(els.quizCard);
    if (els.sidebarSortable) ro.observe(els.sidebarSortable);
    if (els.sidebarHeatmap) ro.observe(els.sidebarHeatmap);
  }
  if (typeof MutationObserver === 'function' && els.sidebarHeatmap) {
    const mo = new MutationObserver(() => scheduleHeatmapAutoHeight());
    mo.observe(els.sidebarHeatmap, { childList: true });
  }
  window.addEventListener('resize', scheduleHeatmapAutoHeight);
}

function triggerFileDownload(blobOrUrl, filename) {
  const a = document.createElement('a');
  let revokeUrl = null;
  if (typeof blobOrUrl === 'string') {
    a.href = blobOrUrl;
  } else {
    revokeUrl = URL.createObjectURL(blobOrUrl);
    a.href = revokeUrl;
  }
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (revokeUrl) {
    setTimeout(() => URL.revokeObjectURL(revokeUrl), 1500);
  }
}

let ankiExportInFlight = false;

async function handleAnkiExport(triggerBtn, { forcePersonalized = false } = {}) {
  if (ankiExportInFlight) return;
  const hasProgress =
    Object.keys(state.answers || {}).length > 0 ||
    Object.keys(state.srs || {}).length > 0 ||
    Object.keys(state.marked || {}).length > 0;

  if (!forcePersonalized && !hasProgress) {
    triggerFileDownload('/downloads/pharma_gesamt_anki.apkg', 'Pharma_MLU_Halle_Anki.apkg');
    showToast('Anki-Deck wird heruntergeladen.');
    return;
  }

  ankiExportInFlight = true;
  const origHtml = triggerBtn ? triggerBtn.innerHTML : '';
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = 'Erstelle .apkg…';
  }
  try {
    const mod = await import('/anki-export.js?v=132');
    const { blob, filename, stats } = await mod.exportPersonalizedAnkiDeck({
      questions: ALL_QUESTIONS,
      state,
    });
    triggerFileDownload(blob, filename);
    const parts = [];
    if (stats.reviewCount) parts.push(`${stats.reviewCount} richtig`);
    if (stats.learningCount) parts.push(`${stats.learningCount} fällig/falsch`);
    if (stats.flaggedCount) parts.push(`${stats.flaggedCount} ★`);
    const summary = parts.length ? ` (${parts.join(' · ')})` : ' (neutral)';
    showToast(`✓ Anki-Deck mit Fortschritt exportiert${summary}`);
  } catch (err) {
    console.error('Anki export failed:', err);
    showToast(`Export fehlgeschlagen: ${err?.message || err}`);
  } finally {
    ankiExportInFlight = false;
    if (triggerBtn) {
      triggerBtn.disabled = false;
      triggerBtn.innerHTML = origHtml;
    }
  }
}

// ---------------------------------------------------------------------------
// Geräte-Sync (Handy, Tablet & Laptop) über /api/sync mit geheimem Sync-Code
// ---------------------------------------------------------------------------
const SYNC_CODE_KEY = 'pharma_sync_code_v1';
const SYNC_META_KEY = 'pharma_sync_meta_v1';
const SYNC_BACKUP_KEY = 'pharma_sync_backup_v1';
const SYNC_DEVICE_ID_KEY = 'pharma_sync_device_id_v1';
const SYNC_DEVICES_KEY = 'pharma_sync_devices_v1';
const SYNC_PUSH_DELAY_MS = 3000;
const SYNC_POLL_MS = 60 * 1000;
const SYNC_STARTUP_WAIT_MS = 2500;
const SYNC_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// Gerätespezifische UI-/Sitzungszustände, die NICHT synchronisiert werden
const SYNC_DEVICE_LOCAL_KEYS = new Set([
  'theme',
  'mode',
  'activeView',
  'sidebarOrder',
  'sidebarHeights',
  'filtersOpen',
  'drugsOpen',
  'heatmapOpen',
  'formulaHintOpen',
  'calcNotesOpen',
  'diagramOpen',
  'diagramsDefaultOpen',
  'examScopes',
  'examSetup',
  'optionSeed',
  'lastSession',
  'lastSessionByScope',
  'activeExam',
  'activeSrs',
  'activeSessionId',
  'paceSamples',
]);

let syncApplying = false;
let syncPushTimer = null;
let syncInFlight = null;
let syncQueued = false;
let syncAppReady = false;
let syncPendingJoin = false;
let syncStatus = { kind: 'off', at: 0, message: '' };
let syncDevices = loadSyncDevicesCache();

function getSyncCode() {
  try {
    return localStorage.getItem(SYNC_CODE_KEY) || '';
  } catch (_) {
    return '';
  }
}

function getSyncDeviceId() {
  try {
    let id = localStorage.getItem(SYNC_DEVICE_ID_KEY) || '';
    if (/^[a-zA-Z0-9_-]{8,64}$/.test(id)) return id;
    if (typeof crypto?.randomUUID === 'function') {
      id = crypto.randomUUID();
    } else {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      id = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    localStorage.setItem(SYNC_DEVICE_ID_KEY, id);
    return id;
  } catch (_) {
    return '';
  }
}

function getSyncDeviceName() {
  const ua = navigator.userAgent || '';
  const platform = navigator.userAgentData?.platform || navigator.platform || '';
  let os = 'Gerät';
  if (/iPhone/i.test(ua)) os = 'iPhone';
  else if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) os = 'iPad';
  else if (/Android/i.test(ua)) os = /Mobile/i.test(ua) ? 'Android-Handy' : 'Android-Tablet';
  else if (/CrOS/i.test(ua)) os = 'Chromebook';
  else if (/Win/i.test(platform) || /Windows/i.test(ua)) os = 'Windows';
  else if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(platform) || /Linux/i.test(ua)) os = 'Linux';

  let browser = '';
  if (/Edg\//i.test(ua) || /EdgiOS|EdgA/i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/Firefox|FxiOS/i.test(ua)) browser = 'Firefox';
  else if (/CriOS|Chrome/i.test(ua)) browser = 'Chrome';
  else if (/Safari/i.test(ua)) browser = 'Safari';

  return browser ? `${os} · ${browser}` : os;
}

function loadSyncDevicesCache() {
  try {
    const raw = JSON.parse(localStorage.getItem(SYNC_DEVICES_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((d) => d && typeof d.id === 'string' && d.id);
  } catch (_) {
    return [];
  }
}

function setSyncDevices(list) {
  if (!Array.isArray(list)) return;
  syncDevices = list.filter((d) => d && typeof d.id === 'string' && d.id);
  try {
    localStorage.setItem(SYNC_DEVICES_KEY, JSON.stringify(syncDevices));
  } catch (_) {}
}

function handleSyncRevoked() {
  try {
    localStorage.removeItem(SYNC_CODE_KEY);
    localStorage.removeItem(SYNC_META_KEY);
    localStorage.removeItem(SYNC_DEVICES_KEY);
  } catch (_) {}
  syncDevices = [];
  syncPendingJoin = false;
  clearTimeout(syncPushTimer);
  syncPushTimer = null;
  setSyncStatus('off');
  showToast('Dieses Gerät wurde vom Sync getrennt.');
}

function formatSyncCode(raw) {
  const clean = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return clean.match(/.{1,4}/g)?.join('-') || '';
}

function generateSyncCode() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let out = '';
  for (const b of bytes) out += SYNC_CODE_ALPHABET[b % SYNC_CODE_ALPHABET.length];
  return formatSyncCode(out);
}

function loadSyncMeta() {
  try {
    const m = JSON.parse(localStorage.getItem(SYNC_META_KEY) || '{}');
    return {
      lastRev: Number(m.lastRev) || 0,
      lastHash: typeof m.lastHash === 'string' ? m.lastHash : '',
      changedAt: Number(m.changedAt) || 0,
      lastSyncAt: Number(m.lastSyncAt) || 0,
    };
  } catch (_) {
    return { lastRev: 0, lastHash: '', changedAt: 0, lastSyncAt: 0 };
  }
}

function saveSyncMeta(meta) {
  try {
    localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
  } catch (_) {}
}

function hashSyncString(str) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822507);
  }
  return `${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}:${str.length}`;
}

function buildSyncPayload(src = state) {
  const out = {};
  for (const key of Object.keys(src).sort()) {
    if (SYNC_DEVICE_LOCAL_KEYS.has(key)) continue;
    out[key] = src[key];
  }
  return out;
}

function syncObj(v) {
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}

// Zusammenführen, wenn auf beiden Geräten seit dem letzten Sync gelernt wurde
function mergeSyncPayloads(local, remote, localIsNewer) {
  const primary = localIsNewer ? local : remote;
  const secondary = localIsNewer ? remote : local;
  const out = { ...secondary, ...primary };

  // SRS-Karten: jüngste Wiederholung gewinnt
  const lSrs = syncObj(local.srs);
  const rSrs = syncObj(remote.srs);
  const srs = { ...rSrs };
  for (const [id, card] of Object.entries(lSrs)) {
    const other = srs[id];
    if (!other || (Number(card?.lastReview) || 0) >= (Number(other?.lastReview) || 0)) srs[id] = card;
  }
  out.srs = srs;

  // Antworten: Vereinigung, bei Konflikt die zuletzt beantwortete Version
  const lAns = syncObj(local.answers);
  const rAns = syncObj(remote.answers);
  const answers = { ...syncObj(secondary.answers), ...syncObj(primary.answers) };
  for (const id of Object.keys(answers)) {
    if (id in lAns && id in rAns && lAns[id] !== rAns[id]) {
      const lt = Number(lSrs[id]?.lastReview) || 0;
      const rt = Number(rSrs[id]?.lastReview) || 0;
      if (lt !== rt) answers[id] = lt > rt ? lAns[id] : rAns[id];
    }
  }
  out.answers = answers;

  for (const key of ['marked', 'struck', 'stmtMarks', 'calcNotes', 'srsPlanByScope']) {
    out[key] = { ...syncObj(secondary[key]), ...syncObj(primary[key]) };
  }

  // Textmarker-Highlights: Bereiche pro Frage zusammenführen
  const highlights = { ...syncObj(secondary.highlights) };
  for (const [qid, ranges] of Object.entries(syncObj(primary.highlights))) {
    const combined = normalizeHighlightRanges([...(highlights[qid] || []), ...(Array.isArray(ranges) ? ranges : [])]);
    if (combined.length > 0) highlights[qid] = combined;
  }
  out.highlights = highlights;

  // Tageslog: pro Tag das Maximum (keine Doppelzählung)
  const log = { ...syncObj(remote.srsDailyLog) };
  for (const [day, entry] of Object.entries(syncObj(local.srsDailyLog))) {
    const other = log[day];
    if (!other || typeof other !== 'object') {
      log[day] = entry;
      continue;
    }
    const ids = [...new Set([...(other.newLearnedIds || []), ...(entry?.newLearnedIds || [])])];
    log[day] = {
      ...other,
      ...entry,
      reviewed: Math.max(other.reviewed || 0, entry?.reviewed || 0),
      newLearned: Math.max(other.newLearned || 0, entry?.newLearned || 0, ids.length),
      correct: Math.max(other.correct || 0, entry?.correct || 0),
      newLearnedIds: ids,
    };
  }
  out.srsDailyLog = log;

  // Heutige Anki-Runde pro Klausur-Scope
  const today = { ...syncObj(secondary.srsTodayByScope) };
  for (const [scope, entry] of Object.entries(syncObj(primary.srsTodayByScope))) {
    const other = today[scope];
    if (!other || !entry || other.date !== entry.date) {
      if (!other || !entry || String(entry.date || '') >= String(other.date || '')) today[scope] = entry;
      continue;
    }
    today[scope] = {
      ...other,
      ...entry,
      questionIds: [...new Set([...(entry.questionIds || []), ...(other.questionIds || [])])],
      results: { ...syncObj(other.results), ...syncObj(entry.results) },
    };
  }
  out.srsTodayByScope = today;

  // Lernsitzungen: pro ID zusammenführen (neuere updatedAt gewinnt bei Konflikt)
  const sessMap = new Map();
  for (const s of [...(Array.isArray(secondary.sessions) ? secondary.sessions : []), ...(Array.isArray(primary.sessions) ? primary.sessions : [])]) {
    if (!s || typeof s.id !== 'string') continue;
    const prev = sessMap.get(s.id);
    if (!prev) {
      sessMap.set(s.id, s);
      continue;
    }
    const sIsNewer = String(s.updatedAt || '') >= String(prev.updatedAt || '');
    const newer = sIsNewer ? s : prev;
    const older = sIsNewer ? prev : s;
    const mergedHighlights = { ...syncObj(older.highlights) };
    for (const [qid, ranges] of Object.entries(syncObj(newer.highlights))) {
      const combined = normalizeHighlightRanges([...(mergedHighlights[qid] || []), ...(Array.isArray(ranges) ? ranges : [])]);
      if (combined.length > 0) mergedHighlights[qid] = combined;
    }
    sessMap.set(s.id, {
      ...older,
      ...newer,
      answers: { ...syncObj(older.answers), ...syncObj(newer.answers) },
      struck: { ...syncObj(older.struck), ...syncObj(newer.struck) },
      stmtMarks: { ...syncObj(older.stmtMarks), ...syncObj(newer.stmtMarks) },
      calcNotes: { ...syncObj(older.calcNotes), ...syncObj(newer.calcNotes) },
      highlights: mergedHighlights,
    });
  }
  out.sessions = [...sessMap.values()].sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));

  // Klausur-Liste (myExams): pro scopeId zusammenführen
  const examMap = new Map();
  for (const e of [...(Array.isArray(secondary.myExams) ? secondary.myExams : []), ...(Array.isArray(primary.myExams) ? primary.myExams : [])]) {
    if (!e || typeof e.scopeId !== 'string') continue;
    examMap.set(e.scopeId, e);
  }
  out.myExams = [...examMap.values()].sort((a, b) => String(a.examDate || '9999-99-99').localeCompare(String(b.examDate || '9999-99-99')));

  // Klausur-Historie: Vereinigung
  const histMap = new Map();
  for (const h of [...(Array.isArray(remote.examHistory) ? remote.examHistory : []), ...(Array.isArray(local.examHistory) ? local.examHistory : [])]) {
    if (!h || typeof h !== 'object') continue;
    histMap.set(`${h.date}|${h.total}|${h.correct}|${h.elapsedSec}`, h);
  }
  out.examHistory = [...histMap.values()].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));

  const drugs = [...new Set([...(Array.isArray(remote.drugs) ? remote.drugs : []), ...(Array.isArray(local.drugs) ? local.drugs : [])])];
  out.drugs = drugs.every((d) => typeof d === 'string') ? drugs.sort((a, b) => a.localeCompare(b, 'de')) : drugs;

  out.srsSeeded = Boolean(local.srsSeeded || remote.srsSeeded);
  out.sessionsMigrated = Boolean(local.sessionsMigrated || remote.sessionsMigrated);
  return out;
}

function hasLocalSyncProgress(payload = buildSyncPayload()) {
  if (!payload || typeof payload !== 'object') return false;
  return (
    Object.keys(syncObj(payload.answers)).length > 0 ||
    Object.keys(syncObj(payload.srs)).length > 0 ||
    Object.keys(syncObj(payload.marked)).length > 0 ||
    Object.keys(syncObj(payload.struck)).length > 0 ||
    Object.keys(syncObj(payload.stmtMarks)).length > 0 ||
    Object.keys(syncObj(payload.calcNotes)).length > 0 ||
    Object.keys(syncObj(payload.highlights)).length > 0 ||
    Object.keys(syncObj(payload.srsDailyLog)).length > 0 ||
    Object.keys(syncObj(payload.srsTodayByScope)).length > 0 ||
    (Array.isArray(payload.sessions) && payload.sessions.length > 0) ||
    (Array.isArray(payload.examHistory) && payload.examHistory.length > 0) ||
    (Array.isArray(payload.drugs) && payload.drugs.length > 0)
  );
}

function applySyncPayload(payload) {
  if (!payload || typeof payload !== 'object') return;
  const merged = { ...state, ...payload };
  for (const key of SYNC_DEVICE_LOCAL_KEYS) {
    if (key in state) merged[key] = state[key];
    else delete merged[key];
  }
  syncApplying = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    loadState();
  } catch (_) {
    // Fallback falls localStorage voll ist: direkt im Speicher übernehmen
    state = merged;
  } finally {
    syncApplying = false;
  }
  if (syncAppReady) refreshUiAfterSync();
}

function refreshUiAfterSync() {
  try {
    syncControlsFromState();
    renderExamScopeLists();
    updateScopeLabels();
    renderDrugs();
    updateStats();
    updatePlanDueBadge();
    if (activeView === 'learn') {
      renderLearnView();
    } else if (activeView === 'stats') {
      renderStatsView();
    } else if (activeView === 'quiz' && !examSession && !srsSession) {
      if (!getActiveSession() && selectedStatuses.size > 0) {
        const curQ = getActiveList()[currentIdx];
        applyFilters(curQ?.id ?? null, { keepShuffle: true, fallbackIndex: currentIdx, pinPreserveId: true });
      } else {
        renderQuestion();
      }
    }
  } catch (err) {
    console.warn('Sync UI refresh failed:', err);
  }
}

function setSyncStatus(kind, message = '') {
  syncStatus = { kind, at: Date.now(), message };
  renderSyncSettings();
}

function onLocalStateSaved() {
  if (syncApplying || !getSyncCode()) return;
  const meta = loadSyncMeta();
  const hash = hashSyncString(JSON.stringify(buildSyncPayload()));
  if (meta.lastHash && hash === meta.lastHash) return;
  meta.changedAt = Date.now();
  saveSyncMeta(meta);
  scheduleSyncPush();
}

function scheduleSyncPush(delay = SYNC_PUSH_DELAY_MS) {
  if (!getSyncCode()) return;
  clearTimeout(syncPushTimer);
  syncPushTimer = setTimeout(() => {
    syncPushTimer = null;
    runSync();
  }, delay);
}

async function syncRequest(method, code, body, { sinceRev = 0, keepalive = false, preview = false, join = false, path = '/api/sync' } = {}) {
  const headers = {
    'X-Sync-Code': code,
  };
  if (preview) {
    headers['X-Sync-Preview'] = '1';
  } else {
    const deviceId = getSyncDeviceId();
    if (deviceId) headers['X-Sync-Device-Id'] = deviceId;
    headers['X-Sync-Device-Name'] = encodeURIComponent(getSyncDeviceName());
  }
  if (join) {
    headers['X-Sync-Join'] = '1';
  }
  let bodyStr;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    bodyStr = JSON.stringify(body);
  }
  if (method === 'GET' && sinceRev > 0) {
    headers['X-Sync-Rev'] = String(sinceRev);
  }
  const res = await fetch(path, {
    method,
    cache: 'no-store',
    keepalive: Boolean(keepalive && (!bodyStr || bodyStr.length <= 60000)),
    headers,
    body: bodyStr,
  });
  let data = null;
  try {
    data = await res.json();
  } catch (_) {}
  return { res, data: data || {} };
}

async function runSync() {
  if (!getSyncCode()) return;
  if (syncInFlight) {
    syncQueued = true;
    return syncInFlight;
  }
  syncInFlight = (async () => {
    try {
      await performSync();
    } finally {
      syncInFlight = null;
    }
  })();
  await syncInFlight;
  if (syncQueued) {
    syncQueued = false;
    await runSync();
  }
}

async function performSync() {
  const code = getSyncCode();
  if (!code) return;
  if (navigator.onLine === false) {
    setSyncStatus('offline', 'Offline – wird synchronisiert, sobald du wieder online bist.');
    return;
  }
  setSyncStatus('syncing');
  const meta = loadSyncMeta();
  try {
    let synced = false;
    for (let attempt = 0; attempt < 4; attempt++) {
      const payload = buildSyncPayload();
      const payloadStr = JSON.stringify(payload);
      const hash = hashSyncString(payloadStr);
      const dirty = hash !== meta.lastHash;

      const joinFlag = syncPendingJoin;
      if (!dirty) {
        const { res, data } = await syncRequest('GET', code, undefined, { sinceRev: meta.lastRev, join: joinFlag });
        if (res.status === 403 && data.revoked) {
          handleSyncRevoked();
          return;
        }
        if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
        syncPendingJoin = false;
        if (Array.isArray(data.devices)) setSyncDevices(data.devices);
        if (data.unchanged) {
          synced = true;
          break;
        }
        if (data.exists && data.rev !== meta.lastRev) {
          applySyncPayload(data.state);
          meta.lastRev = data.rev;
          meta.lastHash = hashSyncString(JSON.stringify(buildSyncPayload()));
          synced = true;
          break;
        } else if (!data.exists && meta.lastRev !== 0) {
          // Server-Eintrag fehlt (z. B. neu angelegt) → beim nächsten Durchlauf hochladen
          meta.lastRev = 0;
          meta.lastHash = '';
          continue;
        }
        synced = true;
        break;
      }

      const sentAt = meta.changedAt > 0 ? meta.changedAt : 0;
      const { res, data } = await syncRequest('PUT', code, { baseRev: meta.lastRev, state: payload, changedAt: sentAt }, { join: joinFlag });
      if (res.status === 403 && data.revoked) {
        handleSyncRevoked();
        return;
      }
      if (Array.isArray(data.devices)) setSyncDevices(data.devices);
      if (res.ok && data.ok) {
        syncPendingJoin = false;
        meta.lastRev = data.rev;
        meta.lastHash = hash;
        synced = true;
        break;
      }
      if (res.status === 409 && data.conflict) {
        syncPendingJoin = false;
        if (data.exists && data.state) {
          const localIsNewer = sentAt > 0 && sentAt >= (Number(data.updatedAt) || 0);
          const remoteHash = hashSyncString(JSON.stringify(buildSyncPayload(data.state)));
          applySyncPayload(mergeSyncPayloads(payload, data.state, localIsNewer));
          meta.lastRev = data.rev;
          const mergedHash = hashSyncString(JSON.stringify(buildSyncPayload()));
          if (mergedHash === remoteHash) {
            meta.lastHash = mergedHash;
            synced = true;
            break;
          }
        } else {
          meta.lastRev = 0;
        }
        continue;
      }
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    if (!synced) {
      throw new Error('Sync-Konflikt konnte nicht aufgelöst werden. Bitte erneut versuchen.');
    }
    meta.lastSyncAt = Date.now();
    saveSyncMeta(meta);
    setSyncStatus('ok');
  } catch (err) {
    saveSyncMeta(meta);
    console.warn('Sync failed:', err);
    setSyncStatus('error', String(err?.message || err));
  }
}

function flushSyncOnExit() {
  const code = getSyncCode();
  if (!code || navigator.onLine === false) return;
  if (syncPushTimer) {
    clearTimeout(syncPushTimer);
    syncPushTimer = null;
  }
  if (syncInFlight) return;
  const meta = loadSyncMeta();
  const payload = buildSyncPayload();
  const payloadStr = JSON.stringify(payload);
  const hash = hashSyncString(payloadStr);
  if (hash === meta.lastHash) return;
  const sentAt = meta.changedAt > 0 ? meta.changedAt : Date.now();
  const body = { baseRev: meta.lastRev, state: payload, changedAt: sentAt };
  const bodyStr = JSON.stringify(body);
  if (bodyStr.length <= 60000) {
    const exitHeaders = {
      'Content-Type': 'application/json',
      'X-Sync-Code': code,
      'X-Sync-Device-Name': encodeURIComponent(getSyncDeviceName()),
    };
    const deviceId = getSyncDeviceId();
    if (deviceId) exitHeaders['X-Sync-Device-Id'] = deviceId;
    fetch('/api/sync', {
      method: 'PUT',
      cache: 'no-store',
      keepalive: true,
      headers: exitHeaders,
      body: bodyStr,
    })
      .then(async (res) => ({ status: res.status, ok: res.ok, data: await res.json().catch(() => null) }))
      .then(({ status, ok, data }) => {
        if (status === 403 && data?.revoked) {
          handleSyncRevoked();
        } else if (ok && data && data.ok) {
          if (Array.isArray(data.devices)) setSyncDevices(data.devices);
          saveSyncMeta({ ...meta, lastRev: data.rev, lastHash: hash, lastSyncAt: Date.now() });
        }
      })
      .catch(() => {});
  } else {
    runSync();
  }
}

function summarizeSyncPayload(payload, fallbackTs = 0) {
  const answersCount = Object.keys(syncObj(payload?.answers)).length;
  const srsObj = syncObj(payload?.srs);
  const srsCount = Object.keys(srsObj).length;
  const highlightsCount = Object.keys(syncObj(payload?.highlights)).length;
  const drugsCount = Array.isArray(payload?.drugs) ? payload.drugs.length : 0;
  let latestReviewTs = 0;
  for (const card of Object.values(srsObj)) {
    const t = Number(card?.lastReview) || 0;
    if (t > latestReviewTs) latestReviewTs = t;
  }
  const exams = Array.isArray(payload?.myExams) ? payload.myExams : [];
  const examNotes = exams
    .filter((e) => e && e.scopeId)
    .slice(0, 3)
    .map((e) => `${e.scopeId === 'allg' ? 'Allg. Pharma' : e.scopeId.replace(/^modul_/, '')}: Note ${e.targetGrade || '–'}`);
  return {
    answersCount,
    srsCount,
    highlightsCount,
    drugsCount,
    latestReviewTs,
    ts: latestReviewTs || Number(fallbackTs) || 0,
    examNotes,
  };
}

function formatSyncSummaryText(summary, tsLabel) {
  const lines = [
    `${summary.answersCount} Antworten · ${summary.srsCount} SRS-Karten`,
    `${summary.highlightsCount} Highlights · ${summary.drugsCount} Wirkstoffe`,
  ];
  if (summary.examNotes.length > 0) {
    lines.push(summary.examNotes.join(', '));
  }
  if (summary.ts > 0) {
    lines.push(`${tsLabel}: ${formatSyncTime(summary.ts)}`);
  }
  return lines.join('\n');
}

function savePreSyncBackup(payload) {
  try {
    const summary = summarizeSyncPayload(payload);
    localStorage.setItem(
      SYNC_BACKUP_KEY,
      JSON.stringify({
        savedAt: Date.now(),
        answersCount: summary.answersCount,
        srsCount: summary.srsCount,
        payload,
      })
    );
  } catch (_) {}
}

function loadPreSyncBackup() {
  try {
    const raw = localStorage.getItem(SYNC_BACKUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.payload) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

async function restorePreSyncBackup() {
  const backup = loadPreSyncBackup();
  if (!backup) return;
  const when = backup.savedAt
    ? new Date(backup.savedAt).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })
    : 'unbekannt';
  const ok = await appConfirm({
    title: 'Vorherigen Stand wiederherstellen?',
    message: `Gesicherten Stand von ${when} (${backup.answersCount || 0} Antworten, ${backup.srsCount || 0} SRS-Karten) wiederherstellen?`,
    hint: getSyncCode() ? 'Da Sync aktiv ist, wird dieser Stand anschließend auch in die Cloud übertragen.' : '',
    confirmText: 'Wiederherstellen',
  });
  if (!ok) return;
  applySyncPayload(backup.payload);
  if (getSyncCode()) {
    const meta = loadSyncMeta();
    saveSyncMeta({ ...meta, lastHash: '', changedAt: Date.now() });
    await runSync();
  }
  renderSyncSettings();
  showToast('Vorheriger Stand wiederhergestellt.');
}

function askSyncJoinChoice(localPayload, remotePayload, remoteUpdatedAt) {
  const modal = document.getElementById('syncJoinModal');
  if (!modal || typeof modal.showModal !== 'function') {
    return Promise.resolve('merge');
  }
  const localSum = summarizeSyncPayload(localPayload);
  const remoteSum = summarizeSyncPayload(remotePayload, remoteUpdatedAt);
  const localEl = document.getElementById('syncJoinLocalSummary');
  const remoteEl = document.getElementById('syncJoinRemoteSummary');
  if (localEl) localEl.textContent = formatSyncSummaryText(localSum, 'Zuletzt gelernt');
  if (remoteEl) remoteEl.textContent = formatSyncSummaryText(remoteSum, 'Stand');

  return new Promise((resolve) => {
    let settled = false;
    const btnRemote = document.getElementById('btnSyncChoiceRemote');
    const btnMerge = document.getElementById('btnSyncChoiceMerge');
    const btnLocal = document.getElementById('btnSyncChoiceLocal');
    const btnClose = document.getElementById('btnCloseSyncJoin');
    const btnCancel = document.getElementById('btnCancelSyncJoin');

    const cleanup = () => {
      btnRemote?.removeEventListener('click', onRemote);
      btnMerge?.removeEventListener('click', onMerge);
      btnLocal?.removeEventListener('click', onLocal);
      btnClose?.removeEventListener('click', onCancel);
      btnCancel?.removeEventListener('click', onCancel);
      modal.removeEventListener('cancel', onCancel);
      modal.removeEventListener('close', onClose);
    };
    const finish = (choice) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (modal.open) modal.close();
      resolve(choice);
    };
    const onRemote = () => finish('remote');
    const onMerge = () => finish('merge');
    const onLocal = () => finish('local');
    const onCancel = (e) => {
      if (e && e.type === 'cancel') e.preventDefault();
      finish(null);
    };
    const onClose = () => finish(null);

    btnRemote?.addEventListener('click', onRemote);
    btnMerge?.addEventListener('click', onMerge);
    btnLocal?.addEventListener('click', onLocal);
    btnClose?.addEventListener('click', onCancel);
    btnCancel?.addEventListener('click', onCancel);
    modal.addEventListener('cancel', onCancel);
    modal.addEventListener('close', onClose);
    modal.showModal();
  });
}

async function connectSync(rawCode, { isNew = false } = {}) {
  const code = formatSyncCode(rawCode);
  if (code.replace(/-/g, '').length < 12) {
    showToast('Bitte einen gültigen Sync-Code eingeben.');
    return false;
  }
  if (isNew && !hasLocalSyncProgress()) {
    const ok = await appConfirm({
      title: 'Neuen Sync-Code erstellen?',
      message: 'Auf diesem Gerät gibt es noch keinen Lernstand. Trotzdem einen neuen Sync-Code erstellen?',
      hint: 'Wenn du deinen Lernstand von einem anderen Gerät übertragen willst, erstelle den Sync-Code lieber dort und gib ihn hier ein.',
      confirmText: 'Trotzdem erstellen',
    });
    if (!ok) return false;
  }
  const btnToggle = document.getElementById('btnSyncToggle');
  const btnJoin = document.getElementById('btnSyncJoin');
  if (btnToggle) btnToggle.disabled = true;
  if (btnJoin) btnJoin.disabled = true;
  try {
    if (!isNew) {
      if (navigator.onLine === false) {
        showToast('Offline – zum Verbinden wird eine Internetverbindung benötigt.');
        return false;
      }
      const { res, data } = await syncRequest('GET', code, undefined, { preview: true });
      if (!res.ok || !data.ok) {
        showToast(data.error || `Verbindung fehlgeschlagen (HTTP ${res.status}).`);
        return false;
      }
      if (!data.exists || !data.state) {
        showToast('Kein Lernstand unter diesem Sync-Code gefunden. Bitte Code prüfen.');
        return false;
      }
      const localPayload = buildSyncPayload();
      const localHash = hashSyncString(JSON.stringify(localPayload));
      const remoteHash = hashSyncString(JSON.stringify(buildSyncPayload(data.state)));
      const localHasData = hasLocalSyncProgress(localPayload);

      let choice = 'remote';
      if (localHasData && localHash !== remoteHash) {
        choice = await askSyncJoinChoice(localPayload, data.state, data.updatedAt);
        if (!choice) return false;
        savePreSyncBackup(localPayload);
      }

      try {
        localStorage.setItem(SYNC_CODE_KEY, code);
      } catch (_) {
        showToast('Sync-Code konnte nicht gespeichert werden.');
        return false;
      }

      const registerCurrentDevice = async () => {
        try {
          const reg = await syncRequest('POST', code, {}, { path: '/api/sync/devices', join: true });
          if (reg.res.ok && Array.isArray(reg.data.devices)) {
            setSyncDevices(reg.data.devices);
          }
        } catch (_) {}
      };

      if (localHash === remoteHash) {
        saveSyncMeta({ lastRev: data.rev, lastHash: remoteHash, changedAt: 0, lastSyncAt: Date.now() });
        await registerCurrentDevice();
        setSyncStatus('ok');
        showToast('Geräte verbunden – Lernstand ist bereits aktuell.');
        return true;
      }

      if (choice === 'remote') {
        applySyncPayload(data.state);
        const appliedHash = hashSyncString(JSON.stringify(buildSyncPayload()));
        saveSyncMeta({ lastRev: data.rev, lastHash: appliedHash, changedAt: 0, lastSyncAt: Date.now() });
        await registerCurrentDevice();
        setSyncStatus('ok');
        showToast(localHasData ? 'Geräte verbunden – Cloud-Stand übernommen.' : 'Geräte verbunden – Lernstand geladen.');
        return true;
      }

      if (choice === 'local') {
        syncPendingJoin = true;
        saveSyncMeta({ lastRev: data.rev, lastHash: '', changedAt: Date.now(), lastSyncAt: 0 });
        renderSyncSettings();
        await runSync();
        if (syncStatus.kind === 'ok') {
          showToast('Geräte verbunden – lokaler Stand hochgeladen.');
        }
        return true;
      }

      const localSum = summarizeSyncPayload(localPayload);
      const remoteSum = summarizeSyncPayload(data.state, data.updatedAt);
      const localIsNewer =
        localSum.latestReviewTs !== remoteSum.latestReviewTs
          ? localSum.latestReviewTs > remoteSum.latestReviewTs
          : localSum.answersCount >= remoteSum.answersCount;
      applySyncPayload(mergeSyncPayloads(localPayload, data.state, localIsNewer));
      const mergedHash = hashSyncString(JSON.stringify(buildSyncPayload()));
      if (mergedHash === remoteHash) {
        saveSyncMeta({ lastRev: data.rev, lastHash: mergedHash, changedAt: 0, lastSyncAt: Date.now() });
        await registerCurrentDevice();
        setSyncStatus('ok');
        showToast('Geräte verbunden – Lernstand synchronisiert.');
        return true;
      }
      syncPendingJoin = true;
      saveSyncMeta({ lastRev: data.rev, lastHash: '', changedAt: Date.now(), lastSyncAt: 0 });
      renderSyncSettings();
      await runSync();
      if (syncStatus.kind === 'ok') {
        showToast('Geräte verbunden – Lernstände zusammengeführt.');
      }
      return true;
    }

    try {
      localStorage.setItem(SYNC_CODE_KEY, code);
    } catch (_) {
      showToast('Sync-Code konnte nicht gespeichert werden.');
      return false;
    }
    syncPendingJoin = true;
    saveSyncMeta({ lastRev: 0, lastHash: '', changedAt: Date.now(), lastSyncAt: 0 });
    renderSyncSettings();
    await runSync();
    if (syncStatus.kind === 'ok') {
      showToast('Sync aktiviert. Gib den Code jetzt auf deinem anderen Gerät ein.');
    }
    return true;
  } catch (err) {
    console.warn('Connect sync failed:', err);
    showToast(`Sync-Verbindung fehlgeschlagen: ${err?.message || err}`);
    return false;
  } finally {
    if (btnToggle) btnToggle.disabled = false;
    if (btnJoin) btnJoin.disabled = false;
  }
}

async function disconnectSync() {
  const ok = await appConfirm({
    title: 'Sync trennen?',
    message: 'Sync auf diesem Gerät trennen?',
    hint: 'Dein Lernstand bleibt hier und auf dem Server erhalten.',
    confirmText: 'Trennen',
    danger: true,
  });
  if (!ok) return;
  const code = getSyncCode();
  const ownId = getSyncDeviceId();
  if (code && ownId && navigator.onLine !== false) {
    syncRequest('DELETE', code, { deviceId: ownId, self: true }, { path: '/api/sync/devices', keepalive: true }).catch(() => {});
  }
  try {
    localStorage.removeItem(SYNC_CODE_KEY);
    localStorage.removeItem(SYNC_META_KEY);
    localStorage.removeItem(SYNC_DEVICES_KEY);
  } catch (_) {}
  syncDevices = [];
  syncPendingJoin = false;
  clearTimeout(syncPushTimer);
  syncPushTimer = null;
  setSyncStatus('off');
  showToast('Sync getrennt.');
}

async function removeSyncDevice(deviceId) {
  const code = getSyncCode();
  if (!code || !deviceId) return;
  if (deviceId === getSyncDeviceId()) {
    await disconnectSync();
    return;
  }
  const target = syncDevices.find((d) => d.id === deviceId);
  const label = target?.label || 'Dieses Gerät';
  const ok = await appConfirm({
    title: 'Gerät entfernen?',
    message: `„${label}“ vom Geräte-Sync entfernen?`,
    hint: 'Das Gerät wird beim nächsten Sync automatisch abgemeldet. Dein Lernstand bleibt erhalten.',
    confirmText: 'Entfernen',
    danger: true,
  });
  if (!ok) return;
  if (navigator.onLine === false) {
    showToast('Offline – Gerät kann erst wieder online entfernt werden.');
    return;
  }
  try {
    const { res, data } = await syncRequest('DELETE', code, { deviceId }, { path: '/api/sync/devices' });
    if (res.status === 403 && data.revoked) {
      handleSyncRevoked();
      return;
    }
    if (!res.ok || !data.ok) {
      showToast(data.error || 'Gerät konnte nicht entfernt werden.');
      return;
    }
    setSyncDevices(Array.isArray(data.devices) ? data.devices : syncDevices.filter((d) => d.id !== deviceId));
    renderSyncSettings();
    showToast('Gerät entfernt.');
  } catch (err) {
    console.warn('Remove sync device failed:', err);
    showToast('Gerät konnte nicht entfernt werden.');
  }
}

function getSyncDeviceIconSvg(label) {
  if (/iPhone|Handy/i.test(label)) {
    return '<svg class="sync-device-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>';
  }
  if (/iPad|Tablet/i.test(label)) {
    return '<svg class="sync-device-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>';
  }
  return '<svg class="sync-device-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>';
}

function renderSyncDevices() {
  const wrap = document.getElementById('syncDevicesWrap');
  const listEl = document.getElementById('syncDeviceList');
  if (!wrap || !listEl) return;
  const code = getSyncCode();
  if (!code || syncDevices.length === 0) {
    wrap.hidden = true;
    listEl.innerHTML = '';
    return;
  }
  const ownId = getSyncDeviceId();
  const ordered = [...syncDevices].sort((a, b) => {
    const aMe = a.id === ownId ? 1 : 0;
    const bMe = b.id === ownId ? 1 : 0;
    if (aMe !== bMe) return bMe - aMe;
    return (Number(b.lastSeen) || 0) - (Number(a.lastSeen) || 0);
  });
  wrap.hidden = false;
  listEl.innerHTML = ordered
    .map((d) => {
      const isMe = d.id === ownId;
      const safeLabel = escapeHtml(d.label || 'Gerät');
      const safeId = escapeHtml(d.id);
      const timeTxt = `Zuletzt aktiv: ${formatSyncTime(d.lastSeen)}`;
      const removeTitle = isMe ? 'Dieses Gerät trennen' : `${d.label || 'Gerät'} entfernen`;
      return `
        <li class="sync-device-item">
          <div class="sync-device-info">
            ${getSyncDeviceIconSvg(d.label || '')}
            <div class="sync-device-text">
              <div class="sync-device-name-row">
                <span class="sync-device-name" title="${safeLabel}">${safeLabel}</span>
                ${isMe ? '<span class="sync-device-me">Dieses Gerät</span>' : ''}
              </div>
              <span class="sync-device-time">${escapeHtml(timeTxt)}</span>
            </div>
          </div>
          <button type="button" class="btn sync-mini-btn sync-device-remove" data-device-id="${safeId}" aria-label="${escapeHtml(removeTitle)}" title="${escapeHtml(removeTitle)}">
            <svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
        </li>
      `;
    })
    .join('');
}

function formatSyncTime(ts) {
  if (!ts) return 'noch nie';
  const diff = Math.round((Date.now() - ts) / 1000);
  if (diff < 10) return 'gerade eben';
  if (diff < 60) return `vor ${diff}s`;
  if (diff < 3600) return `vor ${formatDurationSec(diff)}`;
  return new Date(ts).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' });
}

function renderSyncSettings() {
  const offBox = document.getElementById('syncOff');
  const onBox = document.getElementById('syncOn');
  if (!offBox || !onBox) return;
  const code = getSyncCode();
  offBox.hidden = Boolean(code);
  onBox.hidden = !code;
  const tabDot = document.getElementById('settingsSyncDot');
  if (tabDot) {
    tabDot.hidden = !code;
    tabDot.classList.toggle('is-error', syncStatus.kind === 'error');
    tabDot.title = syncStatus.kind === 'error' ? 'Sync-Fehler' : 'Geräte-Sync aktiv';
  }
  const state = !code ? 'off' : (syncStatus.kind === 'off' ? 'ok' : syncStatus.kind);
  const badge = document.getElementById('syncBadge');
  const badgeTxt = document.getElementById('syncBadgeTxt');
  if (badge && badgeTxt) {
    const showBadge = Boolean(code) && (state === 'syncing' || state === 'offline' || state === 'error');
    badge.hidden = !showBadge;
    badge.dataset.state = state;
    const labels = {
      syncing: 'Synchronisiere…',
      offline: 'Offline',
      error: 'Fehler',
    };
    badgeTxt.textContent = labels[state] || '';
  }
  const btnToggle = document.getElementById('btnSyncToggle');
  if (btnToggle) {
    btnToggle.setAttribute('aria-checked', code ? 'true' : 'false');
    btnToggle.dataset.state = state;
    btnToggle.title = code ? 'Geräte-Sync trennen' : 'Geräte-Sync aktivieren (neuen Code erstellen)';
  }
  const codeEl = document.getElementById('syncCodeDisplay');
  if (codeEl) codeEl.textContent = code;
  const backup = loadPreSyncBackup();
  const btnNow = document.getElementById('btnSyncNow');
  if (btnNow) {
    const isSyncing = syncStatus.kind === 'syncing';
    btnNow.hidden = !code;
    btnNow.disabled = isSyncing;
    btnNow.classList.toggle('is-syncing', isSyncing);
  }
  const btnUndo = document.getElementById('btnSyncUndo');
  if (btnUndo) {
    btnUndo.hidden = !backup;
    if (backup) {
      const when = backup.savedAt
        ? new Date(backup.savedAt).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })
        : '';
      btnUndo.title = `Stand vor Sync wiederherstellen (${when}, ${backup.answersCount || 0} Antworten)`;
    }
  }
  const statusEl = document.getElementById('syncStatusTxt');
  if (statusEl) {
    const meta = loadSyncMeta();
    let txt = '';
    if (!code || syncStatus.kind === 'syncing') {
      txt = '';
    } else if (syncStatus.kind === 'error') {
      txt = syncStatus.message || 'Sync fehlgeschlagen';
    } else if (syncStatus.kind === 'offline') {
      txt = syncStatus.message || '';
    } else {
      txt = `Zuletzt synchronisiert: ${formatSyncTime(meta.lastSyncAt)}`;
    }
    statusEl.hidden = !txt;
    statusEl.textContent = txt;
    statusEl.title = txt;
    statusEl.classList.toggle('sync-status-error', syncStatus.kind === 'error');
  }
  renderSyncDevices();
}

function formatSyncCodeInput(el) {
  if (!el) return;
  const raw = el.value;
  const caret = el.selectionStart ?? raw.length;
  const alnumBefore = raw.slice(0, caret).toUpperCase().replace(/[^A-Z0-9]/g, '').length;
  const formatted = formatSyncCode(raw);
  if (el.value === formatted) return;
  el.value = formatted;
  let pos = formatted.length;
  if (alnumBefore === 0) {
    pos = 0;
  } else {
    let seen = 0;
    for (let i = 0; i < formatted.length; i++) {
      if (formatted[i] !== '-') seen++;
      if (seen === alnumBefore) {
        pos = i + 1;
        break;
      }
    }
  }
  try {
    el.setSelectionRange(pos, pos);
  } catch (_) {}
}

function bindSyncEvents() {
  document.getElementById('btnSyncToggle')?.addEventListener('click', () => {
    if (getSyncCode()) disconnectSync();
    else connectSync(generateSyncCode(), { isNew: true });
  });
  const input = document.getElementById('syncCodeInput');
  const join = async () => {
    if ((await connectSync(input?.value || '')) && input) input.value = '';
  };
  document.getElementById('btnSyncJoin')?.addEventListener('click', join);
  input?.addEventListener('input', () => formatSyncCodeInput(input));
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      join();
    }
  });
  document.getElementById('btnSyncUndo')?.addEventListener('click', () => {
    restorePreSyncBackup();
  });
  document.getElementById('btnSyncNow')?.addEventListener('click', async () => {
    await runSync();
    if (syncStatus.kind === 'ok') showToast('Lernstand synchronisiert.');
  });
  let copyResetTimer = null;
  document.getElementById('btnSyncCopy')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const code = getSyncCode();
    try {
      await navigator.clipboard.writeText(code);
      showToast('Sync-Code kopiert.');
      btn.classList.add('is-copied');
      clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(() => { btn.classList.remove('is-copied'); }, 1800);
    } catch (_) {
      await appPrompt({
        title: 'Sync-Code kopieren',
        message: 'Markiere und kopiere deinen Sync-Code:',
        defaultValue: code,
        confirmText: 'Fertig',
        cancelText: '',
        readOnly: true,
        selectAll: true,
      });
    }
  });
  document.getElementById('syncDeviceList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.sync-device-remove');
    if (!btn) return;
    const deviceId = btn.dataset.deviceId;
    if (deviceId) removeSyncDevice(deviceId);
  });
  els.btnSettings?.addEventListener('click', () => {
    renderSyncSettings();
    if (getSyncCode() && navigator.onLine !== false) runSync();
  });

  document.addEventListener('visibilitychange', () => {
    if (!getSyncCode()) return;
    if (document.visibilityState === 'visible') runSync();
    else flushSyncOnExit();
  });
  window.addEventListener('online', () => runSync());
  window.addEventListener('pagehide', () => flushSyncOnExit());
  setInterval(() => {
    if (getSyncCode() && document.visibilityState === 'visible') runSync();
  }, SYNC_POLL_MS);
  renderSyncSettings();
}

// Backup Export / Import
function exportStateBackup() {
  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    source: location.host || 'pharma-kreuztrainer',
    state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pharma_fortschritt_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Backup heruntergeladen.');
}

function importStateBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      const incoming = parsed.state || parsed;
      if (!incoming || typeof incoming !== 'object' || typeof incoming.answers !== 'object') {
        throw new Error('Ungültiges Backup-Format');
      }
      state = {
        ...state,
        ...incoming,
        answers: incoming.answers || {},
        marked: incoming.marked || {},
        struck: incoming.struck || {},
        stmtMarks: incoming.stmtMarks || {},
        calcNotes: incoming.calcNotes && typeof incoming.calcNotes === 'object' ? incoming.calcNotes : {},
        highlights: normalizeHighlightsMap(incoming.highlights),
        drugs: Array.isArray(incoming.drugs) ? incoming.drugs : state.drugs,
        examHistory: Array.isArray(incoming.examHistory) ? incoming.examHistory : state.examHistory,
        paceSamples: Array.isArray(incoming.paceSamples)
          ? normalizePaceSamples(incoming.paceSamples)
          : state.paceSamples,
        activeView: normalizeActiveView(incoming.activeView),
        optionSeed:
          typeof incoming.optionSeed === 'number' && Number.isFinite(incoming.optionSeed)
            ? incoming.optionSeed
            : state.optionSeed,
        examSetup:
          incoming.examSetup && typeof incoming.examSetup === 'object'
            ? incoming.examSetup
            : null,
        activeExam:
          incoming.activeExam && typeof incoming.activeExam === 'object'
            ? incoming.activeExam
            : null,
        examScopes: normalizeExamScopes(incoming),
        sidebarHeights:
          incoming.sidebarHeights !== undefined
            ? normalizeSidebarHeights(incoming.sidebarHeights)
            : state.sidebarHeights,
        filtersOpen:
          typeof incoming.filtersOpen === 'boolean' ? incoming.filtersOpen : state.filtersOpen,
        drugsOpen:
          typeof incoming.drugsOpen === 'boolean' ? incoming.drugsOpen : state.drugsOpen,
        heatmapOpen:
          typeof incoming.heatmapOpen === 'boolean' ? incoming.heatmapOpen : state.heatmapOpen,
        formulaHintOpen:
          typeof incoming.formulaHintOpen === 'boolean'
            ? incoming.formulaHintOpen
            : state.formulaHintOpen,
        calcNotesOpen:
          typeof incoming.calcNotesOpen === 'boolean'
            ? incoming.calcNotesOpen
            : state.calcNotesOpen,
        diagramOpen:
          incoming.diagramOpen !== undefined
            ? normalizeDiagramOpen(incoming.diagramOpen)
            : state.diagramOpen,
        diagramsDefaultOpen:
          typeof incoming.diagramsDefaultOpen === 'boolean'
            ? incoming.diagramsDefaultOpen
            : state.diagramsDefaultOpen,
        sessions: normalizeSessions(incoming.sessions),
        activeSessionId:
          typeof incoming.activeSessionId === 'string' ? incoming.activeSessionId : null,
        sessionsMigrated: Boolean(incoming.sessionsMigrated),
        srs: incoming.srs && typeof incoming.srs === 'object' && !Array.isArray(incoming.srs) ? incoming.srs : {},
        srsPlanByScope:
          incoming.srsPlanByScope && typeof incoming.srsPlanByScope === 'object' && !Array.isArray(incoming.srsPlanByScope)
            ? incoming.srsPlanByScope
            : {},
        srsDailyLog:
          incoming.srsDailyLog && typeof incoming.srsDailyLog === 'object' && !Array.isArray(incoming.srsDailyLog)
            ? incoming.srsDailyLog
            : {},
        srsTodayByScope:
          incoming.srsTodayByScope && typeof incoming.srsTodayByScope === 'object' && !Array.isArray(incoming.srsTodayByScope)
            ? incoming.srsTodayByScope
            : {},
        srsSeeded: Boolean(incoming.srsSeeded),
        myExams: Array.isArray(incoming.myExams) ? incoming.myExams : [],
        activeSrs:
          incoming.activeSrs && typeof incoming.activeSrs === 'object' ? incoming.activeSrs : null,
      };
      if (state.activeSessionId && !state.sessions.some((s) => s.id === state.activeSessionId)) {
        state.activeSessionId = null;
      }
      stopExamTimer();
      examSession = null;
      srsSession = null;
      els.examResultCard.hidden = true;
      saveState();
      syncControlsFromState();
      applyTheme();
      renderExamScopeLists();
      updateScopeLabels();
      clearFreshRound();
      initFilters();
      renderDrugs();
      restoreQuizSession();
      restoreActiveSrs();
      restoreActiveExam();
      switchView(state.activeView || activeView || 'learn', { persist: false });
      els.settingsModal.close();
      showToast(`Backup importiert (${Object.keys(state.answers).length} Antworten).`);
    } catch (err) {
      appAlert({
        title: 'Backup konnte nicht gelesen werden',
        message: err.message || 'Die ausgewählte Datei ist kein gültiges Backup.',
      });
    }
  };
  reader.readAsText(file);
}

function syncControlsFromState() {
  if (typeof state.optionSeed === 'number' && Number.isFinite(state.optionSeed)) {
    optionSeed = state.optionSeed;
  } else {
    state.optionSeed = optionSeed;
  }
  els.btnMode.textContent = state.mode === 'learn' ? 'Lernmodus' : 'Prüfungsmodus';
  els.btnMode.classList.toggle('btn-active', state.mode === 'exam');
  els.chkShuffleOptions.checked = !!state.shuffleOptions;
  els.setAutoNext.checked = !!state.autoNext;
  els.setShowDrugTags.checked = !!state.showDrugTags;
  els.setShowDiagrams.checked = !!state.showDiagrams;
  if (els.setShowStudyTab) els.setShowStudyTab.checked = !!state.showStudyTab;
  applyStudyTabVisibility();
  els.drugSort.value = state.drugSort || 'freq_desc';
  setDetailsOpen(els.secFilters, state.filtersOpen !== false);
  setDetailsOpen(els.secDrugs, Boolean(state.drugsOpen));
  setDetailsOpen(els.secHeatmap, Boolean(state.heatmapOpen));
  applySidebarHeights();
}

function setCardBodyHeight(card, px) {
  if (!card) return;
  const id = card.id;
  const minH = SIDEBAR_MIN_BODY_HEIGHT[id] || 88;
  if (typeof px === 'number' && Number.isFinite(px)) {
    const clamped = Math.max(minH, Math.min(Math.round(px), SIDEBAR_MAX_BODY_HEIGHT));
    card.style.setProperty('--card-body-height', `${clamped}px`);
    card.classList.add('has-custom-height');
    if (!state.sidebarHeights || typeof state.sidebarHeights !== 'object') {
      state.sidebarHeights = {};
    }
    state.sidebarHeights[id] = clamped;
    if (id === 'secHeatmap' && els.sidebarHeatmap) {
      els.sidebarHeatmap.style.maxHeight = '';
    }
  } else {
    card.style.removeProperty('--card-body-height');
    card.classList.remove('has-custom-height');
    if (state.sidebarHeights && id in state.sidebarHeights) {
      delete state.sidebarHeights[id];
    }
    if (id === 'secHeatmap') scheduleHeatmapAutoHeight();
  }
}

function applySidebarHeights() {
  state.sidebarHeights = normalizeSidebarHeights(state.sidebarHeights);
  for (const id of DEFAULT_SIDEBAR_ORDER) {
    const card = document.getElementById(id);
    if (!card) continue;
    const h = state.sidebarHeights[id];
    if (typeof h === 'number') {
      card.style.setProperty('--card-body-height', `${h}px`);
      card.classList.add('has-custom-height');
    } else {
      card.style.removeProperty('--card-body-height');
      card.classList.remove('has-custom-height');
    }
  }
}

function initSidebarResize() {
  const container = els.sidebarSortable;
  if (!container) return;

  let active = null;
  let autoScrollRaf = null;

  const stopAutoScroll = () => {
    if (autoScrollRaf) {
      cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = null;
    }
  };

  const applyHeightForClientY = (clientY) => {
    if (!active) return;
    active.lastY = clientY;
    const sb = els.sidebarPanel;
    const scrollDelta = sb ? sb.scrollTop - active.startScrollTop : 0;
    const dy = clientY - active.startY + scrollDelta;
    if (Math.abs(dy) >= 2) active.moved = true;
    const minH = SIDEBAR_MIN_BODY_HEIGHT[active.card.id] || 88;
    const nextH = Math.max(minH, Math.min(Math.round(active.startHeight + dy), SIDEBAR_MAX_BODY_HEIGHT));
    active.currentHeight = nextH;
    active.card.style.setProperty('--card-body-height', `${nextH}px`);
    active.card.classList.add('has-custom-height');
    if (active.card.id === 'secHeatmap' && els.sidebarHeatmap) {
      els.sidebarHeatmap.style.maxHeight = '';
    }
  };

  const maybeAutoScroll = (clientY) => {
    if (!active || !active.moved || !els.sidebarPanel) return;
    const sb = els.sidebarPanel;
    const sbRect = sb.getBoundingClientRect();
    const edge = 12;
    const rawDy = clientY - active.startY;
    let speed = 0;
    if (rawDy > 6 && clientY > sbRect.bottom - edge) {
      speed = Math.min(5, Math.max(2, Math.ceil((clientY - (sbRect.bottom - edge)) / 6)));
    } else if (rawDy < -6 && clientY < sbRect.top + edge) {
      speed = -Math.min(5, Math.max(2, Math.ceil((sbRect.top + edge - clientY) / 6)));
    }
    active.scrollSpeed = speed;
    if (speed === 0) {
      stopAutoScroll();
      return;
    }
    if (!autoScrollRaf) {
      const step = () => {
        if (!active || !active.scrollSpeed) {
          autoScrollRaf = null;
          return;
        }
        const prev = sb.scrollTop;
        sb.scrollTop += active.scrollSpeed;
        if (sb.scrollTop !== prev) {
          applyHeightForClientY(active.lastY);
          autoScrollRaf = requestAnimationFrame(step);
        } else {
          autoScrollRaf = null;
        }
      };
      autoScrollRaf = requestAnimationFrame(step);
    }
  };

  const finishResize = (commit) => {
    if (!active) return;
    const session = active;
    active = null;
    stopAutoScroll();

    try {
      if (session.pointerId != null && session.handle.hasPointerCapture?.(session.pointerId)) {
        session.handle.releasePointerCapture(session.pointerId);
      }
    } catch (_) {}

    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp, true);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('selectstart', onSelectStart, true);
    window.removeEventListener('blur', onBlur);

    document.body.classList.remove('sidebar-resizing');
    session.card.classList.remove('is-resizing');

    if (commit && session.moved) {
      setCardBodyHeight(session.card, session.currentHeight);
      saveState();
    } else if (!commit) {
      setCardBodyHeight(session.card, session.hadCustomHeight ? session.prevSavedHeight : null);
    }
  };

  const onPointerMove = (e) => {
    if (!active) return;
    if (active.pointerId != null && e.pointerId !== active.pointerId) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      finishResize(true);
      return;
    }
    if (e.cancelable) e.preventDefault();
    applyHeightForClientY(e.clientY);
    maybeAutoScroll(e.clientY);
  };

  const onPointerUp = (e) => {
    if (!active) return;
    if (active.pointerId != null && e.pointerId !== active.pointerId) return;
    finishResize(true);
  };
  const onCancel = (e) => {
    if (!active) return;
    if (active.pointerId != null && e.pointerId !== active.pointerId) return;
    finishResize(false);
  };
  const onBlur = () => finishResize(Boolean(active?.moved));
  const onSelectStart = (e) => {
    if (active) e.preventDefault();
  };
  const onKeyDown = (e) => {
    if (!active) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      finishResize(false);
    }
  };

  const handles = container.querySelectorAll('.card-resize-handle');
  handles.forEach((handle) => {
    const card = handle.closest('.collapsible-card');
    if (!card) return;

    // Prevent Firefox native drag/text-selection before pointerdown settles
    handle.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || !card.open) return;
      e.preventDefault();
      e.stopPropagation();
    });

    handle.addEventListener('dragstart', (e) => {
      e.preventDefault();
    });

    handle.addEventListener('pointerdown', (e) => {
      if ((e.pointerType === 'mouse' && e.button !== 0) || !card.open) return;
      const body = card.querySelector('.collapsible-body');
      if (!body) return;
      e.preventDefault();
      e.stopPropagation();
      try {
        window.getSelection?.()?.removeAllRanges?.();
      } catch (_) {}
      try {
        handle.setPointerCapture?.(e.pointerId);
      } catch (_) {}

      const startHeight = body.getBoundingClientRect().height;
      active = {
        card,
        handle,
        pointerId: e.pointerId,
        startY: e.clientY,
        lastY: e.clientY,
        startHeight,
        currentHeight: Math.round(startHeight),
        startScrollTop: els.sidebarPanel ? els.sidebarPanel.scrollTop : 0,
        hadCustomHeight: card.classList.contains('has-custom-height'),
        prevSavedHeight: state.sidebarHeights?.[card.id],
        moved: false,
        scrollSpeed: 0,
      };

      card.classList.add('is-resizing');
      document.body.classList.add('sidebar-resizing');

      window.addEventListener('pointermove', onPointerMove, { passive: false });
      window.addEventListener('pointerup', onPointerUp, true);
      window.addEventListener('pointercancel', onCancel);
      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('selectstart', onSelectStart, true);
      window.addEventListener('blur', onBlur);
    });

    handle.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!card.classList.contains('has-custom-height')) return;
      setCardBodyHeight(card, null);
      saveState();
      showToast('Standardhöhe wiederhergestellt.');
    });

    handle.addEventListener('keydown', (e) => {
      if (!card.open) return;
      const body = card.querySelector('.collapsible-body');
      if (!body) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const delta = e.key === 'ArrowDown' ? 24 : -24;
        setCardBodyHeight(card, body.getBoundingClientRect().height + delta);
        saveState();
      } else if (e.key === 'Home' || e.key === 'Backspace' || e.key === 'Delete') {
        if (!card.classList.contains('has-custom-height')) return;
        e.preventDefault();
        setCardBodyHeight(card, null);
        saveState();
        showToast('Standardhöhe wiederhergestellt.');
      }
    });
  });
}

// Wire events
function bindEvents() {
  if (els.tabLearn) els.tabLearn.addEventListener('click', () => switchView('learn'));
  if (els.tabStudy) els.tabStudy.addEventListener('click', () => switchView('study'));
  els.tabQuiz.addEventListener('click', () => switchView('quiz'));
  els.tabStats.addEventListener('click', () => switchView('stats'));

  // Lernen PDF-Reader controls
  if (els.btnStudySidebarToggle) {
    els.btnStudySidebarToggle.addEventListener('click', () => {
      const isCollapsed = els.viewStudy.classList.contains('is-sidebar-collapsed');
      setStudySidebarOpen(isCollapsed);
    });
  }
  if (els.btnStudySidebarClose) {
    els.btnStudySidebarClose.addEventListener('click', () => setStudySidebarOpen(false));
  }
  if (els.studySidebarBackdrop) {
    els.studySidebarBackdrop.addEventListener('click', () => setStudySidebarOpen(false));
  }
  if (els.studyTocScroll) {
    els.studyTocScroll.addEventListener('click', (e) => {
      const chev = e.target.closest('.study-toc-chevron');
      if (chev) {
        const item = chev.closest('.study-toc-item');
        const sublist = item && item.querySelector('.study-toc-sublist');
        if (!sublist) return;
        const next = chev.getAttribute('aria-expanded') !== 'true';
        chev.setAttribute('aria-expanded', String(next));
        sublist.hidden = !next;
        item.dataset.userOpen = next ? '1' : '0';
        return;
      }
      const link = e.target.closest('.study-toc-link, .study-toc-sublink');
      if (link) {
        const targetId = link.dataset.target;
        const target = targetId && document.getElementById(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (STUDY_MOBILE_MQ.matches) {
          setStudySidebarOpen(false, { persist: false });
        }
      }
    });
  }
  if (els.studyCanvas) {
    els.studyCanvas.addEventListener('click', (e) => {
      const quizBtn = e.target.closest('.study-quiz-btn');
      if (quizBtn && quizBtn.dataset.studyQuiz) {
        startStudyChapterQuiz(quizBtn.dataset.studyQuiz);
        return;
      }
      const ref = e.target.closest('.study-ref-link');
      if (ref) {
        const target = document.getElementById('study-diag-' + ref.dataset.refId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          target.classList.remove('is-flash');
          void target.offsetWidth;
          target.classList.add('is-flash');
          setTimeout(() => target.classList.remove('is-flash'), 1300);
        }
      }
    });
  }
  if (els.studyViewport) {
    els.studyViewport.addEventListener('scroll', () => {
      hideAbbrTooltip();
      if (!studySpyTicking) {
        studySpyTicking = true;
        requestAnimationFrame(updateStudyActiveToc);
      }
    }, { passive: true });
  }
  if (els.studySearchInput) {
    els.studySearchInput.addEventListener('input', applyStudySearch);
    els.studySearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.studySearchInput.value) {
        els.studySearchInput.value = '';
        applyStudySearch();
      }
    });
  }
  if (els.btnStudySearchClear) {
    els.btnStudySearchClear.addEventListener('click', () => {
      if (!els.studySearchInput) return;
      els.studySearchInput.value = '';
      applyStudySearch();
      els.studySearchInput.focus();
    });
  }
  let savedPrintTitle = null;
  let savedPrintTheme = null;
  const enterPrintMode = () => {
    hideAbbrTooltip();
    if (savedPrintTheme === null) {
      savedPrintTheme = document.documentElement.getAttribute('data-theme') || 'light';
      document.documentElement.setAttribute('data-theme', 'light');
    }
    if (activeView === 'study' && savedPrintTitle === null) {
      savedPrintTitle = document.title;
      document.title = 'Dellas Pharmakologie – Übersicht';
    }
  };
  const exitPrintMode = () => {
    if (savedPrintTheme !== null) {
      document.documentElement.setAttribute('data-theme', savedPrintTheme);
      savedPrintTheme = null;
    }
    if (savedPrintTitle !== null) {
      document.title = savedPrintTitle;
      savedPrintTitle = null;
    }
  };
  window.addEventListener('beforeprint', enterPrintMode);
  window.addEventListener('afterprint', exitPrintMode);
  if (els.btnStudyPrint) {
    els.btnStudyPrint.addEventListener('click', () => {
      enterPrintMode();
      window.print();
    });
  }
  if (els.qDellas) {
    els.qDellas.addEventListener('click', () => {
      if (els.qDellas.dataset.studyCode) openStudyChapter(els.qDellas.dataset.studyCode);
    });
    els.qDellas.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && els.qDellas.dataset.studyCode) {
        e.preventDefault();
        openStudyChapter(els.qDellas.dataset.studyCode);
      }
    });
  }

  if (els.btnOpenExamModal) els.btnOpenExamModal.addEventListener('click', () => openExamSetupModal());
  if (els.btnCloseExamModal && els.examSetupModal) {
    els.btnCloseExamModal.addEventListener('click', () => els.examSetupModal.close());
    els.examSetupModal.addEventListener('click', (e) => {
      if (e.target === els.examSetupModal) els.examSetupModal.close();
    });
  }
  if (els.sessionModeGrid) {
    els.sessionModeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.session-mode-card');
      if (!btn || !btn.dataset.smode) return;
      setNewSessionMode(btn.dataset.smode);
    });
  }
  if (els.studyShuffleOrder) {
    els.studyShuffleOrder.addEventListener('change', saveExamSetupState);
  }

  els.btnMobileFilters.addEventListener('click', () => {
    setDrawerOpen(!els.sidebarPanel.classList.contains('open'));
  });
  if (els.btnSidebarEdgeTab) {
    els.btnSidebarEdgeTab.addEventListener('click', () => setDrawerOpen(true));
  }
  els.btnCloseFilters.addEventListener('click', () => setDrawerOpen(false));
  els.sidebarBackdrop.addEventListener('click', () => setDrawerOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && els.sidebarPanel.classList.contains('open')) {
      setDrawerOpen(false);
    }
  });

  els.btnTheme.addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme();
    saveState();
  });

  const settingsPanelMap = {
    general: $('settingsPanelGeneral'),
    sync: $('settingsPanelSync'),
    export: $('settingsPanelExport'),
    about: $('settingsPanelAbout'),
  };
  const setSettingsTab = (tabKey) => {
    const activeKey = settingsPanelMap[tabKey] ? tabKey : 'general';
    document.querySelectorAll('[data-settings-switch]').forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.settingsSwitch === activeKey ? 'true' : 'false');
    });
    Object.entries(settingsPanelMap).forEach(([key, panel]) => {
      if (panel) panel.hidden = key !== activeKey;
    });
  };
  document.querySelectorAll('[data-settings-switch]').forEach((btn) => {
    btn.addEventListener('click', () => setSettingsTab(btn.dataset.settingsSwitch));
  });

  els.btnSettings.addEventListener('click', () => els.settingsModal.showModal());
  els.btnCloseSettings.addEventListener('click', () => els.settingsModal.close());
  els.settingsModal.addEventListener('click', (e) => {
    if (e.target === els.settingsModal) els.settingsModal.close();
  });

  // Legal / Info modal (Hinweise & Haftung, Datenschutz, Impressum)
  const legalPanelMap = {
    disclaimer: $('legalPanelDisclaimer'),
    privacy: $('legalPanelPrivacy'),
    imprint: $('legalPanelImprint'),
  };
  const setLegalTab = (tabKey) => {
    const activeKey = legalPanelMap[tabKey] ? tabKey : 'disclaimer';
    document.querySelectorAll('[data-legal-switch]').forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.legalSwitch === activeKey ? 'true' : 'false');
    });
    Object.entries(legalPanelMap).forEach(([key, panel]) => {
      if (panel) panel.hidden = key !== activeKey;
    });
  };
  const openLegalModal = (tabKey = 'disclaimer') => {
    if (!els.legalModal) return;
    setLegalTab(tabKey);
    if (!els.legalModal.open) els.legalModal.showModal();
  };
  document.querySelectorAll('[data-legal-tab]').forEach((btn) => {
    btn.addEventListener('click', () => openLegalModal(btn.dataset.legalTab));
  });
  document.querySelectorAll('[data-legal-switch]').forEach((btn) => {
    btn.addEventListener('click', () => setLegalTab(btn.dataset.legalSwitch));
  });
  if (els.btnCloseLegal) els.btnCloseLegal.addEventListener('click', () => els.legalModal.close());
  if (els.legalModal) {
    els.legalModal.addEventListener('click', (e) => {
      if (e.target === els.legalModal) els.legalModal.close();
    });
  }

  // Exam scope multi-select quick actions (synced across Sidebar & Modal)
  [els.msExamSidebar5Sem, els.msExamSetup5Sem]
    .filter(Boolean)
    .forEach((btn) => {
      btn.addEventListener('click', () => applyExamScopesChange(['allg']));
    });
  [els.msExamSidebarAll, els.msExamSetupAll]
    .filter(Boolean)
    .forEach((btn) => {
      btn.addEventListener('click', () => applyExamScopesChange([]));
    });

  // Multi-select filter controls
  els.msChapterClear.addEventListener('click', () => {
    selectedChapters.clear();
    renderChapterOptions();
    updateSubtopicOptions();
    applyFilters(null, { fresh: true });
  });
  els.msSubtopicClear.addEventListener('click', () => {
    selectedSubtopics.clear();
    updateSubtopicOptions();
    applyFilters(null, { fresh: true });
  });
  els.msStatusClear.addEventListener('click', () => {
    selectedStatuses.clear();
    renderStatusOptions();
    updateMultiSelectLabels();
    applyFilters(null, { fresh: true });
  });

  // Only keep one multi-select dropdown open at a time, and close on outside click
  const multiSelects = [
    els.msExamSidebar,
    els.msExamSetup,
    els.msChapter,
    els.msSubtopic,
    els.msStatus,
  ].filter(Boolean);
  multiSelects.forEach((ms) => {
    ms.addEventListener('toggle', () => {
      if (ms.open) {
        multiSelects.forEach((other) => {
          if (other !== ms) other.open = false;
        });
      }
    });
  });
  document.addEventListener('click', (e) => {
    multiSelects.forEach((ms) => {
      if (ms.open && !ms.contains(e.target)) ms.open = false;
    });
  });

  let searchDebounce = null;
  els.search.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => applyFilters(null, { fresh: true }), 140);
  });

  els.chkShuffleOptions.addEventListener('change', () => {
    state.shuffleOptions = els.chkShuffleOptions.checked;
    optionSeed = Math.floor(Math.random() * 100000);
    state.optionSeed = optionSeed;
    saveState();
    renderQuestion();
  });

  els.btnClearFilters.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    clearAllFilters();
  });
  els.btnEmptyReset.addEventListener('click', clearAllFilters);

  bindPersistentDetails(els.secFilters, (open) => {
    state.filtersOpen = open;
    saveState();
    scheduleHeatmapAutoHeight();
  });
  bindPersistentDetails(els.secDrugs, (open) => {
    state.drugsOpen = open;
    saveState();
    scheduleHeatmapAutoHeight();
  });
  bindPersistentDetails(els.secHeatmap, (open) => {
    if (!examSession && !srsSession && !getActiveSession()) {
      state.heatmapOpen = open;
      saveState();
    }
    if (open) {
      renderSidebarHeatmap(null, true);
      scheduleHeatmapAutoHeight();
    }
  });
  bindPersistentDetails(els.formulaHintBox, (open) => {
    state.formulaHintOpen = open;
    saveState();
  });
  bindPersistentDetails(els.calcNotesBox, (open) => {
    state.calcNotesOpen = open;
    saveState();
  });

  initSidebarResize();
  initHeatmapAutoHeight();

  els.btnMode.addEventListener('click', () => {
    state.mode = state.mode === 'learn' ? 'exam' : 'learn';
    syncControlsFromState();
    saveState();
    renderQuestion();
    showToast(state.mode === 'learn' ? 'Lernmodus (Sofort-Feedback)' : 'Prüfungsmodus (ohne Sofort-Feedback)');
  });

  els.btnShuffle.addEventListener('click', () => {
    if (examSession) return;
    const activeSess = getActiveSession();
    if (activeSess) {
      const seed = Math.floor(Math.random() * 1000000) || 1;
      activeSess.questionIds = seededShuffle(activeSess.questionIds, seed);
      activeSess.shuffled = true;
      activeSess.currentIdx = 0;
      activeSess.updatedAt = new Date().toISOString();
      currentIdx = 0;
      saveState();
      renderQuestion();
      showToast('Reihenfolge der Sitzung gemischt.');
      return;
    }
    listShuffleSeed = Math.floor(Math.random() * 1000000) || 1;
    filtered = seededShuffle(filtered, listShuffleSeed);
    currentIdx = 0;
    renderQuestion();
    showToast('Reihenfolge gemischt.');
  });

  // Study session controls
  if (els.btnSessionRetryWrong) {
    els.btnSessionRetryWrong.addEventListener('click', () => {
      if (state.activeSessionId) retryWrongFromSession(state.activeSessionId);
    });
  }
  if (els.btnSessionExit) {
    els.btnSessionExit.addEventListener('click', () => exitActiveSession({ goToSessions: true }));
  }
  if (els.sessionFilterTabs) {
    els.sessionFilterTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-sfilter]');
      if (!btn) return;
      sessionListFilter = btn.dataset.sfilter || 'all';
      renderSessionsList();
    });
  }
  if (els.btnClearSessions) {
    els.btnClearSessions.addEventListener('click', async () => {
      const ok = await appConfirm({
        title: 'Verlauf leeren?',
        message: 'Alle gespeicherten Übungs-Sitzungen und Klausur-Einträge aus dem Verlauf entfernen?',
        hint: 'Dein allgemeiner Lernfortschritt bleibt erhalten.',
        confirmText: 'Verlauf leeren',
        danger: true,
      });
      if (!ok) return;
      state.sessions = [];
      state.examHistory = [];
      state.activeSessionId = null;
      state.sessionsMigrated = true;
      saveState();
      renderSessionsList();
      showToast('Sitzungs- & Klausurverlauf geleert.');
    });
  }

  // Anki / FSRS Global Exam Plan controls
  if (els.btnAddMyExam) {
    els.btnAddMyExam.addEventListener('click', () => {
      const cur = getMyExamsSorted();
      const used = new Set(cur.map((e) => e.scopeId));
      const preferredOrder = ['allg', 'modul_niere', 'modul_lunge', 'modul_herz', 'modul_gastro', 'modul_msk', 'modul_system', 'zns_tox'];
      const nextId = preferredOrder.find((id) => !used.has(id) && EXAM_SCOPE_MAP.has(id));
      if (!nextId) return;
      const def = DEFAULT_EXAM_DATES[nextId] || null;
      const saved = state.srsPlanByScope?.[nextId];
      state.myExams = [
        ...cur,
        {
          scopeId: nextId,
          examDate:
            saved && typeof saved.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.examDate)
              ? saved.examDate
              : def
                ? def.date
                : '',
          bufferDays:
            saved && typeof saved.bufferDays === 'number' && Number.isFinite(saved.bufferDays)
              ? Math.round(saved.bufferDays)
              : 7,
          targetGrade: saved && GRADE_CONFIGS[saved.targetGrade] ? saved.targetGrade : '2',
        },
      ];
      syncMyExamsToGlobalState();
      renderLearnView();
      const addedScope = EXAM_SCOPE_MAP.get(nextId);
      if (addedScope) showToast(`Klausur hinzugefügt: ${addedScope.label}`);
    });
  }
  if (els.planAutoGrade) {
    els.planAutoGrade.addEventListener('change', () => {
      const checked = els.planAutoGrade.checked;
      for (const item of getMyExamsSorted()) {
        saveSrsPlanPatch({ autoAdjustGrade: checked }, item.scopeId);
      }
      renderLearnView();
    });
  }
  if (els.btnSrsExit) els.btnSrsExit.addEventListener('click', () => exitSrsSession({ goToPlan: true }));
  if (els.fcTimeMode) {
    els.fcTimeMode.addEventListener('click', () => {
      forecastTimeMode = !forecastTimeMode;
      renderPlanAnalytics();
    });
  }
  if (els.forecastControls) {
    els.forecastControls.addEventListener('change', (e) => {
      if (e.target && e.target.name === 'fcRange') {
        forecastRange = e.target.value || 'exam';
        renderPlanAnalytics();
      }
    });
  }
  if (els.overallBarModeControl) {
    els.overallBarModeControl.addEventListener('change', (e) => {
      if (e.target && e.target.name === 'overallBarMode') {
        overallBarMode = e.target.value === 'maturity' ? 'maturity' : 'status';
        renderStatsView();
      }
    });
  }
  document.getElementById('chapterSortControl')?.addEventListener('change', () => {
    renderStatsView();
  });
  if (els.btnResetSrs) {
    els.btnResetSrs.addEventListener('click', async () => {
      const ok = await appConfirm({
        title: 'Lernplan zurücksetzen?',
        message: 'Alle Anki-Lernplan-Intervalle & Tageszähler zurücksetzen?',
        hint: 'Deine beantworteten Fragen und Kreuz-Sitzungen bleiben erhalten.',
        confirmText: 'Zurücksetzen',
        danger: true,
      });
      if (!ok) return;
      state.srs = {};
      state.srsDailyLog = {};
      state.srsTodayByScope = {};
      state.srsSeeded = true;
      clearActiveSrsState({ persist: false });
      saveState();
      renderLearnView();
      showToast('Anki-Lernplan zurückgesetzt.');
    });
  }

  // Drug filter
  els.drugFilterInput.addEventListener('input', renderDrugs);
  els.drugSort.addEventListener('change', () => {
    state.drugSort = els.drugSort.value;
    saveState();
    renderDrugs();
  });

  // Question actions
  els.btnClearAnswer.addEventListener('click', () => {
    const q = getActiveList()[currentIdx];
    if (!q) return;
    const activeSess = getActiveSession();
    const clearContainer = (c) => {
      if (!c) return;
      if (c.answers) delete c.answers[q.id];
      if (c.struck) delete c.struck[q.id];
      if (c.stmtMarks) delete c.stmtMarks[q.id];
      if (c.calcNotes) delete c.calcNotes[q.id];
      if (c.highlights) delete c.highlights[q.id];
    };
    if (examSession) {
      if (examSession.finished) return;
      clearContainer(examSession);
      saveActiveExamState();
    } else if (activeSess) {
      clearContainer(activeSess);
      activeSess.finishedAt = null;
      activeSess.updatedAt = new Date().toISOString();
      saveState();
    } else if (freshRound) {
      clearContainer(freshRound);
      saveFreshRoundToSession();
    } else {
      clearContainer(state);
      saveState();
    }
    lastCalcNotesKey = null;
    renderQuestion();
  });

  // Calculation scratchpad notes
  els.calcNotesInput.addEventListener('input', () => {
    const q = getActiveList()[currentIdx];
    if (!q) return;
    const val = els.calcNotesInput.value;
    setCalcNoteFor(q.id, val);
    updateCalcNotesMeta(val);
  });

  els.calcNotesInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      els.calcNotesInput.blur();
    }
  });

  els.calcNotesSymbols.addEventListener('click', (e) => {
    const btn = e.target.closest('.calc-sym-btn');
    if (!btn) return;
    const insert = btn.dataset.insert || '';
    const q = getActiveList()[currentIdx];
    if (!q || !insert) return;
    const input = els.calcNotesInput;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    input.value = input.value.slice(0, start) + insert + input.value.slice(end);
    const caret = start + insert.length;
    input.focus();
    input.setSelectionRange(caret, caret);
    setCalcNoteFor(q.id, input.value);
    updateCalcNotesMeta(input.value);
  });

  els.btnClearCalcNotes.addEventListener('click', () => {
    const q = getActiveList()[currentIdx];
    if (!q) return;
    els.calcNotesInput.value = '';
    setCalcNoteFor(q.id, '');
    updateCalcNotesMeta('');
    els.calcNotesInput.focus();
  });

  els.btnPrev.addEventListener('click', () => {
    if (currentIdx > 0) {
      currentIdx--;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  els.btnNext.addEventListener('click', () => {
    if (srsSession) {
      if (srsSession.currentAnswered) advanceSrsQueue();
      return;
    }
    const list = getActiveList();
    if (currentIdx < list.length - 1) {
      currentIdx++;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // Exam / new session setup & controls
  els.examCount.addEventListener('change', () => {
    saveExamSetupState();
    updateExamPoolInfo();
  });
  els.examSource.addEventListener('change', () => {
    saveExamSetupState();
    updateExamPoolInfo();
  });
  els.examTimeLimit.addEventListener('change', saveExamSetupState);
  els.examShuffleOpts.addEventListener('change', saveExamSetupState);
  els.examSyncProgress.addEventListener('change', saveExamSetupState);
  els.btnExamAllCh.addEventListener('click', () => {
    els.examChapterChecks.querySelectorAll('input').forEach((cb) => (cb.checked = true));
    saveExamSetupState();
    updateExamPoolInfo();
  });
  els.btnExamNoneCh.addEventListener('click', () => {
    els.examChapterChecks.querySelectorAll('input').forEach((cb) => (cb.checked = false));
    saveExamSetupState();
    updateExamPoolInfo();
  });
  els.btnStartExam.addEventListener('click', startConfiguredSession);
  els.btnFinishExam.addEventListener('click', () => finishExam(false));
  els.btnExitExam.addEventListener('click', () => exitExam({ goToLearn: true }));

  // Settings & Backup
  els.setAutoNext.addEventListener('change', () => {
    state.autoNext = els.setAutoNext.checked;
    saveState();
  });
  els.setShowDrugTags.addEventListener('change', () => {
    state.showDrugTags = els.setShowDrugTags.checked;
    saveState();
    renderQuestion();
  });
  els.setShowDiagrams.addEventListener('change', () => {
    state.showDiagrams = els.setShowDiagrams.checked;
    saveState();
    renderQuestion();
  });
  if (els.setShowStudyTab) {
    els.setShowStudyTab.addEventListener('change', () => {
      state.showStudyTab = els.setShowStudyTab.checked;
      saveState();
      applyStudyTabVisibility();
      if (activeView === 'quiz') renderQuestion();
    });
  }
  if (els.btnAnkiExport) {
    els.btnAnkiExport.addEventListener('click', () => handleAnkiExport(els.btnAnkiExport, { forcePersonalized: false }));
  }
  if (els.btnSettingsAnkiProgress) {
    els.btnSettingsAnkiProgress.addEventListener('click', () =>
      handleAnkiExport(els.btnSettingsAnkiProgress, { forcePersonalized: true })
    );
  }
  els.btnExportState.addEventListener('click', exportStateBackup);
  els.importStateFile.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) importStateBackup(file);
    e.target.value = '';
  });
  els.btnReset.addEventListener('click', async () => {
    const ok = await appConfirm({
      title: 'Gesamten Lernstand löschen?',
      message: 'Wirklich alle gespeicherten Antworten, Markierungen, Durchstreichungen, Textmarkierungen und Rechennotizen löschen?',
      hint: 'Diese Aktion kann nicht rückgängig gemacht werden.',
      confirmText: 'Alles löschen',
      danger: true,
    });
    if (!ok) return;
    state.answers = {};
    state.marked = {};
    state.struck = {};
    state.stmtMarks = {};
    state.calcNotes = {};
    state.highlights = {};
    state.lastSession = null;
    state.lastSessionByScope = {};
    state.activeExam = null;
    state.sessions = [];
    state.activeSessionId = null;
    state.sessionsMigrated = true;
    state.srs = {};
    state.srsDailyLog = {};
    state.srsTodayByScope = {};
    state.srsSeeded = true;
    clearActiveSrsState({ persist: false });
    clearFreshRound();
    stopExamTimer();
    examSession = null;
    els.examResultCard.hidden = true;
    saveState();
    els.settingsModal.close();
    if (activeView === 'learn') renderLearnView();
    if (activeView === 'stats') renderStatsView();
    renderQuestion();
    showToast('Fortschritt zurückgesetzt.');
  });

  const flushBeforeUnload = () => {
    let uiChanged = false;
    const isFocus = Boolean(examSession || srsSession || getActiveSession());
    if (!isFocus && els.secFilters && state.filtersOpen !== els.secFilters.open) {
      state.filtersOpen = els.secFilters.open;
      uiChanged = true;
    }
    if (!isFocus && els.secDrugs && state.drugsOpen !== els.secDrugs.open) {
      state.drugsOpen = els.secDrugs.open;
      uiChanged = true;
    }
    if (!isFocus && els.secHeatmap && state.heatmapOpen !== els.secHeatmap.open) {
      state.heatmapOpen = els.secHeatmap.open;
      uiChanged = true;
    }
    if (els.formulaHintBox && !els.formulaHintBox.hidden && state.formulaHintOpen !== els.formulaHintBox.open) {
      state.formulaHintOpen = els.formulaHintBox.open;
      uiChanged = true;
    }
    if (els.calcNotesBox && !els.calcNotesBox.hidden && state.calcNotesOpen !== els.calcNotesBox.open) {
      state.calcNotesOpen = els.calcNotesBox.open;
      uiChanged = true;
    }
    if (uiChanged) saveState();
    if (examSession) {
      saveActiveExamState();
    } else if (srsSession) {
      saveActiveSrsState();
    } else if (activeView === 'quiz') {
      const activeSess = getActiveSession();
      if (activeSess) {
        activeSess.currentIdx = currentIdx;
        saveState();
      } else {
        const q = filtered[currentIdx] || null;
        saveQuizSessionSnapshot(q ? q.id : null, q ? currentIdx : 0);
      }
    }
    saveScrollPosition();
  };
  window.addEventListener('pagehide', flushBeforeUnload);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      activePaceStartedAt = 0;
      flushBeforeUnload();
    }
  });

  // Feedback modal + optional visual area-selection overlay (in-app -> /api/feedback -> GitHub Issues)
  let feedbackCategory = 'feedback';
  let feedbackQuestionContext = null;
  let feedbackSelectionContext = null;
  let feedbackSubmitting = false;
  let fbAreaSelecting = false;
  let fbDragStart = null;

  const renderFeedbackCtx = () => {
    if (els.feedbackSelectionCtx && els.feedbackSelectionTitle && els.feedbackSelectionExcerpt) {
      if (!feedbackSelectionContext) {
        els.feedbackSelectionCtx.hidden = true;
      } else {
        const sel = feedbackSelectionContext;
        const areaName = sel.elements && sel.elements.length ? sel.elements.slice(0, 2).join(', ') : 'Bereich';
        els.feedbackSelectionTitle.textContent = `Markierter Bereich (${areaName} · ${sel.rect.w}×${sel.rect.h} px)`;
        els.feedbackSelectionExcerpt.textContent = sel.textExcerpt ? `„${sel.textExcerpt}“` : 'Visueller Bereich erfasst';
        els.feedbackSelectionCtx.hidden = false;
      }
    }
    if (els.btnSelectArea) {
      els.btnSelectArea.hidden = Boolean(feedbackSelectionContext);
    }
    if (!els.feedbackQuestionCtx || !els.feedbackQuestionCtxText) return;
    if (!feedbackQuestionContext) {
      els.feedbackQuestionCtx.hidden = true;
      return;
    }
    const q = feedbackQuestionContext;
    const chap = q.dellas || q.chapter || '';
    els.feedbackQuestionCtxText.textContent = `Bezieht sich auf Frage Orig. #${q.id}${chap ? ` (${chap})` : ''}`;
    els.feedbackQuestionCtx.hidden = false;
  };

  const setFeedbackStatus = (kind, text) => {
    if (!els.feedbackStatus) return;
    if (!text) {
      els.feedbackStatus.hidden = true;
      els.feedbackStatus.textContent = '';
      els.feedbackStatus.className = 'fb-status';
      return;
    }
    els.feedbackStatus.className = `fb-status ${kind === 'ok' ? 'is-ok' : 'is-err'}`;
    els.feedbackStatus.textContent = text;
    els.feedbackStatus.hidden = false;
  };

  const stopFeedbackAreaSelect = () => {
    fbAreaSelecting = false;
    fbDragStart = null;
    if (els.fbSelectBox) els.fbSelectBox.hidden = true;
    if (els.fbSelectOverlay) els.fbSelectOverlay.hidden = true;
  };

  const captureSelectionFromRect = (left, top, width, height) => {
    const right = left + width;
    const bottom = top + height;
    const labels = new Set();
    const describeEl = (el) => {
      if (!el || el === document.body || el === document.documentElement) return null;
      const landmark = el.closest(
        '#quizCard, #expBox, #expDiagrams, #secHeatmap, #planForecastChart, #planExamRows, #planSettingsBox, #sessionsCard, #chapterStatsList, #statsKpiRow, .ov-card, .option-btn, .topbar, .card'
      );
      if (!landmark) return null;
      if (landmark.id) return `#${landmark.id}`;
      const cls = [...landmark.classList].find((c) => !['card', 'btn', 'btn-sm'].includes(c));
      return cls ? `.${cls}` : landmark.tagName.toLowerCase();
    };

    const stepsX = Math.max(2, Math.min(6, Math.ceil(width / 80)));
    const stepsY = Math.max(2, Math.min(6, Math.ceil(height / 60)));
    for (let ix = 0; ix <= stepsX; ix++) {
      for (let iy = 0; iy <= stepsY; iy++) {
        const px = Math.min(window.innerWidth - 1, Math.max(0, left + (width * ix) / stepsX));
        const py = Math.min(window.innerHeight - 1, Math.max(0, top + (height * iy) / stepsY));
        const hit = document.elementFromPoint(px, py);
        const desc = describeEl(hit);
        if (desc) labels.add(desc);
      }
    }

    // Extract visible text snippets inside the selected rectangle
    const snippets = [];
    const seenSnippets = new Set();
    const root = document.querySelector('.view-shell:not([hidden])') || document.body;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const txt = (node.nodeValue || '').replace(/\s+/g, ' ').trim();
      if (!txt || txt.length < 2) continue;
      const parent = node.parentElement;
      if (!parent || parent.closest('[hidden], script, style, .fb-select-overlay')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const intersects = r.right >= left && r.left <= right && r.bottom >= top && r.top <= bottom;
      if (intersects && !seenSnippets.has(txt)) {
        seenSnippets.add(txt);
        snippets.push(txt);
        if (snippets.join(' · ').length > 420) break;
      }
    }

    return {
      rect: {
        x: Math.round(left),
        y: Math.round(top),
        w: Math.round(width),
        h: Math.round(height),
      },
      elements: [...labels].slice(0, 8),
      textExcerpt: snippets.join(' · ').slice(0, 420),
    };
  };

  const openFeedbackModal = ({ category = 'feedback', includeQuestion = false, prefillExplanation = false, selection = null, preserveDraft = false } = {}) => {
    if (!els.feedbackModal) return;
    stopFeedbackAreaSelect();
    if (!preserveDraft) {
      feedbackCategory = category || 'feedback';
      feedbackSelectionContext = selection;
      feedbackQuestionContext = null;
      let initialMessage = '';
      if (includeQuestion) {
        const list = getActiveList();
        const q = list[currentIdx];
        if (q) {
          const userAns = getAnswerFor(q.id);
          feedbackQuestionContext = {
            id: q.id,
            dellas: q.dellas || '',
            chapter: q.chapter || '',
            subtopic: q.subtopic || '',
            selectedLetter: typeof userAns === 'number' ? LETTERS[userAns] || '' : '',
            correctLetter: typeof q.correct === 'number' ? LETTERS[q.correct] || '' : '',
            textSnippet: (q.text || '').slice(0, 260),
          };
          if (prefillExplanation) {
            const curExp = (q.explanation || '').trim();
            initialMessage = curExp
              ? `Vorschlag für eine verbesserte Erklärung:\n\n${curExp}`
              : 'Vorschlag für eine verbesserte Erklärung:\n\n';
          }
        }
      }
      if (els.feedbackMessage) els.feedbackMessage.value = initialMessage;
    } else if (selection !== undefined) {
      feedbackSelectionContext = selection;
    }
    renderFeedbackCtx();
    setFeedbackStatus('', '');
    if (els.feedbackWebsite) els.feedbackWebsite.value = '';
    if (els.btnSubmitFeedback) {
      els.btnSubmitFeedback.disabled = false;
      els.btnSubmitFeedback.textContent = 'Absenden';
    }
    if (!els.feedbackModal.open) els.feedbackModal.showModal();
    setTimeout(() => {
      if (els.feedbackMessage) {
        els.feedbackMessage.focus();
        const len = els.feedbackMessage.value.length;
        if (len) els.feedbackMessage.setSelectionRange(len, len);
      }
    }, 30);
  };

  const startFeedbackAreaSelect = () => {
    if (!els.fbSelectOverlay) return;
    if (els.feedbackModal && els.feedbackModal.open) els.feedbackModal.close();
    fbAreaSelecting = true;
    fbDragStart = null;
    if (els.fbSelectBox) els.fbSelectBox.hidden = true;
    els.fbSelectOverlay.hidden = false;
  };

  const cancelFeedbackAreaSelect = () => {
    stopFeedbackAreaSelect();
    openFeedbackModal({ preserveDraft: true, selection: feedbackSelectionContext });
  };

  if (els.fbSelectOverlay) {
    els.fbSelectOverlay.addEventListener('pointerdown', (e) => {
      if (!fbAreaSelecting) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (els.fbSelectBar && els.fbSelectBar.contains(e.target)) return;
      e.preventDefault();
      fbDragStart = { x: e.clientX, y: e.clientY };
      if (els.fbSelectBox) {
        els.fbSelectBox.style.left = `${e.clientX}px`;
        els.fbSelectBox.style.top = `${e.clientY}px`;
        els.fbSelectBox.style.width = '0px';
        els.fbSelectBox.style.height = '0px';
        els.fbSelectBox.hidden = false;
      }
      if (els.fbSelectOverlay.setPointerCapture) {
        try { els.fbSelectOverlay.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    els.fbSelectOverlay.addEventListener('pointermove', (e) => {
      if (!fbAreaSelecting || !fbDragStart || !els.fbSelectBox) return;
      const left = Math.min(fbDragStart.x, e.clientX);
      const top = Math.min(fbDragStart.y, e.clientY);
      const width = Math.abs(e.clientX - fbDragStart.x);
      const height = Math.abs(e.clientY - fbDragStart.y);
      els.fbSelectBox.style.left = `${left}px`;
      els.fbSelectBox.style.top = `${top}px`;
      els.fbSelectBox.style.width = `${width}px`;
      els.fbSelectBox.style.height = `${height}px`;
    });

    els.fbSelectOverlay.addEventListener('pointerup', (e) => {
      if (!fbAreaSelecting || !fbDragStart) return;
      const left = Math.min(fbDragStart.x, e.clientX);
      const top = Math.min(fbDragStart.y, e.clientY);
      const width = Math.max(8, Math.abs(e.clientX - fbDragStart.x));
      const height = Math.max(8, Math.abs(e.clientY - fbDragStart.y));
      stopFeedbackAreaSelect();
      const selection = captureSelectionFromRect(left, top, width, height);
      openFeedbackModal({ preserveDraft: true, selection });
    });
  }

  if (els.btnFbCancelArea) {
    els.btnFbCancelArea.addEventListener('click', cancelFeedbackAreaSelect);
  }
  if (els.btnSelectArea) {
    els.btnSelectArea.addEventListener('click', startFeedbackAreaSelect);
  }
  if (els.btnReselectArea) {
    els.btnReselectArea.addEventListener('click', startFeedbackAreaSelect);
  }
  if (els.btnClearSelectionCtx) {
    els.btnClearSelectionCtx.addEventListener('click', () => {
      feedbackSelectionContext = null;
      renderFeedbackCtx();
    });
  }

  if (els.btnFeedback) {
    els.btnFeedback.addEventListener('click', () => {
      const onQuestion = activeView === 'quiz' && els.quizCard && !els.quizCard.hidden;
      openFeedbackModal({ category: 'feedback', includeQuestion: onQuestion });
    });
  }
  if (els.btnReportQuestion) {
    els.btnReportQuestion.addEventListener('click', () => {
      openFeedbackModal({ category: 'content', includeQuestion: true });
    });
  }
  if (els.btnImproveExplanation) {
    els.btnImproveExplanation.addEventListener('click', () => {
      openFeedbackModal({ category: 'content', includeQuestion: true, prefillExplanation: true });
    });
  }
  const closeFeedbackModal = () => {
    if (els.feedbackModal && els.feedbackModal.open) els.feedbackModal.close();
  };
  if (els.btnCloseFeedback) els.btnCloseFeedback.addEventListener('click', closeFeedbackModal);
  if (els.btnCancelFeedback) els.btnCancelFeedback.addEventListener('click', closeFeedbackModal);
  if (els.feedbackModal) {
    els.feedbackModal.addEventListener('click', (e) => {
      if (e.target === els.feedbackModal) closeFeedbackModal();
    });
  }
  if (els.btnClearFeedbackCtx) {
    els.btnClearFeedbackCtx.addEventListener('click', () => {
      feedbackQuestionContext = null;
      renderFeedbackCtx();
    });
  }
  if (els.feedbackForm) {
    els.feedbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (feedbackSubmitting) return;
      const message = (els.feedbackMessage?.value || '').trim();
      if (message.length < 5) {
        setFeedbackStatus('err', 'Bitte gib mindestens 5 Zeichen ein.');
        els.feedbackMessage?.focus();
        return;
      }
      feedbackSubmitting = true;
      setFeedbackStatus('', '');
      if (els.btnSubmitFeedback) {
        els.btnSubmitFeedback.disabled = true;
        els.btnSubmitFeedback.textContent = 'Sende…';
      }
      const modeLabel = examSession
        ? 'Klausur'
        : srsSession
          ? (srsSession.endless ? 'Anki (Vorauslernen)' : 'Anki (Tagesziel)')
          : getActiveSession()
            ? 'Sitzung'
            : 'Freie Übung';
      try {
        const res = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: feedbackCategory || (feedbackQuestionContext ? 'content' : 'feedback'),
            message,
            website: els.feedbackWebsite?.value || '',
            question: feedbackQuestionContext,
            selection: feedbackSelectionContext,
            meta: {
              appVersion: APP_VERSION,
              view: activeView,
              mode: modeLabel,
              viewport: `${window.innerWidth}×${window.innerHeight}`,
              userAgent: navigator.userAgent,
            },
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Meldung konnte nicht gesendet werden.');
        }
        setFeedbackStatus('ok', 'Danke! Deine Meldung wurde erfolgreich übermittelt.');
        if (els.feedbackMessage) els.feedbackMessage.value = '';
        showToast('✓ Feedback gesendet – danke!');
        setTimeout(() => closeFeedbackModal(), 1100);
      } catch (err) {
        setFeedbackStatus('err', err?.message || 'Fehler beim Senden. Bist du online?');
      } finally {
        feedbackSubmitting = false;
        if (els.btnSubmitFeedback) {
          els.btnSubmitFeedback.disabled = false;
          els.btnSubmitFeedback.textContent = 'Absenden';
        }
      }
    });
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (fbAreaSelecting) {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancelFeedbackAreaSelect();
      }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (
      els.settingsModal.open ||
      (els.legalModal && els.legalModal.open) ||
      (els.examSetupModal && els.examSetupModal.open) ||
      (els.feedbackModal && els.feedbackModal.open) ||
      (els.appDialog && els.appDialog.open) ||
      document.getElementById('syncJoinModal')?.open
    ) return;

    const k = e.key.toLowerCase();
    if (activeView !== 'quiz') return;

    const list = getActiveList();
    const q = list[currentIdx];
    if (!q) return;

    if (srsSession && srsSession.currentAnswered) {
      if (k === 'enter' || k === ' ' || k === 'arrowright') {
        e.preventDefault();
        advanceSrsQueue();
        return;
      }
    }

    if (k === 'arrowright' || k === ' ') {
      if (srsSession) return;
      if (k === ' ') e.preventDefault();
      if (currentIdx < list.length - 1) {
        currentIdx++;
        renderQuestion();
      }
    } else if (k === 'arrowleft') {
      if (srsSession) return;
      if (currentIdx > 0) {
        currentIdx--;
        renderQuestion();
      }
    } else if (k === 'm') {
      if (state.marked[q.id]) {
        delete state.marked[q.id];
        showToast('Markierung entfernt');
      } else {
        state.marked[q.id] = true;
        showToast('★ Frage markiert');
      }
      saveState();
      renderQuestion();
    } else {
      if (q.type === 'numeric') return;
      const displayIdx = ['a', 'b', 'c', 'd', 'e'].indexOf(k);
      const numIdx = ['1', '2', '3', '4', '5'].indexOf(k);
      const chosenSlot = displayIdx >= 0 ? displayIdx : numIdx;
      if (chosenSlot >= 0) {
        const order = getOptionOrder(q);
        if (chosenSlot < order.length) {
          selectOption(q, order[chosenSlot]);
        }
      }
    }
  });
}

function initModeBannerPlacement() {
  const slot = document.getElementById('modeBannerSlot');
  const sidebar = document.getElementById('sidebarPanel');
  const mainArea = document.getElementById('quizMainArea');
  if (!slot || !sidebar || !mainArea) return;
  const mq = window.matchMedia('(max-width: 960px)');
  const place = () => {
    if (mq.matches) {
      if (slot.parentElement !== mainArea) mainArea.prepend(slot);
    } else {
      const mobileHeader = sidebar.querySelector('.sidebar-mobile-header');
      if (slot.parentElement !== sidebar) {
        if (mobileHeader) mobileHeader.insertAdjacentElement('afterend', slot);
        else sidebar.prepend(slot);
      }
    }
  };
  place();
  if (typeof mq.addEventListener === 'function') mq.addEventListener('change', place);
  else if (typeof mq.addListener === 'function') mq.addListener(place);
}

// Bootstrap
async function init() {
  try {
    loadState();
    applyTheme();
    syncControlsFromState();
    highlightNavTab(getPreferredInitialView());
    initAbbrTooltips();
    initQuestionHighlighter();
    initModeBannerPlacement();
    initMobileSidebarSwipe();
    bindEvents();
    bindSyncEvents();

    // Beim Start kurz auf den Server-Stand warten (max. 2,5 s, offline kein Blockieren)
    const startupSync = getSyncCode()
      ? Promise.race([runSync(), new Promise((r) => setTimeout(r, SYNC_STARTUP_WAIT_MS))])
      : Promise.resolve();
    const [qRes, dRes] = await Promise.all([
      fetch('/data/questions.json?v=164'),
      fetch('/data/drugs.json?v=156'),
      startupSync,
    ]);
    if (!qRes.ok || !dRes.ok) throw new Error('Fragendaten konnten nicht geladen werden.');
    ALL_QUESTIONS = await qRes.json();
    CATALOG_DRUGS = await dRes.json();
    QUESTION_BY_ID = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

    syncControlsFromState();
    renderExamScopeLists();
    updateScopeLabels();
    initFilters();
    renderDrugs();
    seedSrsFromExistingAnswers();
    updatePlanDueBadge();

    const hasQuizSession = restoreQuizSession();
    const hasActiveSrs = restoreActiveSrs();
    const hasActiveExam = restoreActiveExam();
    const initialView =
      normalizeActiveView(state.activeView) || (hasActiveExam || hasActiveSrs || hasQuizSession ? 'quiz' : 'learn');

    els.loadingBanner.hidden = true;
    switchView(initialView);
    syncAppReady = true;

    const savedScrollY = consumeSavedScrollPosition(initialView);
    if (savedScrollY != null) {
      requestAnimationFrame(() => window.scrollTo(0, savedScrollY));
    }
  } catch (err) {
    console.error('Init error:', err);
    els.loadingBanner.innerHTML = `<div style="text-align:center"><p style="color:var(--danger);margin-bottom:0.6rem;">Fehler beim Laden der Plattform: ${err?.message || err}</p><button class="btn btn-primary btn-sm" onclick="location.reload()">Neu laden</button></div>`;
  }

  // Register offline Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
}

init();
