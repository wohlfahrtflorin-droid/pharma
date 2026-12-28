// Browser-side personalized Anki (.apkg) exporter
// Fetches the pre-built base .apkg, patches SQLite cards/notes/revlog via sql.js (WASM)
// with the user's local progress (answers, FSRS intervals/due dates, marked stars),
// and re-packages a spec-compliant .apkg entirely offline in the browser.

const MS_PER_DAY = 86400000;
let sqlJsPromise = null;

// CRC32 table for ZIP generation
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

async function streamTransform(bytes, streamInstance) {
  const writer = streamInstance.writable.getWriter();
  const writePromise = writer.write(bytes).then(() => writer.close());
  const chunks = [];
  const reader = streamInstance.readable.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
  }
  await writePromise;
  const total = chunks.reduce((acc, c) => acc + c.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

async function inflateRaw(bytes) {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('Dieser Browser unterstützt DecompressionStream nicht.');
  }
  return streamTransform(bytes, new DecompressionStream('deflate-raw'));
}

async function deflateRaw(bytes) {
  if (typeof CompressionStream !== 'function') {
    return null;
  }
  return streamTransform(bytes, new CompressionStream('deflate-raw'));
}

export async function readZipEntries(zipBytes) {
  const bytes = zipBytes instanceof Uint8Array ? zipBytes : new Uint8Array(zipBytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error('Ungültiges .apkg-Archiv (EOCD nicht gefunden).');

  const entryCount = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder('utf-8');
  const entries = new Map();

  let pos = cdOffset;
  for (let i = 0; i < entryCount; i++) {
    if (view.getUint32(pos, true) !== 0x02014b50) {
      throw new Error('Ungültiger ZIP Central Directory Header.');
    }
    const method = view.getUint16(pos + 10, true);
    const compSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localOffset = view.getUint32(pos + 42, true);
    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));

    if (view.getUint32(localOffset, true) !== 0x04034b50) {
      throw new Error(`Ungültiger ZIP Local File Header für ${name}.`);
    }
    const localNameLen = view.getUint16(localOffset + 26, true);
    const localExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const compSlice = bytes.subarray(dataStart, dataStart + compSize);

    let data;
    if (method === 0) {
      data = compSlice.slice();
    } else if (method === 8) {
      data = await inflateRaw(compSlice);
    } else {
      throw new Error(`Nicht unterstützte ZIP-Kompression (${method}) für ${name}.`);
    }
    entries.set(name, data);

    pos += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

export async function createZipBytes(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBytes = encoder.encode(name);
    const rawBytes = data instanceof Uint8Array ? data : encoder.encode(String(data));
    const compressed = await deflateRaw(rawBytes);
    const useDeflate = compressed !== null;
    const payload = useDeflate ? compressed : rawBytes;
    const method = useDeflate ? 8 : 0;
    const crc = crc32(rawBytes);

    const lh = new Uint8Array(30);
    const lhv = new DataView(lh.buffer);
    lhv.setUint32(0, 0x04034b50, true);
    lhv.setUint16(4, 20, true);
    lhv.setUint16(6, 0, true);
    lhv.setUint16(8, method, true);
    lhv.setUint16(10, 0, true);
    lhv.setUint16(12, 0x5521, true);
    lhv.setUint32(14, crc, true);
    lhv.setUint32(18, payload.byteLength, true);
    lhv.setUint32(22, rawBytes.byteLength, true);
    lhv.setUint16(26, nameBytes.byteLength, true);
    lhv.setUint16(28, 0, true);

    localParts.push(lh, nameBytes, payload);

    const ch = new Uint8Array(46);
    const chv = new DataView(ch.buffer);
    chv.setUint32(0, 0x02014b50, true);
    chv.setUint16(4, 20, true);
    chv.setUint16(6, 20, true);
    chv.setUint16(8, 0, true);
    chv.setUint16(10, method, true);
    chv.setUint16(12, 0, true);
    chv.setUint16(14, 0x5521, true);
    chv.setUint32(16, crc, true);
    chv.setUint32(20, payload.byteLength, true);
    chv.setUint32(24, rawBytes.byteLength, true);
    chv.setUint16(28, nameBytes.byteLength, true);
    chv.setUint16(30, 0, true);
    chv.setUint16(32, 0, true);
    chv.setUint16(34, 0, true);
    chv.setUint16(36, 0, true);
    chv.setUint32(38, 0, true);
    chv.setUint32(42, offset, true);

    centralParts.push(ch, nameBytes);
    offset += lh.byteLength + nameBytes.byteLength + payload.byteLength;
  }

  const centralSize = centralParts.reduce((acc, p) => acc + p.byteLength, 0);
  const eocd = new Uint8Array(22);
  const eocdv = new DataView(eocd.buffer);
  eocdv.setUint32(0, 0x06054b50, true);
  eocdv.setUint16(4, 0, true);
  eocdv.setUint16(6, 0, true);
  eocdv.setUint16(8, entries.length, true);
  eocdv.setUint16(10, entries.length, true);
  eocdv.setUint32(12, centralSize, true);
  eocdv.setUint32(16, offset, true);
  eocdv.setUint16(20, 0, true);

  const allParts = [...localParts, ...centralParts, eocd];
  const totalLen = allParts.reduce((acc, p) => acc + p.byteLength, 0);
  const out = new Uint8Array(totalLen);
  let writePos = 0;
  for (const part of allParts) {
    out.set(part, writePos);
    writePos += part.byteLength;
  }
  return out;
}

