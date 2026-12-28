import { getDiagram, formatPharmaHtml, formatExplanationHtml, getDrugInfo } from '/diagrams.js?v=64';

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
};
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
const VALID_VIEWS = new Set(['learn', 'quiz', 'stats']);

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
  showDrugTags: true,
  showDiagrams: true,
  diagramOpen: {},      // diagramId -> boolean (persisted open/collapsed state per solution diagram)
  diagramsDefaultOpen: null, // null | boolean (fallback preference for newly encountered diagrams)
  drugSort: 'freq_desc',
  filtersOpen: true,
  drugsOpen: false,
  heatmapOpen: false,
  formulaHintOpen: false,
  calcNotesOpen: false,
  sidebarOrder: [...DEFAULT_SIDEBAR_ORDER],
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
  srsSeeded: false,
};

function normalizeActiveView(view) {
  if (view === 'plan' || view === 'sessions' || view === 'exam') return 'learn';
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

function normalizeSidebarOrder(order) {
  const valid = Array.isArray(order)
    ? [...new Set(order.filter((id) => DEFAULT_SIDEBAR_ORDER.includes(id)))]
    : [];
  for (const id of DEFAULT_SIDEBAR_ORDER) {
    if (!valid.includes(id)) valid.push(id);
  }
  return valid;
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
        activeView: normalizeActiveView(parsed.activeView),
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
        sidebarOrder: normalizeSidebarOrder(parsed.sidebarOrder),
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
        srsSeeded: Boolean(parsed.srsSeeded),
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
  brandSub: $('brandSub'),
  loadingBanner: $('loadingBanner'),
  viewLearn: $('viewLearn'),
  viewQuiz: $('viewQuiz'),
  viewStats: $('viewStats'),
  tabLearn: $('tabLearn'),
  tabPlanDue: $('tabPlanDue'),
  tabQuiz: $('tabQuiz'),
  tabStats: $('tabStats'),
  btnMobileFilters: $('btnMobileFilters'),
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
  examProgressText: $('examProgressText'),
  examTimer: $('examTimer'),
  btnFinishExam: $('btnFinishExam'),
  btnExitExam: $('btnExitExam'),
  examResultCard: $('examResultCard'),
  srsBanner: $('srsBanner'),
  srsBannerBadge: $('srsBannerBadge'),
  srsBannerTitle: $('srsBannerTitle'),
  srsBannerStats: $('srsBannerStats'),
  btnSrsExit: $('btnSrsExit'),
  sessionBanner: $('sessionBanner'),
  sessionBannerBadge: $('sessionBannerBadge'),
  sessionBannerTitle: $('sessionBannerTitle'),
  sessionBannerStats: $('sessionBannerStats'),
  btnSessionRetryWrong: $('btnSessionRetryWrong'),
  btnSessionRestart: $('btnSessionRestart'),
  btnSessionRename: $('btnSessionRename'),
  btnSessionExit: $('btnSessionExit'),
  activeChips: $('activeChips'),

  quizCard: $('quizCard'),
  emptyState: $('emptyState'),
  btnEmptyReset: $('btnEmptyReset'),
  qCounter: $('qCounter'),
  qOrigId: $('qOrigId'),
  qDellas: $('qDellas'),
  qSubtopic: $('qSubtopic'),
  qUncertain: $('qUncertain'),
  btnClearHighlights: $('btnClearHighlights'),
  btnClearAnswer: $('btnClearAnswer'),
  btnMark: $('btnMark'),
  qText: $('qText'),
  statementsBox: $('statementsBox'),
  statementsList: $('statementsList'),
  tableWrap: $('tableWrap'),
  formulaHintBox: $('formulaHintBox'),
  formulaHintBody: $('formulaHintBody'),
  calcNotesBox: $('calcNotesBox'),
  calcNotesBadge: $('calcNotesBadge'),
  calcNotesSymbols: $('calcNotesSymbols'),
  btnClearCalcNotes: $('btnClearCalcNotes'),
  calcNotesInput: $('calcNotesInput'),
  calcNotesHint: $('calcNotesHint'),
  optList: $('optList'),
  expBox: $('expBox'),
  expTitle: $('expTitle'),
  expBody: $('expBody'),
  expUncertain: $('expUncertain'),
  expDrugs: $('expDrugs'),
  expDiagrams: $('expDiagrams'),
  btnPrev: $('btnPrev'),
  btnNext: $('btnNext'),
  jumpGroup: $('jumpGroup'),
  srsNavInfo: $('srsNavInfo'),
  jumpInput: $('jumpInput'),
  btnJump: $('btnJump'),

  // Stats view
  statsScopeSubtitle: $('statsScopeSubtitle'),
  msExamStats: $('msExamStats'),
  msExamStatsLabel: $('msExamStatsLabel'),
  msExamStats5Sem: $('msExamStats5Sem'),
  msExamStatsAll: $('msExamStatsAll'),
  msExamStatsList: $('msExamStatsList'),
  statsScopeHint: $('statsScopeHint'),
  statsKpiRow: $('statsKpiRow'),
  sessionsCard: $('sessionsCard'),
  sessionsCountBadge: $('sessionsCountBadge'),
  btnOpenExamModal: $('btnOpenExamModal'),
  sessionFilterTabs: $('sessionFilterTabs'),
  btnClearSessions: $('btnClearSessions'),
  sessionList: $('sessionList'),
  chapterStatsList: $('chapterStatsList'),

  // Learn / Plan (Anki / FSRS) hub
  planScopeSubtitle: $('planScopeSubtitle'),
  msExamPlan: $('msExamPlan'),
  msExamPlanLabel: $('msExamPlanLabel'),
  msExamPlan5Sem: $('msExamPlan5Sem'),
  msExamPlanAll: $('msExamPlanAll'),
  msExamPlanList: $('msExamPlanList'),
  planScopeHint: $('planScopeHint'),
  planSettingsBox: $('planSettingsBox'),
  planSettingsSummaryTxt: $('planSettingsSummaryTxt'),
  planExamDateText: $('planExamDateText'),
  btnPlanDatePicker: $('btnPlanDatePicker'),
  planExamDate: $('planExamDate'),
  planCountdownBadge: $('planCountdownBadge'),
  planExamMeta: $('planExamMeta'),
  planBufferDays: $('planBufferDays'),
  planBufferHint: $('planBufferHint'),
  planNewLimit: $('planNewLimit'),
  planPacingHint: $('planPacingHint'),
  planAutoGrade: $('planAutoGrade'),
  planGradeGrid: $('planGradeGrid'),
  planTodayRow: $('planTodayRow'),
  planStatusBadge: $('planStatusBadge'),
  planTodayTitle: $('planTodayTitle'),
  planReadinessVal: $('planReadinessVal'),
  planTodayFill: $('planTodayFill'),
  planTodayProgressTxt: $('planTodayProgressTxt'),
  planTodayBreakdown: $('planTodayBreakdown'),
  planSecondaryActions: $('planSecondaryActions'),
  planAdvisor: $('planAdvisor'),
  planAdvisorText: $('planAdvisorText'),
  planAdvisorActions: $('planAdvisorActions'),
  btnSrsStartAll: $('btnSrsStartAll'),
  btnSrsStartDue: $('btnSrsStartDue'),
  btnSrsStartNew: $('btnSrsStartNew'),
  btnSrsExtra10: $('btnSrsExtra10'),
  btnSrsExtra25: $('btnSrsExtra25'),
  btnSrsAhead: $('btnSrsAhead'),
  planKpiRow: $('planKpiRow'),
  planForecastChart: $('planForecastChart'),
  btnResetSrs: $('btnResetSrs'),
  planAlgoInfo: $('planAlgoInfo'),

  // Unified New Session (Study / Exam) modal
  examSetupModal: $('examSetupModal'),
  btnCloseExamModal: $('btnCloseExamModal'),
  sessionModeGrid: $('sessionModeGrid'),
  msExamSetup: $('msExamSetup'),
  msExamSetupLabel: $('msExamSetupLabel'),
  msExamSetup5Sem: $('msExamSetup5Sem'),
  msExamSetupAll: $('msExamSetupAll'),
  msExamSetupList: $('msExamSetupList'),
  examScopeHint: $('examScopeHint'),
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
  setAutoNext: $('setAutoNext'),
  setShowDrugTags: $('setShowDrugTags'),
  setShowDiagrams: $('setShowDiagrams'),
  btnExportState: $('btnExportState'),
  importStateFile: $('importStateFile'),
  btnReset: $('btnReset'),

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
    els.msExamStatsList,
    els.msExamPlanList,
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
}

function updateScopeLabels() {
  const info = getScopeSummary();
  if (els.brandSub) els.brandSub.textContent = `${info.label} · MLU Halle`;
  if (els.progScopeTitle) els.progScopeTitle.textContent = `Fortschritt · ${info.short}`;
  if (els.statsScopeSubtitle) {
    els.statsScopeSubtitle.textContent =
      'Dein Fortschritt nach Dellas-Kapiteln. Klicke auf ein Kapitel, um direkt zu trainieren.';
  }
  if (els.statsScopeHint) {
    els.statsScopeHint.textContent = `${info.desc} · ${info.count} Fragen`;
  }
  if (els.planScopeHint) {
    els.planScopeHint.textContent = `${info.desc} · ${info.count} Fragen`;
  }
  if (els.examScopeHint) {
    els.examScopeHint.textContent = `${info.desc} · ${info.count} Fragen`;
  }

  for (const lbl of [
    els.msExamSidebarLabel,
    els.msExamStatsLabel,
    els.msExamPlanLabel,
    els.msExamSetupLabel,
  ]) {
    if (!lbl) continue;
    lbl.textContent = info.trigger;
    lbl.classList.toggle('has-selection', info.hasSelection);
  }
}

function applyExamScopesChange(nextScopes, silent = false) {
  if (examSession && !examSession.finished) {
    if (!confirm('Laufende Klausur beenden und Prüfungsauswahl ändern?')) {
      renderExamScopeLists();
      updateScopeLabels();
      return;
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

function getSrsPlan(scopeKey = getScopeKey()) {
  const saved = state.srsPlanByScope && state.srsPlanByScope[scopeKey];
  const def = DEFAULT_EXAM_DATES[scopeKey] || null;
  const examDate =
    saved && typeof saved.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.examDate)
      ? saved.examDate
      : def
        ? def.date
        : '';
  const targetGrade = saved && GRADE_CONFIGS[saved.targetGrade] ? saved.targetGrade : '2';
  const newLimit = saved && saved.newLimit !== undefined ? String(saved.newLimit) : 'auto';
  const daysLeft = getDaysUntilExam(examDate);
  const defaultBuffer = daysLeft != null && daysLeft >= 10 ? 7 : 2;
  const bufferDays =
    saved && typeof saved.bufferDays === 'number' && Number.isFinite(saved.bufferDays) && saved.bufferDays >= 0
      ? Math.round(saved.bufferDays)
      : defaultBuffer;
  const autoAdjustGrade = Boolean(saved && saved.autoAdjustGrade);
  return { examDate, targetGrade, newLimit, bufferDays, autoAdjustGrade };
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

function srsRetrievability(elapsedDays, stability) {
  const s = Math.max(0.2, stability || 0.4);
  const t = Math.max(0, elapsedDays || 0);
  return 1 / (1 + t / (9 * s));
}

function srsIntervalForRetention(stability, retention) {
  const r = Math.min(0.98, Math.max(0.5, retention || 0.88));
  return 9 * Math.max(0.2, stability) * (1 / r - 1);
}

function formatSrsInterval(days) {
  if (days < 1 / 24) {
    const mins = Math.max(1, Math.round(days * 24 * 60));
    return `${mins} Min.`;
  }
  if (days < 1) {
    const hrs = Math.max(1, Math.round(days * 24));
    return `${hrs} Std.`;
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
  const plan = getSrsPlan();
  const gradeCfg = GRADE_CONFIGS[plan.targetGrade] || GRADE_CONFIGS['2'];
  const daysLeft = getDaysUntilExam(plan.examDate);

  let changed = false;
  for (const [qidStr, ansIdx] of Object.entries(state.answers || {})) {
    const qid = Number(qidStr);
    if (state.srs[qid]) continue;
    const q = QUESTION_BY_ID.get(qid);
    if (!q) continue;
    if (ansIdx === q.correct) {
      const stab = 3.0;
      let intDays = Math.max(1, Math.round(srsIntervalForRetention(stab, gradeCfg.retention)));
      if (daysLeft != null && daysLeft >= 2) {
        intDays = Math.min(intDays, Math.max(1, Math.min(4, daysLeft - 1)));
      }
      state.srs[qid] = {
        stability: stab,
        difficulty: 4.8,
        reps: 1,
        lapses: 0,
        interval: intDays,
        due: now + intDays * MS_PER_DAY,
        lastReview: now,
        state: 'review',
      };
    } else {
      state.srs[qid] = {
        stability: 0.4,
        difficulty: 7.2,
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
    const prevS = card ? card.stability || 0.4 : 0.4;
    const prevD = card ? card.difficulty || 5.5 : 5.5;
    const nextS = Math.max(0.4, Number((0.35 * Math.pow(prevS, 0.6)).toFixed(2)));
    const nextD = Math.min(10, Math.max(1, Number((prevD + 1.2).toFixed(2))));
    const intDays = 10 / (24 * 60); // 10 minutes
    return {
      stability: nextS,
      difficulty: nextD,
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
  if (!card || !card.reps) {
    nextS = 2.8;
    nextD = 4.8;
  } else {
    const prevS = Math.max(0.4, card.stability || 1);
    const prevD = Math.min(10, Math.max(1, card.difficulty || 5));
    const elapsed = Math.max(0.1, (now - (card.lastReview || now)) / MS_PER_DAY);
    const R = srsRetrievability(elapsed, prevS);
    nextD = Math.min(10, Math.max(1, Number((prevD - 0.25 + 0.08 * (5 - prevD)).toFixed(2))));
    const fsrsGain =
      1 + Math.exp(0.92) * (11 - nextD) * Math.pow(prevS, -0.22) * (Math.exp(0.82 * (1 - R)) - 1);
    nextS = Number(Math.max(prevS * 1.65, prevS * fsrsGain).toFixed(2));
  }

  let intDays = Math.max(1, Math.round(srsIntervalForRetention(nextS, targetR)));
  if (daysUntilExam != null && daysUntilExam >= 2) {
    const rAtExam = srsRetrievability(daysUntilExam, nextS);
    if (rAtExam < targetR) {
      intDays = Math.min(intDays, Math.max(1, daysUntilExam - 1));
    }
  }

  return {
    stability: nextS,
    difficulty: nextD,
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
    ? { reviewed: entry.reviewed || 0, newLearned: entry.newLearned || 0, correct: entry.correct || 0 }
    : { reviewed: 0, newLearned: 0, correct: 0 };
}

function recordSrsDailyLog(wasNew, wasCorrect) {
  if (!state.srsDailyLog || typeof state.srsDailyLog !== 'object') state.srsDailyLog = {};
  const key = getLocalDayKey();
  const cur = getTodaySrsLog();
  cur.reviewed += 1;
  if (wasNew) cur.newLearned += 1;
  if (wasCorrect) cur.correct += 1;
  state.srsDailyLog[key] = cur;
}

function syncSrsFromNormalAnswer(q, origIdx) {
  if (!q) return;
  if (!state.srs || typeof state.srs !== 'object') state.srs = {};
  const now = Date.now();
  const existing = state.srs[q.id] || null;
  const plan = getSrsPlan();
  const isCorrect = origIdx === q.correct;

  if (!isCorrect) {
    state.srs[q.id] = computeSrsNext(existing, false, plan, now);
    state.srs[q.id].due = now;
    recordSrsDailyLog(!existing, false);
  } else if (!existing || existing.due <= getEndOfDayMs(0)) {
    state.srs[q.id] = computeSrsNext(existing, true, plan, now);
    recordSrsDailyLog(!existing, true);
  }
}

function computeSrsScopeSummary() {
  seedSrsFromExistingAnswers();
  const pool = getScopedQuestions();
  const plan = getSrsPlan();
  const gradeCfg = GRADE_CONFIGS[plan.targetGrade] || GRADE_CONFIGS['2'];
  const daysLeft = getDaysUntilExam(plan.examDate);
  const endToday = getEndOfDayMs(0);
  const todayLog = getTodaySrsLog();

  const dueIds = [];
  const aheadIds = [];
  const newIds = [];
  let learningCount = 0;
  let reviewCount = 0;
  let examReadyCount = 0;
  let expectedRecallSum = 0;
  let studiedRecallSum = 0;
  let studiedCount = 0;

  const forecast = [0, 0, 0, 0, 0, 0, 0];
  const dayStarts = Array.from({ length: 8 }, (_, i) => getStartOfDayMs(i));
  const aheadHorizon = getEndOfDayMs(3);

  for (const q of pool) {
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
      daysLeft != null && daysLeft > 0
        ? Math.max(0, (dayStarts[0] + daysLeft * MS_PER_DAY - (card.lastReview || Date.now())) / MS_PER_DAY)
        : Math.max(0, (Date.now() - (card.lastReview || Date.now())) / MS_PER_DAY);
    const recallAtExam =
      card.state === 'relearning' || card.state === 'learning'
        ? 0.35
        : Math.min(0.98, srsRetrievability(elapsedToExam, card.stability));

    expectedRecallSum += recallAtExam;
    studiedRecallSum += recallAtExam;
    if (!isLearning && recallAtExam >= gradeCfg.retention) {
      examReadyCount++;
    }
  }

  // Sort due cards: most lapsed / earliest due first; ahead cards earliest due first
  dueIds.sort((a, b) => b.lapses - a.lapses || a.due - b.due);
  aheadIds.sort((a, b) => a.due - b.due);
  const sortedDueIds = dueIds.map((x) => x.id);
  const sortedAheadIds = aheadIds.map((x) => x.id);

  // Calculate today's new-card quota from exam date + user-selected buffer (e.g. 7 days = 1 week)
  const bufferDays = plan.bufferDays;
  const effectiveStudyDays =
    daysLeft != null ? Math.max(1, daysLeft - bufferDays) : 14;
  const totalNewRemaining = newIds.length;
  const autoDailyNew =
    totalNewRemaining > 0
      ? Math.max(1, Math.ceil((totalNewRemaining + todayLog.newLearned) / effectiveStudyDays))
      : 0;
  const dailyNewTarget =
    plan.newLimit === 'auto'
      ? autoDailyNew
      : Math.max(0, parseInt(plan.newLimit, 10) || 25);
  const newRemainingToday = Math.max(0, Math.min(totalNewRemaining, dailyNewTarget - todayLog.newLearned));
  const todayNewIds = newIds.slice(0, newRemainingToday);

  // Feasibility & realistic grade projection
  const totalPool = pool.length;
  const expectedExamPct = totalPool ? Math.round((expectedRecallSum / totalPool) * 100) : 0;
  const studiedExamPct = studiedCount ? Math.round((studiedRecallSum / studiedCount) * 100) : 0;

  const daysAvailableBeforeExam = daysLeft != null ? Math.max(0, daysLeft) : 14;
  const daysNeededForNew =
    totalNewRemaining > 0 && dailyNewTarget > 0
      ? Math.ceil(totalNewRemaining / dailyNewTarget)
      : 0;
  const finishDateObj = new Date();
  finishDateObj.setDate(finishDateObj.getDate() + Math.max(0, daysNeededForNew));
  const finishDateDE = formatIsoDateDE(getLocalDayKey(finishDateObj));
  const realBufferDays =
    daysLeft != null ? daysLeft - daysNeededForNew : null;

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
    forecast,
    remainingTodayTotal: sortedDueIds.length + todayNewIds.length,
  };
}

function updatePlanDueBadge() {
  if (!els.tabPlanDue || ALL_QUESTIONS.length === 0) return;
  const s = computeSrsScopeSummary();
  const rem = s.remainingTodayTotal;
  els.tabPlanDue.hidden = rem <= 0;
  els.tabPlanDue.textContent = rem > 99 ? '99+' : String(rem);
}

function renderLearnView() {
  if (!els.viewLearn) return;
  renderExamScopeLists();
  updateScopeLabels();

  let s = computeSrsScopeSummary();

  // Optional automatic grade adjustment when the current target is no longer realistically reachable
  if (s.plan.autoAdjustGrade && s.needsGradeAdjustment) {
    saveSrsPlanPatch({ targetGrade: s.recommendedGrade });
    s = computeSrsScopeSummary();
    showToast(`Wunschnote automatisch auf ${GRADE_CONFIGS[s.plan.targetGrade].label} angepasst.`);
  }

  const { plan, gradeCfg, daysLeft } = s;

  if (els.planSettingsSummaryTxt) {
    const datePart = plan.examDate ? `Klausur ${formatIsoDateDE(plan.examDate)}` : 'Kein Klausurtermin';
    const gradeShort = gradeCfg.label.split(' (')[0];
    const bufPart = `${plan.bufferDays} ${plan.bufferDays === 1 ? 'Tag' : 'Tage'} Puffer`;
    els.planSettingsSummaryTxt.textContent = `⚙️ ${datePart} · Ziel ${gradeShort} (≥ ${gradeCfg.minPct} %) · ${bufPart}`;
  }

  if (els.planExamDate) els.planExamDate.value = plan.examDate || '';
  if (els.planExamDateText) els.planExamDateText.value = formatIsoDateDE(plan.examDate || '');
  if (els.planBufferDays) els.planBufferDays.value = String(plan.bufferDays);
  if (els.planNewLimit) els.planNewLimit.value = plan.newLimit || 'auto';
  if (els.planAutoGrade) els.planAutoGrade.checked = Boolean(plan.autoAdjustGrade);

  if (els.planBufferHint) {
    if (s.newIds.length === 0) {
      els.planBufferHint.textContent = 'Alle Fragen wurden schon gesehen – du bist komplett in der Festigungsphase!';
    } else if (daysLeft != null && daysLeft > 0) {
      const buf = s.realBufferDays;
      if (buf != null && buf >= plan.bufferDays) {
        els.planBufferHint.textContent = `Alle neuen Fragen bis ${s.finishDateDE} durch (${buf} ${buf === 1 ? 'Tag' : 'Tage'} Puffer vor Klausur).`;
      } else if (buf != null && buf >= 0) {
        els.planBufferHint.textContent = `Aktuell ${buf} ${buf === 1 ? 'Tag' : 'Tage'} Puffer (Ziel: ${plan.bufferDays} Tage). Mache Extra-Fragen oder erhöhe das Tageslimit.`;
      } else {
        els.planBufferHint.textContent = `Bei aktuellem Limit bleiben ${s.uncoveredNew} Fragen bis zur Klausur ungesehen.`;
      }
    } else {
      els.planBufferHint.textContent = `Gewählter Puffer: ${plan.bufferDays} Tage reine Wiederholung vor der Klausur.`;
    }
  }

  const defExam = DEFAULT_EXAM_DATES[getScopeKey()];
  if (els.planExamMeta) {
    if (defExam && plan.examDate === defExam.date) {
      els.planExamMeta.textContent = defExam.meta;
    } else if (plan.examDate) {
      const [y, m, d] = plan.examDate.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      els.planExamMeta.textContent = `Gewählter Termin: ${dt.toLocaleDateString('de-DE', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })}`;
    } else {
      els.planExamMeta.textContent = 'Wähle ein Klausurdatum für automatisches Tagespensum & Intervall-Stauchung.';
    }
  }

  if (els.planCountdownBadge) {
    if (daysLeft == null) {
      els.planCountdownBadge.textContent = 'Kein Termin';
      els.planCountdownBadge.className = 'badge';
    } else if (daysLeft > 1) {
      els.planCountdownBadge.textContent = `Noch ${daysLeft} Tage`;
      els.planCountdownBadge.className = 'badge badge-primary';
    } else if (daysLeft === 1) {
      els.planCountdownBadge.textContent = 'Morgen!';
      els.planCountdownBadge.className = 'badge badge-warn';
    } else if (daysLeft === 0) {
      els.planCountdownBadge.textContent = 'Heute ist Klausurtag!';
      els.planCountdownBadge.className = 'badge badge-success';
    } else {
      els.planCountdownBadge.textContent = `Vor ${Math.abs(daysLeft)} Tagen`;
      els.planCountdownBadge.className = 'badge';
    }
  }

  if (els.planPacingHint) {
    if (plan.newLimit === 'auto') {
      els.planPacingHint.textContent =
        daysLeft != null && daysLeft > 0
          ? `Auto-Pensum: ~${s.autoDailyNew} neue Fragen/Tag (${s.effectiveStudyDays} Lerntage + ${plan.bufferDays} ${plan.bufferDays === 1 ? 'Tag' : 'Tage'} Puffer).`
          : `Auto-Pensum: ~${s.autoDailyNew} neue Fragen/Tag.`;
    } else {
      els.planPacingHint.textContent = s.daysNeededForNew
        ? `Bei ${s.dailyNewTarget} neuen/Tag: alle ${s.newIds.length} offenen Fragen in ca. ${s.daysNeededForNew} Tagen durch (${s.finishDateDE}).`
        : 'Alle Fragen wurden bereits mindestens einmal gesehen!';
    }
  }

  if (els.planGradeGrid) {
    els.planGradeGrid.querySelectorAll('.grade-card').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.grade === plan.targetGrade);
    });
  }

  // Today's study card
  const totalTodayPlan = s.todayLog.reviewed + s.remainingTodayTotal;
  const todayPct = totalTodayPlan ? Math.min(100, Math.round((s.todayLog.reviewed / totalTodayPlan) * 100)) : 100;

  const hasRunningSrs = Boolean(srsSession && Array.isArray(srsSession.queue) && srsSession.queue.length > 0);
  if (els.planTodayRow) {
    els.planTodayRow.classList.toggle('is-current', hasRunningSrs);
  }
  if (els.planStatusBadge) {
    if (hasRunningSrs) {
      els.planStatusBadge.textContent = '● Aktiv';
      els.planStatusBadge.className = 'badge badge-primary';
    } else if (s.remainingTodayTotal === 0) {
      els.planStatusBadge.textContent = '✓ Fertig';
      els.planStatusBadge.className = 'badge badge-success';
    } else {
      els.planStatusBadge.textContent = '🧠 Tagesziel';
      els.planStatusBadge.className = 'badge badge-primary';
    }
  }
  if (els.planTodayTitle) {
    els.planTodayTitle.textContent =
      s.remainingTodayTotal > 0
        ? `Heute noch ${s.remainingTodayTotal} Fragen`
        : 'Tagespensum für heute geschafft!';
  }
  if (els.planReadinessVal) {
    els.planReadinessVal.textContent = `~${s.expectedExamPct} %`;
    els.planReadinessVal.className =
      'plan-readiness-val-inline ' + (s.expectedExamPct >= gradeCfg.minPct ? 'is-on-track' : 'is-behind');
  }
  if (els.planTodayFill) els.planTodayFill.style.width = `${todayPct}%`;
  if (els.planTodayProgressTxt) {
    els.planTodayProgressTxt.textContent = `Heute ${s.todayLog.reviewed} / ${totalTodayPlan} bearbeitet (${todayPct} %)`;
  }
  if (els.planTodayBreakdown) {
    els.planTodayBreakdown.textContent = `${s.dueIds.length} fällig · ${s.todayNewIds.length} neu`;
  }

  if (els.btnSrsStartAll) {
    if (hasRunningSrs) {
      els.btnSrsStartAll.textContent = `🧠 Runde fortsetzen (${srsSession.queue.length} offen)`;
      els.btnSrsStartAll.disabled = false;
    } else {
      els.btnSrsStartAll.textContent =
        s.remainingTodayTotal > 0
          ? `🧠 Heute lernen (${s.remainingTodayTotal})`
          : '✓ Tagesziel erledigt';
      els.btnSrsStartAll.disabled = s.remainingTodayTotal === 0;
    }
  }
  const hasBothDueAndNew = s.dueIds.length > 0 && s.todayNewIds.length > 0;
  if (els.btnSrsStartDue) {
    els.btnSrsStartDue.textContent = `Nur Fällige (${s.dueIds.length})`;
    els.btnSrsStartDue.hidden = !hasBothDueAndNew;
    els.btnSrsStartDue.disabled = s.dueIds.length === 0;
  }
  if (els.btnSrsStartNew) {
    els.btnSrsStartNew.textContent = `Nur Neue (${s.todayNewIds.length})`;
    els.btnSrsStartNew.hidden = !hasBothDueAndNew;
    els.btnSrsStartNew.disabled = s.todayNewIds.length === 0;
  }
  if (els.btnSrsExtra10) {
    const c10 = Math.min(10, s.newIds.length);
    els.btnSrsExtra10.textContent = `+${c10} Extra`;
    els.btnSrsExtra10.hidden = c10 === 0;
    els.btnSrsExtra10.disabled = c10 === 0;
  }
  if (els.btnSrsExtra25) {
    const c25 = Math.min(25, s.newIds.length);
    els.btnSrsExtra25.textContent = `+${c25} Extra`;
    els.btnSrsExtra25.hidden = s.newIds.length <= 10;
    els.btnSrsExtra25.disabled = c25 === 0;
  }
  if (els.btnSrsAhead) {
    const aheadCnt = s.aheadIds.length;
    els.btnSrsAhead.textContent = `Vorauslernen (${aheadCnt})`;
    els.btnSrsAhead.hidden = aheadCnt === 0;
    els.btnSrsAhead.disabled = aheadCnt === 0;
    els.btnSrsAhead.title = 'Wiederholungen der nächsten 3 Tage schon heute vorziehen, um Puffer aufzubauen';
  }
  if (els.planSecondaryActions) {
    const anyVisible = [
      els.btnSrsStartDue,
      els.btnSrsStartNew,
      els.btnSrsExtra10,
      els.btnSrsExtra25,
      els.btnSrsAhead,
    ].some((b) => b && !b.hidden);
    els.planSecondaryActions.hidden = !anyVisible;
  }

  // Realism & Grade-Adjustment Advisor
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
          saveSrsPlanPatch({ targetGrade: s.recommendedGrade });
          renderLearnView();
          showToast(`Wunschnote angepasst auf ${recCfg.label}.`);
        });
        els.planAdvisorActions.appendChild(btnGrade);
      }
      if (hasShortfall && plan.newLimit !== 'auto') {
        const btnAuto = document.createElement('button');
        btnAuto.type = 'button';
        btnAuto.className = 'btn btn-sm';
        btnAuto.textContent = `Auto-Pensum (${s.autoDailyNew}/Tag)`;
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
          saveSrsPlanPatch({ bufferDays: safeBuf });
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

function renderPlanAnalytics(summaryArg = null) {
  const s = summaryArg || computeSrsScopeSummary();
  const { gradeCfg, daysLeft } = s;

  // KPI Breakdown
  if (els.planKpiRow) {
    const kpis = [
      { val: String(s.newIds.length), lbl: 'Neu (ungesehen)', cls: '' },
      { val: String(s.dueIds.length), lbl: 'Heute fällig', cls: s.dueIds.length > 0 ? 'err' : 'ok' },
      { val: String(s.learningCount), lbl: 'In Wiederholung', cls: '' },
      { val: `${s.examReadyCount} / ${s.totalPool}`, lbl: 'Klausur-reif', cls: 'ok' },
      { val: s.studiedCount ? `${s.studiedExamPct} %` : '–', lbl: 'Recall (Gelernte)', cls: s.studiedExamPct >= gradeCfg.minPct ? 'ok' : '' },
      { val: String(s.todayLog.reviewed), lbl: 'Heute gelernt', cls: '' },
    ];
    els.planKpiRow.innerHTML = '';
    for (const k of kpis) {
      const card = document.createElement('div');
      card.className = 'kpi-card';
      const v = document.createElement('div');
      v.className = 'kpi-val ' + k.cls;
      v.textContent = k.val;
      const l = document.createElement('div');
      l.className = 'kpi-lbl';
      l.textContent = k.lbl;
      card.append(v, l);
      els.planKpiRow.appendChild(card);
    }
  }

  // 7-day forecast bar chart
  if (els.planForecastChart) {
    const maxVal = Math.max(1, ...s.forecast);
    const dayNames = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    els.planForecastChart.innerHTML = '';
    for (let i = 0; i < 7; i++) {
      const dt = new Date();
      dt.setDate(dt.getDate() + i);
      const isExamDay = daysLeft === i;
      const cnt = s.forecast[i];
      const hPct = cnt > 0 ? Math.max(8, Math.round((cnt / maxVal) * 100)) : 0;

      const col = document.createElement('div');
      col.className = 'forecast-col';
      const cEl = document.createElement('span');
      cEl.className = 'forecast-count';
      cEl.textContent = String(cnt);
      const wrap = document.createElement('div');
      wrap.className = 'forecast-bar-wrap';
      const bar = document.createElement('div');
      bar.className = 'forecast-bar' + (i === 0 ? ' is-today' : '') + (isExamDay ? ' is-exam' : '');
      bar.style.height = `${hPct}%`;
      wrap.appendChild(bar);
      const dEl = document.createElement('span');
      dEl.className = 'forecast-day' + (isExamDay ? ' is-exam' : '');
      const dd = String(dt.getDate()).padStart(2, '0');
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      dEl.textContent = isExamDay ? '🎓 Klausur' : i === 0 ? 'Heute' : i === 1 ? 'Morgen' : `${dayNames[dt.getDay()]} ${dd}.${mm}.`;
      col.append(cEl, wrap, dEl);
      els.planForecastChart.appendChild(col);
    }
  }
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
    scopeKey: srsSession.scopeKey || getScopeKey(),
    mode: srsSession.mode || 'all',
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
  const validQueue = saved.queue.map((id) => Number(id)).filter((id) => QUESTION_BY_ID.has(id));
  if (validQueue.length === 0) {
    state.activeSrs = null;
    saveState();
    return false;
  }
  const rawInitial = Array.isArray(saved.initialQueue) && saved.initialQueue.length > 0
    ? saved.initialQueue.map((id) => Number(id)).filter((id) => QUESTION_BY_ID.has(id))
    : [...validQueue];
  // Ensure every item still in queue is represented in initialQueue
  for (const id of validQueue) {
    if (!rawInitial.includes(id)) rawInitial.push(id);
  }

  srsSession = {
    scopeKey: typeof saved.scopeKey === 'string' ? saved.scopeKey : getScopeKey(),
    mode: typeof saved.mode === 'string' ? saved.mode : 'all',
    title: typeof saved.title === 'string' && saved.title ? saved.title : 'Tagespensum',
    initialQueue: rawInitial,
    queue: validQueue,
    doneCount: Number(saved.doneCount) || 0,
    totalInitial: Number(saved.totalInitial) || rawInitial.length,
    currentAnswered: Boolean(saved.currentAnswered),
    currentOrigIdx: typeof saved.currentOrigIdx === 'number' ? saved.currentOrigIdx : null,
    lastOutcome: saved.lastOutcome && typeof saved.lastOutcome === 'object' ? saved.lastOutcome : null,
    results: saved.results && typeof saved.results === 'object' ? { ...saved.results } : {},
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

function startSrsSession(mode = 'all') {
  if (examSession) {
    exitExam();
    if (examSession) return;
  }
  // If user clicks main "Runde fortsetzen" button while a round is already active, resume it
  if (mode === 'all' && srsSession && Array.isArray(srsSession.queue) && srsSession.queue.length > 0) {
    currentIdx = 0;
    renderActiveChips();
    switchView('quiz');
    return;
  }

  const s = computeSrsScopeSummary();
  let queue = [];
  let title = 'Tagespensum';
  if (mode === 'all') {
    queue = [...s.dueIds, ...s.todayNewIds];
    title = `Tagespensum (${s.gradeCfg.label.split(' ')[0]} ${s.gradeCfg.label.split(' ')[1]})`;
  } else if (mode === 'due') {
    queue = [...s.dueIds];
    title = 'Fällige Wiederholungen';
  } else if (mode === 'new') {
    queue = [...s.todayNewIds];
    title = 'Neue Fragen heute';
  } else if (mode === 'extra10') {
    queue = s.newIds.slice(0, 10);
    title = 'Extra-Runde (+10 neue Fragen)';
  } else if (mode === 'extra25') {
    queue = s.newIds.slice(0, 25);
    title = 'Puffer-Runde (+25 neue Fragen)';
  } else if (mode === 'ahead') {
    queue = s.aheadIds.slice(0, 25);
    title = 'Vorauslernen (nächste 3 Tage)';
  }

  if (queue.length === 0) {
    showToast('Keine Fragen in dieser Lernplan-Warteschlange.');
    return;
  }

  // Pause any regular study session so SRS runs cleanly
  if (state.activeSessionId) {
    const prevSess = getActiveSession();
    if (prevSess) prevSess.currentIdx = currentIdx;
    state.activeSessionId = null;
    saveState();
  }
  clearFreshRound();

  srsSession = {
    scopeKey: getScopeKey(),
    mode,
    title,
    initialQueue: [...queue],
    queue,
    doneCount: 0,
    totalInitial: queue.length,
    currentAnswered: false,
    currentOrigIdx: null,
    lastOutcome: null,
    results: {},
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
  clearActiveSrsState();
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
  const rem = srsSession.queue.length;
  const endToday = getEndOfDayMs(0);
  let dueRem = 0;
  let newRem = 0;
  for (const qid of srsSession.queue) {
    const c = state.srs[qid];
    if (!c) newRem++;
    else if (c.due <= endToday) dueRem++;
  }
  els.srsBanner.hidden = false;
  els.srsBannerTitle.textContent = srsSession.title;
  els.srsBannerStats.textContent = `Noch ${rem} offen (${dueRem} fällig · ${newRem} neu) · ${srsSession.doneCount} erledigt`;
}

function renderSrsRatingBar(q) {
  if (els.jumpGroup) {
    els.jumpGroup.hidden = Boolean(srsSession && !examSession);
  }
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

  const isLast = isCorrect && srsSession.queue.length <= 1;
  els.btnNext.textContent = isLast ? 'Runde abschließen ✓' : 'Weiter →';
}

function commitCurrentSrsAnswer() {
  if (!srsSession || !srsSession.currentAnswered) return;
  clearTimeout(autoNextTimer);
  const qid = srsSession.queue.shift();
  const isCorrect = Boolean(srsSession.lastOutcome && srsSession.lastOutcome.isCorrect);

  if (!isCorrect && qid != null) {
    const insertPos = Math.min(srsSession.queue.length, 3);
    srsSession.queue.splice(insertPos, 0, qid);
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

  updatePlanDueBadge();

  if (srsSession.queue.length === 0) {
    const done = srsSession.doneCount;
    clearActiveSrsState();
    switchView('learn');
    showToast(`🎉 Anki-Runde abgeschlossen! ${done} Fragen gelernt.`);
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

function openSession(sessionId) {
  if (examSession) {
    exitExam();
    if (examSession) return;
  }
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
    showToast('Sitzung pausiert – unter „Lernen“ jederzeit fortsetzbar.');
  } else {
    applyFilters();
  }
}

function renameSession(sessionId) {
  const sess = (state.sessions || []).find((s) => s.id === sessionId);
  if (!sess) return;
  const next = prompt('Name der Kreuz-Sitzung:', sess.title);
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

function deleteSession(sessionId) {
  const sess = (state.sessions || []).find((s) => s.id === sessionId);
  if (!sess) return;
  if (!confirm(`Sitzung „${sess.title}“ aus dem Verlauf entfernen?\n(Dein allgemeiner Lernfortschritt bleibt erhalten.)`)) {
    return;
  }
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

function restartSession(sessionId) {
  const sess = (state.sessions || []).find((s) => s.id === sessionId);
  if (!sess) return;
  if (examSession) {
    exitExam();
    if (examSession) return;
  }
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

function retryWrongFromSession(sessionId) {
  const sess = (state.sessions || []).find((s) => s.id === sessionId);
  if (!sess) return;
  const stats = computeSessionStats(sess);
  if (stats.wrongIds.length === 0) {
    showToast('Keine Fehler in dieser Sitzung.');
    return;
  }
  if (examSession) {
    exitExam();
    if (examSession) return;
  }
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
  els.sessionBannerBadge.textContent = st.isDone ? '✓ Abgeschlossen' : '✏️ Übung';
  els.sessionBannerBadge.className = st.isDone ? 'badge badge-success' : 'badge badge-study';
  els.sessionBannerTitle.textContent = sess.title;
  const accPart = st.answered ? ` · ${st.ok} ✓ · ${st.err} ✗ (${st.pct} %)` : '';
  els.sessionBannerStats.textContent = `${st.answered} / ${st.total} beantwortet${accPart}`;

  if (st.err > 0) {
    els.btnSessionRetryWrong.hidden = false;
    els.btnSessionRetryWrong.textContent = `Fehler wiederholen (${st.err})`;
  } else {
    els.btnSessionRetryWrong.hidden = true;
  }
  els.btnSessionExit.textContent = st.isDone ? 'Zur Lernzentrale' : 'Pausieren';
}

function renderSessionsList() {
  if (!els.sessionList || !els.sessionsCountBadge) return;
  const allSessions = state.sessions || [];
  const allExamHistory = state.examHistory || [];
  const items = [];
  let activeCnt = 0;
  let doneCnt = 0;

  // 1. Currently running (or un-exited finished) examSimulation
  if (examSession && Array.isArray(examSession.questions) && examSession.questions.length > 0) {
    const isDone = Boolean(examSession.finished);
    if (isDone) doneCnt++;
    else activeCnt++;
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
      activeCnt++;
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
    if (stats.isDone) doneCnt++;
    else activeCnt++;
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
    doneCnt++;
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

  if (items.length === 0) {
    els.sessionsCountBadge.textContent = '0';
  } else if (activeCnt && doneCnt) {
    els.sessionsCountBadge.textContent = `${activeCnt} laufend · ${doneCnt} fertig`;
  } else if (activeCnt) {
    els.sessionsCountBadge.textContent = `${activeCnt} laufend`;
  } else {
    els.sessionsCountBadge.textContent = `${doneCnt} fertig`;
  }

  if (els.btnClearSessions) {
    els.btnClearSessions.hidden = allSessions.length === 0 && allExamHistory.length === 0;
  }

  if (els.sessionFilterTabs) {
    els.sessionFilterTabs.querySelectorAll('button[data-sfilter]').forEach((btn) => {
      btn.classList.toggle('btn-active', btn.dataset.sfilter === sessionListFilter);
    });
  }

  const visible = items.filter((item) => {
    if (sessionListFilter === 'active') return !item.isDone;
    if (sessionListFilter === 'done') return item.isDone;
    if (sessionListFilter === 'study') return item.type === 'study';
    if (sessionListFilter === 'exam') return item.type === 'exam';
    return true;
  });

  els.sessionList.innerHTML = '';
  if (visible.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'session-empty';
    if (items.length === 0) {
      empty.textContent =
        'Noch keine Übungs-Sitzungen oder Probeklausuren gespeichert. Klicke oben auf „+ Neue Sitzung“ oder starte im Tab „Statistik“ ein Kapitel.';
    } else if (sessionListFilter === 'active') {
      empty.textContent = 'Keine laufenden Sitzungen oder Klausuren vorhanden.';
    } else if (sessionListFilter === 'done') {
      empty.textContent = 'Noch keine abgeschlossenen Sitzungen oder Klausuren vorhanden.';
    } else if (sessionListFilter === 'study') {
      empty.textContent = 'Noch keine freien Übungs-Sitzungen gespeichert.';
    } else {
      empty.textContent = 'Noch keine Probeklausuren gestartet. Klicke oben auf „+ Neue Sitzung“ und wähle „Klausursimulation“.';
    }
    els.sessionList.appendChild(empty);
    return;
  }

  for (const item of visible) {
    if (item.kind === 'activeExam') {
      const total = examSession.questions.length;
      const answered = Object.keys(examSession.answers).length;
      const row = document.createElement('div');
      row.className = 'session-row is-current';

      const top = document.createElement('div');
      top.className = 'session-row-top';
      const titleWrap = document.createElement('div');
      titleWrap.className = 'session-title-wrap';

      const typeBadge = document.createElement('span');
      typeBadge.className = 'badge badge-warn';
      typeBadge.textContent = '🎓 Klausur';

      const statusBadge = document.createElement('span');
      statusBadge.className = examSession.finished ? 'badge badge-success' : 'badge badge-primary';
      statusBadge.textContent = examSession.finished ? '✓ Ausgewertet' : '● Aktiv';

      const titleEl = document.createElement('span');
      titleEl.className = 'session-title';
      titleEl.textContent = `Laufende Klausursimulation (${total} Fragen)`;

      titleWrap.append(typeBadge, statusBadge, titleEl);

      const dateEl = document.createElement('span');
      dateEl.className = 'session-date';
      dateEl.textContent = `⏱ ${formatTime(examSession.elapsedSec)}`;
      top.append(titleWrap, dateEl);

      const meta = document.createElement('div');
      meta.className = 'session-meta';
      if (examSession.finished) {
        const st = computeExamStats(examSession);
        meta.textContent = `${st.passed ? 'Bestanden' : 'Nicht bestanden'} · ${st.correct}/${st.total} richtig (${st.pct} %)`;
      } else {
        meta.textContent = `${answered}/${total} beantwortet · ${total - answered} noch offen`;
      }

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
      actions.className = 'session-actions';
      const btnResume = document.createElement('button');
      btnResume.type = 'button';
      btnResume.className = 'btn btn-sm btn-primary';
      btnResume.textContent = examSession.finished ? 'Auswertung ansehen' : 'Fortsetzen';
      btnResume.addEventListener('click', () => switchView('quiz'));

      const btnStop = document.createElement('button');
      btnStop.type = 'button';
      btnStop.className = 'btn btn-sm';
      btnStop.textContent = 'Beenden';
      btnStop.addEventListener('click', () => {
        exitExam({ goToLearn: false });
        renderSessionsList();
      });

      actions.append(btnResume, btnStop);
      row.append(top, meta, bar, actions);
      els.sessionList.appendChild(row);
      continue;
    }

    if (item.kind === 'examHistory') {
      const h = item.entry;
      const total = Math.max(1, Number(h.total) || 1);
      const ok = Number(h.correct) || 0;
      const err = Math.max(0, total - ok);

      const row = document.createElement('div');
      row.className = 'session-row';

      const top = document.createElement('div');
      top.className = 'session-row-top';
      const titleWrap = document.createElement('div');
      titleWrap.className = 'session-title-wrap';

      const typeBadge = document.createElement('span');
      typeBadge.className = 'badge badge-warn';
      typeBadge.textContent = '🎓 Klausur';

      const verdictBadge = document.createElement('span');
      verdictBadge.className = h.passed ? 'badge badge-success' : 'badge badge-danger';
      verdictBadge.textContent = h.passed ? '✓ Bestanden' : '✗ Nicht bestanden';

      const titleEl = document.createElement('span');
      titleEl.className = 'session-title';
      titleEl.textContent = `Probeklausur (${total} Fragen)`;

      titleWrap.append(typeBadge, verdictBadge, titleEl);
      if (h.scopeLabel) {
        const scopeBadge = document.createElement('span');
        scopeBadge.className = 'badge';
        scopeBadge.textContent = h.scopeLabel;
        titleWrap.appendChild(scopeBadge);
      }

      const dateEl = document.createElement('span');
      dateEl.className = 'session-date';
      dateEl.textContent = formatSessionDate(h.date);
      top.append(titleWrap, dateEl);

      const meta = document.createElement('div');
      meta.className = 'session-meta';
      meta.textContent = `${ok}/${total} richtig (${h.pct} %) · ${err} falsch/offen · ⏱ ${formatTime(h.elapsedSec || 0)}`;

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
      actions.className = 'session-actions';
      const btnNewExam = document.createElement('button');
      btnNewExam.type = 'button';
      btnNewExam.className = 'btn btn-sm';
      btnNewExam.textContent = '🎓 Neue Klausur';
      btnNewExam.addEventListener('click', () => openExamSetupModal('exam'));

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'btn btn-sm';
      btnDel.title = 'Klausur-Eintrag entfernen';
      btnDel.textContent = '🗑';
      btnDel.addEventListener('click', () => {
        state.examHistory.splice(item.historyIdx, 1);
        saveState();
        renderSessionsList();
        showToast('Klausur-Eintrag entfernt.');
      });

      actions.append(btnNewExam, btnDel);
      row.append(top, meta, bar, actions);
      els.sessionList.appendChild(row);
      continue;
    }

    // Study session row (saved or pending freshRound)
    const { sess, stats, pending } = item;
    const row = document.createElement('div');
    const isCurrent = pending || Boolean(item.isCurrent);
    row.className = 'session-row' + (isCurrent ? ' is-current' : '');

    const top = document.createElement('div');
    top.className = 'session-row-top';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'session-title-wrap';

    const typeBadge = document.createElement('span');
    typeBadge.className = 'badge badge-study';
    typeBadge.textContent = '✏️ Übung';

    const statusBadge = document.createElement('span');
    statusBadge.className = stats.isDone ? 'badge badge-success' : 'badge badge-primary';
    statusBadge.textContent = stats.isDone ? '✓ Fertig' : isCurrent ? '● Aktiv' : 'Laufend';

    const titleEl = document.createElement('span');
    titleEl.className = 'session-title';
    titleEl.textContent = sess.title;

    titleWrap.append(typeBadge, statusBadge, titleEl);
    if (sess.scopeLabel) {
      const scopeBadge = document.createElement('span');
      scopeBadge.className = 'badge';
      scopeBadge.textContent = sess.scopeLabel;
      titleWrap.appendChild(scopeBadge);
    }

    const dateEl = document.createElement('span');
    dateEl.className = 'session-date';
    dateEl.textContent = pending ? 'Aktuelle Auswahl' : formatSessionDate(sess.updatedAt || sess.createdAt);

    top.append(titleWrap, dateEl);

    const meta = document.createElement('div');
    meta.className = 'session-meta';
    const accTxt = stats.answered ? `${stats.pct} % Quote` : 'noch nicht begonnen';
    meta.textContent = `${stats.answered}/${stats.total} gekreuzt · ${stats.ok} richtig · ${stats.err} falsch · ${accTxt}`;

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
    actions.className = 'session-actions';

    const btnOpen = document.createElement('button');
    btnOpen.type = 'button';
    btnOpen.className = 'btn btn-sm ' + (!stats.isDone ? 'btn-primary' : '');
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
      if (stats.err > 0) {
        const btnErr = document.createElement('button');
        btnErr.type = 'button';
        btnErr.className = 'btn btn-sm ' + (stats.isDone ? 'btn-primary' : '');
        btnErr.textContent = `Fehler wiederholen (${stats.err})`;
        btnErr.addEventListener('click', () => retryWrongFromSession(sess.id));
        actions.appendChild(btnErr);
      }

      const btnRestart = document.createElement('button');
      btnRestart.type = 'button';
      btnRestart.className = 'btn btn-sm';
      btnRestart.textContent = stats.isDone ? '↺ Nochmal' : '↺ Neu starten';
      btnRestart.addEventListener('click', () => restartSession(sess.id));

      const btnRename = document.createElement('button');
      btnRename.type = 'button';
      btnRename.className = 'btn btn-sm';
      btnRename.title = 'Sitzung umbenennen';
      btnRename.textContent = '✎';
      btnRename.addEventListener('click', () => renameSession(sess.id));

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.className = 'btn btn-sm';
      btnDel.title = 'Sitzung aus Verlauf löschen';
      btnDel.textContent = '🗑';
      btnDel.addEventListener('click', () => deleteSession(sess.id));

      actions.append(btnRestart, btnRename, btnDel);
    }

    row.append(top, meta, bar, actions);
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
  if (els.btnClearHighlights) {
    els.btnClearHighlights.hidden = ranges.length === 0;
  }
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
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  els.btnTheme.textContent = state.theme === 'light' ? '🌙' : '☀️';
  els.btnTheme.title = state.theme === 'light' ? 'Dark Mode aktivieren' : 'Light Mode aktivieren';
}

// Mobile filter drawer
function setDrawerOpen(open) {
  els.sidebarPanel.classList.toggle('open', open);
  els.sidebarBackdrop.classList.toggle('open', open);
  els.btnMobileFilters.setAttribute('aria-expanded', String(open));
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
  els.viewQuiz.hidden = nextView !== 'quiz';
  els.viewStats.hidden = nextView !== 'stats';

  highlightNavTab(nextView);
  els.btnMobileFilters.hidden = nextView !== 'quiz';

  if (nextView === 'learn') renderLearnView();
  if (nextView === 'stats') renderStatsView();
  if (nextView === 'quiz') renderQuestion();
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
  if (examSession) {
    const total = examSession.questions.length;
    const answered = Object.keys(examSession.answers).length;
    const pct = total ? Math.round((answered / total) * 100) : 0;
    if (els.progScopeTitle) els.progScopeTitle.textContent = 'Fortschritt · Klausur';
    els.progText.textContent = `${answered} / ${total} beantwortet`;
    els.progPct.textContent = `${pct}%`;
    els.progFill.style.width = `${pct}%`;
    els.progBar.setAttribute('aria-valuenow', String(pct));
    if (examSession.finished) {
      const st = computeExamStats(examSession);
      els.statCorrect.textContent = String(st.correct);
      els.statWrong.textContent = String(st.wrong);
      els.statAcc.textContent = `${st.pct}%`;
    } else {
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
    const pct = total ? Math.round((correct / total) * 100) : 0;
    if (els.progScopeTitle) els.progScopeTitle.textContent = 'Fortschritt · Anki-Runde';
    els.progText.textContent = `${correct} / ${total} erledigt`;
    els.progPct.textContent = `${pct}%`;
    els.progFill.style.width = `${pct}%`;
    els.progBar.setAttribute('aria-valuenow', String(pct));
    els.statCorrect.textContent = String(correct);
    els.statWrong.textContent = String(wrong);
    els.statAcc.textContent = answered ? `${Math.round((correct / answered) * 100)}%` : '–';
    return;
  }

  const activeSess = getActiveSession();
  if (activeSess) {
    const st = computeSessionStats(activeSess);
    const pct = st.total ? Math.round((st.answered / st.total) * 100) : 0;
    if (els.progScopeTitle) els.progScopeTitle.textContent = 'Fortschritt · Sitzung';
    els.progText.textContent = `${st.answered} / ${st.total} beantwortet`;
    els.progPct.textContent = `${pct}%`;
    els.progFill.style.width = `${pct}%`;
    els.progBar.setAttribute('aria-valuenow', String(pct));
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
  els.progFill.style.width = `${pct}%`;
  els.progBar.setAttribute('aria-valuenow', String(pct));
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

// Context-sensitive sidebar: hide Filter & Wirkstoff drawers during focused Anki/Klausur runs
let wasInFocusMode = false;
function updateSidebarContext() {
  const isFocusMode = Boolean(examSession || srsSession);
  if (els.secFilters) els.secFilters.hidden = isFocusMode;
  if (els.secDrugs) els.secDrugs.hidden = isFocusMode;
  if (isFocusMode && !wasInFocusMode) {
    setDetailsOpen(els.secHeatmap, true);
  } else if (!isFocusMode && wasInFocusMode) {
    setDetailsOpen(els.secHeatmap, Boolean(state.heatmapOpen));
  }
  wasInFocusMode = isFocusMode;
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
    els.qCounter.textContent = `Frage ${srsPos >= 0 ? srsPos + 1 : 1} / ${srsAll.length}`;
  } else {
    els.qCounter.textContent = `Frage ${currentIdx + 1} / ${list.length}`;
  }
  els.qOrigId.textContent = `Orig. #${q.id}`;
  els.qDellas.innerHTML = formatPharmaHtml(q.dellas || q.chapter, { glossary: false });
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

  // Mark & clear answer buttons
  const isMarked = !!state.marked[q.id];
  els.btnMark.textContent = isMarked ? '★ Markiert' : '☆ Markieren';
  els.btnMark.classList.toggle('btn-active', isMarked);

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
  const isCalcQuestion = qDiagrams.includes('pk-formeln');
  const questionContextKey = `${examSession ? 'exam:' + examSession.seed : srsSession ? 'srs:' + srsSession.doneCount : activeSess ? 'sess:' + activeSess.id : freshRound ? 'fresh:' + freshRound.id : 'learn'}:${q.id}`;
  const showFormulaHint =
    state.showDiagrams !== false &&
    !examSession &&
    !showEval &&
    isCalcQuestion;

  if (showFormulaHint) {
    const fDiag = getDiagram('pk-formeln');
    if (fDiag) {
      els.formulaHintBox.hidden = false;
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
    els.calcNotesHint.textContent = examSession
      ? 'Nur für diese Klausur-Simulation (Schmierzettel).'
      : 'Wird automatisch für diese Frage gespeichert.';
  } else {
    els.calcNotesBox.hidden = true;
    setDetailsOpen(els.calcNotesBox, false);
    lastCalcNotesKey = null;
  }

  const struckSet = new Set(getStruckFor(q.id));
  const order = getOptionOrder(q);

  els.optList.innerHTML = '';
  order.forEach((origIdx, displayIdx) => {
    const optText = q.options[origIdx];
    const row = document.createElement('div');
    row.className = 'option-row';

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

  // Explanation box
  if (showEval) {
    const correctDisplayPos = order.indexOf(q.correct);
    const correctDisplayLetter = LETTERS[correctDisplayPos] || q.solutionLetter;
    const isOk = userAns === q.correct;
    const isUnanswered = userAns === undefined;

    els.expBox.className = 'explanation show ' + (isOk ? 'correct' : 'wrong');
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
      els.expUncertain.innerHTML = `⚠️ Hinweis: ${formatPharmaHtml(q.uncertainNote || 'Lösung laut Altklausur-Katalog unsicher / Frage unklar – bitte im Dellas gegenprüfen.')}`;
    } else {
      els.expUncertain.hidden = true;
    }

    if (state.showDrugTags && q.drugs && q.drugs.length > 0 && !examSession) {
      els.expDrugs.hidden = false;
      els.expDrugs.innerHTML = '<span>Wirkstoffe:</span>';
      for (const d of q.drugs) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'pill' + (activeDrugFilter === d ? ' active' : '');
        pill.textContent = d;
        const drugInfo = getDrugInfo(d);
        if (drugInfo) {
          pill.setAttribute('data-glossary-tip', '1');
          pill.setAttribute('data-kind', 'drug');
          pill.setAttribute('data-full', drugInfo);
        } else {
          pill.title = `Alle Fragen zu ${d} anzeigen`;
        }
        pill.addEventListener('click', () => toggleDrugFilter(d));
        els.expDrugs.appendChild(pill);
      }
    } else {
      els.expDrugs.hidden = true;
    }

    // Contextual SVG diagrams & formula cards below explanation
    if (state.showDiagrams !== false && qDiagrams.length > 0) {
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
        sum.innerHTML = `<span class="diag-head-title">📊 ${formatPharmaHtml(d.title)}</span>`;

        const body = document.createElement('div');
        body.className = 'diag-body';
        body.innerHTML = d.svg;

        const cap = document.createElement('div');
        cap.className = 'diag-caption';
        cap.innerHTML = formatPharmaHtml(d.caption);
        body.appendChild(cap);

        card.append(sum, body);
        els.expDiagrams.appendChild(card);
      }
    } else {
      els.expDiagrams.hidden = true;
      els.expDiagrams.innerHTML = '';
    }
  } else {
    els.expBox.className = 'explanation';
    els.expDiagrams.hidden = true;
    els.expDiagrams.innerHTML = '';
  }

  renderSrsRatingBar(q);

  els.btnPrev.disabled = Boolean(srsSession) || currentIdx === 0;
  els.btnNext.disabled = srsSession ? !srsSession.currentAnswered : currentIdx === list.length - 1;
  els.jumpInput.max = String(list.length);
  els.jumpInput.value = '';
}

function selectOption(q, origIdx) {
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
    const nextCard = computeSrsNext(prevCard, isCorrect, getSrsPlan());
    state.srs[q.id] = nextCard;
    state.answers[q.id] = origIdx;
    recordSrsDailyLog(!prevCard, isCorrect);
    srsSession.currentAnswered = true;
    srsSession.currentOrigIdx = origIdx;
    srsSession.lastOutcome = { isCorrect, nextCard };
    if (!srsSession.results || typeof srsSession.results !== 'object') srsSession.results = {};
    srsSession.results[q.id] = isCorrect ? 'ok' : 'err';
    saveActiveSrsState();
    renderQuestion();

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
    els.btnStartExam.textContent = isExam ? '🎓 Klausur starten →' : '✏️ Übung starten →';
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
  els.examPoolInfo.textContent = `Verfügbar: ${eligible.length} Fragen · ${label}: ${actual} Fragen`;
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

function startStudyFromModal() {
  const eligible = getExamEligibleQuestions();
  if (eligible.length === 0) {
    showToast('Keine passenden Fragen für diese Auswahl.');
    return;
  }
  if (examSession) {
    exitExam({ goToLearn: false });
    if (examSession) return;
  }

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
  const total = examSession.questions.length;
  const answered = Object.keys(examSession.answers).length;
  els.examProgressText.textContent = `${answered} / ${total} beantwortet`;
  els.btnFinishExam.hidden = examSession.finished;
  updateExamTimerDisplay();
}

function finishExam(autoTimeout = false) {
  if (!examSession || examSession.finished) return;
  const total = examSession.questions.length;
  const unanswered = total - Object.keys(examSession.answers).length;
  if (!autoTimeout && unanswered > 0) {
    if (!confirm(`Es sind noch ${unanswered} Fragen unbeantwortet. Klausur jetzt auswerten?`)) {
      return;
    }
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
  btnWrongOnly.textContent = `Nur Fehler (${wrong})`;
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
  btnAllReview.textContent = `Alle (${total})`;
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

function exitExam({ goToLearn = false } = {}) {
  if (examSession && !examSession.finished) {
    if (!confirm('Laufende Klausur wirklich abbrechen?')) return;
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
}

// Statistics View
function renderStatsView() {
  renderExamScopeLists();
  updateScopeLabels();
  const pool = getScopedQuestions();

  let answered = 0;
  let correct = 0;
  let wrong = 0;
  let marked = 0;
  let uncertain = 0;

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
  }

  const acc = answered ? `${Math.round((correct / answered) * 100)}%` : '–';
  const kpis = [
    { val: `${answered} / ${pool.length}`, lbl: 'Beantwortet', cls: '' },
    { val: acc, lbl: 'Trefferquote', cls: answered && correct / answered >= 0.6 ? 'ok' : '' },
    { val: String(correct), lbl: 'Richtig', cls: 'ok' },
    { val: String(wrong), lbl: 'Falsch', cls: 'err' },
    { val: String(marked), lbl: 'Markiert (★)', cls: '' },
    { val: String(uncertain), lbl: 'Unsichere Fragen (*)', cls: '' },
  ];

  els.statsKpiRow.innerHTML = '';
  for (const k of kpis) {
    const card = document.createElement('div');
    card.className = 'kpi-card';
    const v = document.createElement('div');
    v.className = 'kpi-val ' + k.cls;
    v.textContent = k.val;
    const l = document.createElement('div');
    l.className = 'kpi-lbl';
    l.textContent = k.lbl;
    card.append(v, l);
    els.statsKpiRow.appendChild(card);
  }

  renderPlanAnalytics();

  els.chapterStatsList.innerHTML = '';
  [...chStats.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'de', { numeric: true }))
    .forEach(([ch, s]) => {
      const row = document.createElement('div');
      row.className = 'chapter-row';

      const top = document.createElement('div');
      top.className = 'chapter-row-top';
      const name = document.createElement('div');
      name.className = 'chapter-name';
      name.textContent = ch;

      const meta = document.createElement('div');
      meta.className = 'chapter-meta';
      const chAcc = s.answered ? `${Math.round((s.ok / s.answered) * 100)}% Quote` : 'noch offen';
      meta.textContent = `${s.answered}/${s.total} gekreuzt · ${s.ok} richtig · ${s.err} falsch · ${chAcc}`;
      top.append(name, meta);

      const bar = document.createElement('div');
      bar.className = 'dual-bar';
      const okBar = document.createElement('div');
      okBar.className = 'dual-bar-ok';
      okBar.style.width = `${(s.ok / s.total) * 100}%`;
      const errBar = document.createElement('div');
      errBar.className = 'dual-bar-err';
      errBar.style.width = `${(s.err / s.total) * 100}%`;
      bar.append(okBar, errBar);

      const actions = document.createElement('div');
      actions.className = 'chapter-actions';

      const btnOpen = document.createElement('button');
      btnOpen.type = 'button';
      btnOpen.className = 'btn btn-sm btn-primary';
      btnOpen.textContent = 'Offene kreuzen';
      btnOpen.addEventListener('click', () => jumpToFilter(ch, 'UNANSWERED'));

      const btnAll = document.createElement('button');
      btnAll.type = 'button';
      btnAll.className = 'btn btn-sm';
      btnAll.textContent = 'Alle kreuzen';
      btnAll.addEventListener('click', () => jumpToFilter(ch, 'ALL'));

      const btnErr = document.createElement('button');
      btnErr.type = 'button';
      btnErr.className = 'btn btn-sm';
      btnErr.textContent = `Fehler (${s.err})`;
      btnErr.disabled = s.err === 0;
      btnErr.addEventListener('click', () => jumpToFilter(ch, 'WRONG'));

      actions.append(btnOpen, btnAll, btnErr);
      row.append(top, bar, actions);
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

function jumpToFilter(chapterVal, statusVal) {
  if (examSession) {
    exitExam();
    if (examSession) return;
  }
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
    const doneNow =
      (srsSession.doneCount || 0) +
      (srsSession.currentAnswered && srsSession.lastOutcome && srsSession.lastOutcome.isCorrect ? 1 : 0);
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
          updatePlanDueBadge();
          if (srsSession.queue.length === 0) {
            const done = srsSession.doneCount;
            clearActiveSrsState();
            switchView('learn');
            showToast(`🎉 Anki-Runde abgeschlossen! ${done} Fragen gelernt.`);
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
  if (scrollToCurrent && currentCell) {
    currentCell.scrollIntoView({ block: 'nearest' });
  }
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
  const origText = triggerBtn ? triggerBtn.textContent : '';
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.textContent = '⏳ Erstelle .apkg…';
  }
  try {
    const mod = await import('/anki-export.js?v=64');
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
      triggerBtn.textContent = origText;
    }
  }
}

// Backup Export / Import
function exportStateBackup() {
  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    source: 'pharma.gartensklave.de',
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
        sidebarOrder: normalizeSidebarOrder(incoming.sidebarOrder),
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
        srsSeeded: Boolean(incoming.srsSeeded),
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
      alert('Backup konnte nicht gelesen werden: ' + err.message);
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
  els.setShowDrugTags.checked = state.showDrugTags !== false;
  els.setShowDiagrams.checked = state.showDiagrams !== false;
  els.drugSort.value = state.drugSort || 'freq_desc';
  setDetailsOpen(els.secFilters, state.filtersOpen !== false);
  setDetailsOpen(els.secDrugs, Boolean(state.drugsOpen));
  setDetailsOpen(els.secHeatmap, Boolean(state.heatmapOpen));
  applySidebarOrder();
  applySidebarHeights();
}

function applySidebarOrder() {
  if (!els.sidebarSortable) return;
  const order = normalizeSidebarOrder(state.sidebarOrder);
  state.sidebarOrder = order;
  for (const id of order) {
    const el = document.getElementById(id);
    if (el && el.parentElement === els.sidebarSortable) {
      els.sidebarSortable.appendChild(el);
    }
  }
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
  } else {
    card.style.removeProperty('--card-body-height');
    card.classList.remove('has-custom-height');
    if (state.sidebarHeights && id in state.sidebarHeights) {
      delete state.sidebarHeights[id];
    }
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

function initSidebarReorder() {
  const container = els.sidebarSortable;
  if (!container) return;

  const DOUBLE_PRESS_MS = 500;
  const DOUBLE_PRESS_DIST = 32;

  let lastPress = null;
  let pendingDrag = null;
  let drag = null;
  let suppressNextClick = false;
  let suppressTimer = null;
  let autoScrollRaf = null;

  const getTargetEl = (target) => (target instanceof Element ? target : target?.parentElement || null);

  const armClickSuppression = (ms) => {
    suppressNextClick = true;
    clearTimeout(suppressTimer);
    suppressTimer = setTimeout(() => {
      suppressNextClick = false;
    }, ms);
  };

  const isInteractiveTarget = (target, card) => {
    const el = getTargetEl(target);
    if (!el || el === card) return false;
    const hit = el.closest(
      'button, input, select, textarea, a, label, .multi-select, .hm-cell, .pill, .heatmap-grid, .drug-pills, .card-resize-handle'
    );
    return Boolean(hit && card.contains(hit));
  };

  const stopAutoScroll = () => {
    if (autoScrollRaf) {
      cancelAnimationFrame(autoScrollRaf);
      autoScrollRaf = null;
    }
  };

  const updatePlaceholderForY = (clientY) => {
    if (!drag) return;
    const siblings = Array.from(container.children).filter(
      (el) => el.classList.contains('collapsible-card') && el !== drag.card
    );
    let insertBeforeEl = null;
    for (const sib of siblings) {
      const r = sib.getBoundingClientRect();
      if (clientY < r.top + r.height / 2) {
        insertBeforeEl = sib;
        break;
      }
    }

    let nextSib = drag.placeholder.nextElementSibling;
    while (nextSib && nextSib === drag.card) {
      nextSib = nextSib.nextElementSibling;
    }
    if (nextSib === insertBeforeEl) return;

    const beforeTops = new Map(siblings.map((s) => [s, s.getBoundingClientRect().top]));

    if (insertBeforeEl) {
      container.insertBefore(drag.placeholder, insertBeforeEl);
    } else {
      container.appendChild(drag.placeholder);
    }

    for (const sib of siblings) {
      const dy = beforeTops.get(sib) - sib.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5) {
        sib.style.transition = 'none';
        sib.style.transform = `translateY(${dy}px)`;
        void sib.offsetHeight;
        sib.style.transition = 'transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        sib.style.transform = '';
      }
    }
  };

  const maybeAutoScroll = (clientY) => {
    if (!drag || !els.sidebarPanel) return;
    const sb = els.sidebarPanel;
    if (sb.scrollHeight <= sb.clientHeight + 2) {
      drag.scrollSpeed = 0;
      stopAutoScroll();
      return;
    }
    const sbRect = sb.getBoundingClientRect();
    const edge = 44;
    let speed = 0;
    if (clientY < sbRect.top + edge) {
      speed = -Math.ceil(((sbRect.top + edge - clientY) / edge) * 9);
    } else if (clientY > sbRect.bottom - edge) {
      speed = Math.ceil(((clientY - (sbRect.bottom - edge)) / edge) * 9);
    }
    drag.scrollSpeed = speed;
    if (speed === 0) {
      stopAutoScroll();
      return;
    }
    if (!autoScrollRaf) {
      const step = () => {
        if (!drag || !drag.scrollSpeed) {
          autoScrollRaf = null;
          return;
        }
        const prev = sb.scrollTop;
        sb.scrollTop += drag.scrollSpeed;
        if (sb.scrollTop !== prev) {
          updatePlaceholderForY(drag.lastY);
          autoScrollRaf = requestAnimationFrame(step);
        } else {
          autoScrollRaf = null;
        }
      };
      autoScrollRaf = requestAnimationFrame(step);
    }
  };

  const applyDragVisual = (clientY) => {
    if (!drag) return;
    drag.lastY = clientY;
    const dy = clientY - drag.startY;
    if (Math.abs(dy) > 6) drag.hasDragged = true;
    drag.card.style.transform = `translate3d(0, ${dy}px, 0) scale(1.015)`;
    updatePlaceholderForY(clientY);
    maybeAutoScroll(clientY);
  };

  const finishGrab = (commit, suppressMs = 120) => {
    if (!drag) return;
    const { card, placeholder, initialOrder } = drag;
    stopAutoScroll();
    drag = null;

    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp, true);
    window.removeEventListener('pointerdown', onStickyPointerDown, true);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('contextmenu', onContextMenu, true);
    window.removeEventListener('selectstart', onSelectStart, true);
    window.removeEventListener('blur', onBlur);

    document.body.classList.remove('sidebar-reordering');

    card.classList.remove('is-dragging', 'is-clipped');
    card.style.top = '';
    card.style.left = '';
    card.style.width = '';
    card.style.transform = '';

    Array.from(container.children).forEach((el) => {
      if (el.classList.contains('collapsible-card')) {
        el.style.transition = '';
        el.style.transform = '';
      }
    });

    if (commit && placeholder.parentElement === container) {
      container.insertBefore(card, placeholder);
    }
    placeholder.remove();

    if (!commit) {
      for (const id of initialOrder) {
        const el = document.getElementById(id);
        if (el && el.parentElement === container) container.appendChild(el);
      }
    } else {
      const newOrder = Array.from(container.children)
        .map((el) => el.id)
        .filter((id) => DEFAULT_SIDEBAR_ORDER.includes(id));
      const changed = newOrder.join(',') !== initialOrder.join(',');
      state.sidebarOrder = normalizeSidebarOrder(newOrder);
      saveState();
      if (changed) {
        showToast('Reihenfolge gespeichert.');
      }
    }

    armClickSuppression(suppressMs);
  };

  const onPointerMove = (e) => {
    if (!drag) return;
    if (drag.phase === 'hold' && e.pointerType === 'mouse' && e.buttons === 0) {
      finishGrab(true, 100);
      return;
    }
    if (e.cancelable) e.preventDefault();
    applyDragVisual(e.clientY);
  };

  const onPointerUp = (e) => {
    if (!drag || drag.phase !== 'hold') return;
    const heldMs = performance.now() - drag.grabTime;
    if (drag.hasDragged || heldMs > 260) {
      finishGrab(true, 150);
    } else {
      // Quick double-click release: keep tile lifted so the user can move and click to place
      drag.phase = 'sticky';
      drag.placeholder.textContent = 'Hier ablegen · Klick zum Platzieren';
      armClickSuppression(220);
    }
  };

  const onStickyPointerDown = (e) => {
    if (!drag || drag.phase !== 'sticky') return;
    e.preventDefault();
    e.stopPropagation();
    if (e.button === 2) {
      finishGrab(false, 250);
      return;
    }
    updatePlaceholderForY(e.clientY);
    finishGrab(true, 320);
  };

  const onCancel = (e) => {
    if (e && e.pointerType === 'mouse' && drag?.hasDragged) {
      finishGrab(true, 120);
    } else {
      finishGrab(false, 120);
    }
  };
  const onBlur = () => finishGrab(Boolean(drag?.hasDragged), 120);
  const onSelectStart = (e) => {
    if (drag || pendingDrag) e.preventDefault();
  };
  const onContextMenu = (e) => {
    if (!drag) return;
    e.preventDefault();
    finishGrab(false, 200);
  };
  const onKeyDown = (e) => {
    if (!drag) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      finishGrab(false, 150);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      finishGrab(true, 150);
    }
  };

  const clearPendingDrag = () => {
    if (!pendingDrag) return;
    pendingDrag = null;
    window.removeEventListener('pointermove', onPendingMove);
    window.removeEventListener('pointerup', clearPendingDrag, true);
    window.removeEventListener('pointercancel', clearPendingDrag, true);
    window.removeEventListener('selectstart', onSelectStart, true);
  };

  const onPendingMove = (e) => {
    if (!pendingDrag || drag) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      clearPendingDrag();
      return;
    }
    const dist = Math.hypot(e.clientX - pendingDrag.startX, e.clientY - pendingDrag.startY);
    if (dist < pendingDrag.threshold) return;
    const p = pendingDrag;
    clearPendingDrag();
    lastPress = null;
    if (e.cancelable) e.preventDefault();
    startGrab(p.card, e, p.wasOpen, false, p.scrollTop, {
      startY: p.startY,
      hasDragged: true,
    });
    applyDragVisual(e.clientY);
  };

  const startGrab = (card, e, initialWasOpen, onSummary, prevScrollTop, opts = {}) => {
    clearPendingDrag();
    try {
      window.getSelection?.()?.removeAllRanges?.();
    } catch (_) {}

    if (onSummary && card.open !== initialWasOpen) {
      card.open = initialWasOpen;
      if (els.sidebarPanel && typeof prevScrollTop === 'number') {
        els.sidebarPanel.scrollTop = prevScrollTop;
      }
    }

    const rect = card.getBoundingClientRect();
    const placeholder = document.createElement('div');
    placeholder.className = 'sidebar-drop-placeholder';
    const phHeight = Math.max(46, Math.min(Math.round(rect.height), 72));
    placeholder.style.height = `${phHeight}px`;
    placeholder.textContent = 'Hier ablegen';

    const initialOrder = Array.from(container.children)
      .map((el) => el.id)
      .filter((id) => DEFAULT_SIDEBAR_ORDER.includes(id));

    container.insertBefore(placeholder, card);

    card.classList.add('is-dragging');
    if (rect.height > 220) card.classList.add('is-clipped');
    card.style.top = `${rect.top}px`;
    card.style.left = `${rect.left}px`;
    card.style.width = `${rect.width}px`;
    card.style.transform = 'translate3d(0, 0, 0) scale(1.015)';

    document.body.classList.add('sidebar-reordering');

    drag = {
      card,
      placeholder,
      initialOrder,
      startY: typeof opts.startY === 'number' ? opts.startY : e.clientY,
      lastY: e.clientY,
      grabTime: performance.now(),
      hasDragged: Boolean(opts.hasDragged),
      phase: 'hold',
      scrollSpeed: 0,
    };

    armClickSuppression(450);
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp, true);
    window.addEventListener('pointerdown', onStickyPointerDown, true);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('contextmenu', onContextMenu, true);
    window.addEventListener('selectstart', onSelectStart, true);
    window.addEventListener('blur', onBlur);
  };

  const pointerTarget = els.sidebarPanel || container;

  // Prevent Firefox native selection / drag initiation on grip or double-click
  pointerTarget.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    const el = getTargetEl(e.target);
    if (!el) return;
    if (drag || el.closest('.drag-grip') || (e.detail >= 2 && el.closest('.collapsible-head'))) {
      e.preventDefault();
    }
  });

  pointerTarget.addEventListener('pointerdown', (e) => {
    if (drag) return;
    if (e.button !== 0) return;

    const now = performance.now();
    // Handle case where first click collapsed an open tile and shifted sidebar scroll
    if (
      lastPress &&
      lastPress.onSummary &&
      lastPress.wasOpen &&
      !lastPress.card.open &&
      now - lastPress.time <= DOUBLE_PRESS_MS &&
      Math.hypot(e.clientX - lastPress.x, e.clientY - lastPress.y) <= DOUBLE_PRESS_DIST
    ) {
      const targetCard = lastPress.card;
      const prevScrollTop = lastPress.scrollTop;
      lastPress = null;
      e.preventDefault();
      startGrab(targetCard, e, true, true, prevScrollTop);
      return;
    }

    const el = getTargetEl(e.target);
    const card = el?.closest('.collapsible-card');
    if (!card || card.parentElement !== container) return;
    if (isInteractiveTarget(el, card)) {
      lastPress = null;
      return;
    }

    const onSummary = Boolean(el.closest('.collapsible-head'));
    const onGrip = Boolean(el.closest('.drag-grip'));

    // Double-click grab anywhere on the tile header / non-interactive surface
    if (
      lastPress &&
      lastPress.card === card &&
      now - lastPress.time <= DOUBLE_PRESS_MS &&
      Math.hypot(e.clientX - lastPress.x, e.clientY - lastPress.y) <= DOUBLE_PRESS_DIST
    ) {
      const prevWasOpen = lastPress.wasOpen;
      const prevOnSummary = lastPress.onSummary;
      const prevScrollTop = lastPress.scrollTop;
      lastPress = null;
      e.preventDefault();
      startGrab(card, e, prevWasOpen, prevOnSummary || onSummary, prevScrollTop);
      return;
    }

    const scrollTop = els.sidebarPanel ? els.sidebarPanel.scrollTop : 0;
    lastPress = {
      time: now,
      x: e.clientX,
      y: e.clientY,
      card,
      wasOpen: card.open,
      onSummary,
      scrollTop,
    };

    // Direct press-and-drag on the 6-dot grip (mouse & touch) or anywhere on the header (mouse/pen)
    if (onGrip || (onSummary && e.pointerType !== 'touch')) {
      if (onGrip) e.preventDefault();
      clearPendingDrag();
      pendingDrag = {
        card,
        startX: e.clientX,
        startY: e.clientY,
        onGrip,
        wasOpen: card.open,
        scrollTop,
        threshold: onGrip ? 4 : 7,
      };
      window.addEventListener('pointermove', onPendingMove, { passive: false });
      window.addEventListener('pointerup', clearPendingDrag, true);
      window.addEventListener('pointercancel', clearPendingDrag, true);
      window.addEventListener('selectstart', onSelectStart, true);
    }
  });

  container.addEventListener('dragstart', (e) => {
    const el = getTargetEl(e.target);
    if (drag || pendingDrag || el?.closest('.collapsible-head')) {
      e.preventDefault();
    }
  });

  // Prevent accidental click toggle right after double-click grab / drop
  window.addEventListener(
    'click',
    (e) => {
      if (drag || suppressNextClick) {
        e.preventDefault();
        e.stopPropagation();
        if (!drag) {
          suppressNextClick = false;
          clearTimeout(suppressTimer);
        }
      }
    },
    true
  );

  // Keyboard reordering when focused on a tile header (Alt + ArrowUp / ArrowDown)
  container.addEventListener('keydown', (e) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const head = e.target.closest('.collapsible-head');
    if (!head) return;
    const card = head.parentElement;
    if (!card || card.parentElement !== container) return;
    e.preventDefault();
    const cards = Array.from(container.children).filter((el) =>
      el.classList.contains('collapsible-card')
    );
    const idx = cards.indexOf(card);
    if (idx < 0) return;
    if (e.key === 'ArrowUp' && idx > 0) {
      container.insertBefore(card, cards[idx - 1]);
    } else if (e.key === 'ArrowDown' && idx < cards.length - 1) {
      container.insertBefore(cards[idx + 1], card);
    } else {
      return;
    }
    head.focus();
    state.sidebarOrder = normalizeSidebarOrder(
      Array.from(container.children)
        .map((el) => el.id)
        .filter((id) => DEFAULT_SIDEBAR_ORDER.includes(id))
    );
    saveState();
    showToast('Reihenfolge gespeichert.');
  });
}

// Wire events
function bindEvents() {
  if (els.tabLearn) els.tabLearn.addEventListener('click', () => switchView('learn'));
  els.tabQuiz.addEventListener('click', () => switchView('quiz'));
  els.tabStats.addEventListener('click', () => switchView('stats'));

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

  els.btnMobileFilters.addEventListener('click', () => setDrawerOpen(true));
  els.btnCloseFilters.addEventListener('click', () => setDrawerOpen(false));
  els.sidebarBackdrop.addEventListener('click', () => setDrawerOpen(false));

  els.btnTheme.addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme();
    saveState();
  });

  els.btnSettings.addEventListener('click', () => els.settingsModal.showModal());
  els.btnCloseSettings.addEventListener('click', () => els.settingsModal.close());
  els.settingsModal.addEventListener('click', (e) => {
    if (e.target === els.settingsModal) els.settingsModal.close();
  });

  // Exam scope multi-select quick actions (synced across Sidebar, Statistik, Lernplan & Klausur)
  [els.msExamSidebar5Sem, els.msExamStats5Sem, els.msExamPlan5Sem, els.msExamSetup5Sem]
    .filter(Boolean)
    .forEach((btn) => {
      btn.addEventListener('click', () => applyExamScopesChange(['allg']));
    });
  [els.msExamSidebarAll, els.msExamStatsAll, els.msExamPlanAll, els.msExamSetupAll]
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
    els.msExamStats,
    els.msExamPlan,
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
  });
  bindPersistentDetails(els.secDrugs, (open) => {
    state.drugsOpen = open;
    saveState();
  });
  bindPersistentDetails(els.secHeatmap, (open) => {
    if (!examSession && !srsSession) {
      state.heatmapOpen = open;
      saveState();
    }
    if (open) renderSidebarHeatmap(null, true);
  });
  bindPersistentDetails(els.formulaHintBox, (open) => {
    state.formulaHintOpen = open;
    saveState();
  });
  bindPersistentDetails(els.calcNotesBox, (open) => {
    state.calcNotesOpen = open;
    saveState();
  });

  initSidebarReorder();
  initSidebarResize();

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

  // Study session controls (banner + Statistik list)
  if (els.btnSessionRetryWrong) {
    els.btnSessionRetryWrong.addEventListener('click', () => {
      if (state.activeSessionId) retryWrongFromSession(state.activeSessionId);
    });
  }
  if (els.btnSessionRestart) {
    els.btnSessionRestart.addEventListener('click', () => {
      if (state.activeSessionId) restartSession(state.activeSessionId);
    });
  }
  if (els.btnSessionRename) {
    els.btnSessionRename.addEventListener('click', () => {
      if (state.activeSessionId) renameSession(state.activeSessionId);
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
    els.btnClearSessions.addEventListener('click', () => {
      if (!confirm('Alle gespeicherten Übungs-Sitzungen und Klausur-Einträge aus dem Verlauf entfernen?\n(Dein allgemeiner Lernfortschritt bleibt erhalten.)')) {
        return;
      }
      state.sessions = [];
      state.examHistory = [];
      state.activeSessionId = null;
      state.sessionsMigrated = true;
      saveState();
      renderSessionsList();
      showToast('Sitzungs- & Klausurverlauf geleert.');
    });
  }

  // Anki / FSRS Learning Plan controls
  if (els.planExamDate) {
    els.planExamDate.addEventListener('change', () => {
      const iso = els.planExamDate.value || '';
      saveSrsPlanPatch({ examDate: iso });
      renderLearnView();
      showToast(iso ? `Klausurtermin: ${formatIsoDateDE(iso)}` : 'Klausurtermin entfernt.');
    });
  }
  if (els.btnPlanDatePicker && els.planExamDate) {
    els.btnPlanDatePicker.addEventListener('click', () => {
      if (typeof els.planExamDate.showPicker === 'function') {
        try {
          els.planExamDate.showPicker();
          return;
        } catch (_) {}
      }
      els.planExamDate.focus();
      els.planExamDate.click();
    });
  }
  if (els.planExamDateText) {
    const commitGermanDate = () => {
      const parsed = parseDateDEtoIso(els.planExamDateText.value);
      if (parsed === null) {
        showToast('Bitte Datum als TT.MM.JJJJ eingeben (z. B. 19.01.2027).');
        els.planExamDateText.value = formatIsoDateDE(getSrsPlan().examDate);
        return;
      }
      saveSrsPlanPatch({ examDate: parsed });
      renderLearnView();
      showToast(parsed ? `Klausurtermin: ${formatIsoDateDE(parsed)}` : 'Klausurtermin entfernt.');
    };
    els.planExamDateText.addEventListener('change', commitGermanDate);
    els.planExamDateText.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitGermanDate();
        els.planExamDateText.blur();
      }
    });
  }
  if (els.planBufferDays) {
    els.planBufferDays.addEventListener('change', () => {
      saveSrsPlanPatch({ bufferDays: Number(els.planBufferDays.value) || 0 });
      renderLearnView();
    });
  }
  if (els.planNewLimit) {
    els.planNewLimit.addEventListener('change', () => {
      saveSrsPlanPatch({ newLimit: els.planNewLimit.value });
      renderLearnView();
    });
  }
  if (els.planAutoGrade) {
    els.planAutoGrade.addEventListener('change', () => {
      saveSrsPlanPatch({ autoAdjustGrade: els.planAutoGrade.checked });
      renderLearnView();
    });
  }
  if (els.planGradeGrid) {
    els.planGradeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.grade-card');
      if (!btn || !btn.dataset.grade) return;
      saveSrsPlanPatch({ targetGrade: btn.dataset.grade });
      renderLearnView();
      const cfg = GRADE_CONFIGS[btn.dataset.grade];
      if (cfg) showToast(`Wunschnote: ${cfg.label} (${Math.round(cfg.retention * 100)} % Retention)`);
    });
  }
  if (els.btnSrsStartAll) els.btnSrsStartAll.addEventListener('click', () => startSrsSession('all'));
  if (els.btnSrsStartDue) els.btnSrsStartDue.addEventListener('click', () => startSrsSession('due'));
  if (els.btnSrsStartNew) els.btnSrsStartNew.addEventListener('click', () => startSrsSession('new'));
  if (els.btnSrsExtra10) els.btnSrsExtra10.addEventListener('click', () => startSrsSession('extra10'));
  if (els.btnSrsExtra25) els.btnSrsExtra25.addEventListener('click', () => startSrsSession('extra25'));
  if (els.btnSrsAhead) els.btnSrsAhead.addEventListener('click', () => startSrsSession('ahead'));
  if (els.btnSrsExit) els.btnSrsExit.addEventListener('click', () => exitSrsSession({ goToPlan: true }));
  if (els.btnResetSrs) {
    els.btnResetSrs.addEventListener('click', () => {
      if (!confirm('Alle Anki-Lernplan-Intervalle & Tageszähler zurücksetzen?\n(Deine beantworteten Fragen und Kreuz-Sitzungen bleiben erhalten.)')) {
        return;
      }
      state.srs = {};
      state.srsDailyLog = {};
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
  els.btnMark.addEventListener('click', () => {
    const q = getActiveList()[currentIdx];
    if (!q) return;
    if (state.marked[q.id]) delete state.marked[q.id];
    else state.marked[q.id] = true;
    saveState();
    renderQuestion();
  });

  els.btnClearHighlights.addEventListener('click', () => {
    const q = getActiveList()[currentIdx];
    if (!q) return;
    setHighlightsFor(q.id, []);
    renderQuestionText(q);
  });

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

  const doJump = () => {
    const list = getActiveList();
    const n = parseInt(els.jumpInput.value, 10);
    if (!isNaN(n) && n >= 1 && n <= list.length) {
      currentIdx = n - 1;
      renderQuestion();
    }
  };
  els.btnJump.addEventListener('click', doJump);
  els.jumpInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') doJump();
  });

  // Exam setup & controls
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
  els.btnReset.addEventListener('click', () => {
    if (!confirm('Wirklich alle gespeicherten Antworten, Markierungen, Durchstreichungen, Textmarkierungen und Rechennotizen löschen?')) return;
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
    const isFocus = Boolean(examSession || srsSession);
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
    if (document.visibilityState === 'hidden') flushBeforeUnload();
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (els.settingsModal.open || (els.examSetupModal && els.examSetupModal.open)) return;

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
      els.btnMark.click();
    } else {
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

// Bootstrap
async function init() {
  try {
    loadState();
    applyTheme();
    syncControlsFromState();
    highlightNavTab(getPreferredInitialView());
    initAbbrTooltips();
    initQuestionHighlighter();
    bindEvents();

    const [qRes, dRes] = await Promise.all([
      fetch('/data/questions.json?v=64'),
      fetch('/data/drugs.json?v=64'),
    ]);
    if (!qRes.ok || !dRes.ok) throw new Error('Fragendaten konnten nicht geladen werden.');
    ALL_QUESTIONS = await qRes.json();
    CATALOG_DRUGS = await dRes.json();
    QUESTION_BY_ID = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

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