function loadSqlJs() {
  if (sqlJsPromise) return sqlJsPromise;
  sqlJsPromise = new Promise((resolve, reject) => {
    const init = () => {
      if (typeof window.initSqlJs !== 'function') {
        reject(new Error('sql.js konnte nicht initialisiert werden.'));
        return;
      }
      window
        .initSqlJs({ locateFile: () => '/vendor/sql-wasm.wasm' })
        .then(resolve)
        .catch(reject);
    };
    if (typeof window.initSqlJs === 'function') {
      init();
      return;
    }
    const script = document.createElement('script');
    script.src = '/vendor/sql-wasm.js';
    script.async = true;
    script.onload = init;
    script.onerror = () => reject(new Error('SQLite-Modul (/vendor/sql-wasm.js) konnte nicht geladen werden.'));
    document.head.appendChild(script);
  }).catch((err) => {
    sqlJsPromise = null;
    throw err;
  });
  return sqlJsPromise;
}

function getAnkiDayZeroCrtSec(nowMs) {
  // Anki collection day boundary defaults to 04:00 local time.
  // Aligning col.crt to today's 04:00 (or yesterday's 04:00 if before 04:00) ensures day 0 === today.
  const d = new Date(nowMs);
  if (d.getHours() < 4) {
    d.setDate(d.getDate() - 1);
  }
  d.setHours(4, 0, 0, 0);
  return Math.floor(d.getTime() / 1000);
}

function mergeStatusTags(existingTagsStr, extraTags) {
  const tokens = String(existingTagsStr || '')
    .trim()
    .split(/\s+/)
    .filter((t) => t && !t.startsWith('status::'));
  for (const t of extraTags) {
    if (t && !tokens.includes(t)) tokens.push(t);
  }
  return tokens.length ? ` ${tokens.join(' ')} ` : ' ';
}

export function patchAnkiDbWithProgress(db, { questions, state, nowMs = Date.now() }) {
  const nowSec = Math.floor(nowMs / 1000);
  const crtSec = getAnkiDayZeroCrtSec(nowMs);

  const qById = new Map();
  for (const q of questions || []) {
    qById.set(Number(q.id), q);
  }

  const answers = (state && state.answers) || {};
  const srsMap = (state && state.srs) || {};
  const marked = (state && state.marked) || {};

  // Align col.crt & timestamps so review card due=N means N days from today
  db.run('UPDATE col SET crt = ?, mod = ?, scm = ?', [crtSec, nowMs, nowMs]);

  // Map OrigID -> { nid, cid, tags } from actual database rows
  const rowsRes = db.exec(
    'SELECT n.id AS nid, c.id AS cid, n.flds AS flds, n.tags AS tags FROM notes n JOIN cards c ON c.nid = n.id'
  );
  const rows = rowsRes.length > 0 ? rowsRes[0].values : [];

  const updateCardStmt = db.prepare(
    'UPDATE cards SET mod = ?, type = ?, queue = ?, due = ?, ivl = ?, factor = ?, reps = ?, lapses = ?, left = ?, flags = ? WHERE id = ?'
  );
  const updateNoteStmt = db.prepare('UPDATE notes SET mod = ?, tags = ? WHERE id = ?');
  const insertRevlogStmt = db.prepare(
    'INSERT INTO revlog (id, cid, usn, ease, ivl, lastIvl, factor, time, type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );

  let patchedCards = 0;
  let reviewCount = 0;
  let learningCount = 0;
  let flaggedCount = 0;
  const usedRevIds = new Set();
  const nextUniqueRevId = (tsMs) => {
    let id = Math.floor(tsMs);
    while (usedRevIds.has(id)) id++;
    usedRevIds.add(id);
    return id;
  };

  db.run('BEGIN');
  try {
    for (const [nid, cid, flds, existingTags] of rows) {
      const origIdRaw = String(flds || '').split('\x1f')[0].trim();
      const qid = Number(origIdRaw.replace(/^#/, ''));
      if (!Number.isInteger(qid) || qid <= 0) continue;

      const q = qById.get(qid);
      const ans = answers[qid];
      const srs = srsMap[qid] || null;
      const isMarked = Boolean(marked[qid]);

      if (ans === undefined && !srs && !isMarked) continue;

      const extraTags = [];
      if (isMarked) {
        extraTags.push('status::markiert');
        flaggedCount++;
      }

      const flagVal = isMarked ? 2 : 0; // Anki Flag 2 = Orange
      let hasAnswerProgress = false;
      let isCorrect = false;

      if (ans !== undefined && q) {
        hasAnswerProgress = true;
        isCorrect = ans === q.correct;
        extraTags.push(isCorrect ? 'status::richtig' : 'status::falsch');
      } else if (srs) {
        hasAnswerProgress = true;
        isCorrect = srs.state === 'review';
        extraTags.push(isCorrect ? 'status::richtig' : 'status::falsch');
      }

      if (hasAnswerProgress) {
        if (isCorrect) {
          const ivl = Math.max(1, Math.round(srs && srs.interval ? srs.interval : 3));
          const dueOffsetDays =
            srs && typeof srs.due === 'number'
              ? Math.max(0, Math.round((srs.due - nowMs) / MS_PER_DAY))
              : ivl;
          const diff = srs && typeof srs.difficulty === 'number' ? srs.difficulty : 5;
          const factor = Math.round(Math.max(1300, Math.min(3000, 2500 - (diff - 5) * 120)));
          const reps = Math.max(1, (srs && srs.reps) || 1);
          const lapses = (srs && srs.lapses) || 0;

          updateCardStmt.run([
            nowSec,
            2, // type: review
            2, // queue: review
            dueOffsetDays, // days since col.crt (0 = today, N = in N days)
            ivl,
            factor,
            reps,
            lapses,
            0,
            flagVal,
            cid,
          ]);

          const revTimeMs = Math.max(
            nowMs - 365 * MS_PER_DAY,
            Math.min(nowMs - 1000, (srs && srs.lastReview) || nowMs - 60000)
          );
          insertRevlogStmt.run([
            nextUniqueRevId(revTimeMs),
            cid,
            -1,
            3, // Good
            ivl,
            0,
            factor,
            12000,
            1, // review
          ]);
          reviewCount++;
        } else {
          const prevReps = (srs && srs.reps) || 0;
          const lapses = Math.max(1, (srs && srs.lapses) || 1);
          const reps = Math.max(1, prevReps + lapses);
          const cardType = prevReps > 0 ? 3 : 1; // relearning or learning
          const factor = 2100;

          updateCardStmt.run([
            nowSec,
            cardType,
            1, // queue: learning (due immediately)
            nowSec, // epoch seconds: due now
            0,
            factor,
            reps,
            lapses,
            1001, // 1 step remaining today
            flagVal,
            cid,
          ]);

          const revTimeMs = Math.max(
            nowMs - 365 * MS_PER_DAY,
            Math.min(nowMs - 1000, (srs && srs.lastReview) || nowMs - 60000)
          );
          insertRevlogStmt.run([
            nextUniqueRevId(revTimeMs),
            cid,
            -1,
            1, // Again
            -600, // 10 min step
            0,
            factor,
            12000,
            0, // learn
          ]);
          learningCount++;
        }
        patchedCards++;
      } else if (isMarked) {
        // Marked only (unanswered): set orange flag without altering new-card scheduling
        db.run('UPDATE cards SET mod = ?, flags = ? WHERE id = ?', [nowSec, flagVal, cid]);
      }

      if (extraTags.length > 0) {
        updateNoteStmt.run([nowSec, mergeStatusTags(existingTags, extraTags), nid]);
      }
    }
    db.run('COMMIT');
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  } finally {
    updateCardStmt.free();
    updateNoteStmt.free();
    insertRevlogStmt.free();
  }

  return {
    patchedCards,
    reviewCount,
    learningCount,
    flaggedCount,
  };
}

export async function exportPersonalizedAnkiDeck({
  questions,
  state,
  apkgUrl = '/downloads/pharma_gesamt_anki.apkg',
}) {
  const [SQL, res] = await Promise.all([loadSqlJs(), fetch(apkgUrl, { cache: 'no-cache' })]);
  if (!res.ok) {
    throw new Error(`Basis-Anki-Deck konnte nicht geladen werden (HTTP ${res.status}).`);
  }
  const baseBytes = new Uint8Array(await res.arrayBuffer());
  const entries = await readZipEntries(baseBytes);
  const dbBytes = entries.get('collection.anki2');
  if (!dbBytes) {
    throw new Error('collection.anki2 im Basis-Deck nicht gefunden.');
  }

  const db = new SQL.Database(dbBytes);
  let stats;
  let updatedDbBytes;
  try {
    stats = patchAnkiDbWithProgress(db, { questions, state });
    updatedDbBytes = db.export();
  } finally {
    db.close();
  }

  const mediaBytes = entries.get('media') || new TextEncoder().encode('{}');
  const outZip = await createZipBytes([
    { name: 'collection.anki2', data: updatedDbBytes },
    { name: 'media', data: mediaBytes },
  ]);

  const dateTag = new Date().toISOString().slice(0, 10);
  return {
    blob: new Blob([outZip], { type: 'application/octet-stream' }),
    filename: `Pharma_MLU_Halle_Anki_Stand_${dateTag}.apkg`,
    stats,
  };
}
