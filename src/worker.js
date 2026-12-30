// Cloudflare Worker: Static Assets + /api/feedback -> GitHub Issues

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map();

const CATEGORY_META = {
  content: { tag: 'Inhalt', label: 'inhalt-fehler', heading: 'Inhaltlicher Fehler (Frage / Lösung)' },
  feedback: { tag: 'Feedback', label: 'feedback', heading: 'Feedback' },
  bug: { tag: 'Bug', label: 'bug', heading: 'Technischer Bug' },
  idea: { tag: 'Wunsch', label: 'feedback', heading: 'Kritik / Wunsch' },
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function checkRateLimit(ip) {
  const now = Date.now();
  const key = ip || 'unknown';
  const prev = (rateBuckets.get(key) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(key, prev);
    return false;
  }
  prev.push(now);
  rateBuckets.set(key, prev);
  if (rateBuckets.size > 500) {
    for (const [k, list] of rateBuckets.entries()) {
      const kept = list.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (kept.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, kept);
    }
  }
  return true;
}

function cleanText(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function buildIssuePayload(payload) {
  const q = payload.question && typeof payload.question === 'object' ? payload.question : null;
  const fallbackCat = q && q.id != null ? 'content' : 'feedback';
  const catKey = CATEGORY_META[payload.category] ? payload.category : fallbackCat;
  const cat = CATEGORY_META[catKey];
  const message = cleanText(payload.message, 2500);
  const contact = cleanText(payload.contact, 120);
  const sel = payload.selection && typeof payload.selection === 'object' ? payload.selection : null;
  const meta = payload.meta && typeof payload.meta === 'object' ? payload.meta : {};

  const firstLine = message.split('\n')[0].replace(/\s+/g, ' ').trim();
  const shortSummary = firstLine.length > 64 ? `${firstLine.slice(0, 61)}…` : firstLine;
  const qPrefix = q && q.id != null ? `Frage #${Number(q.id)}: ` : '';
  const title = `[${cat.tag}] ${qPrefix}${shortSummary}`;

  const lines = [
    `### ${cat.heading}`,
    '',
    message,
    '',
  ];

  if (contact) {
    lines.push(`**Kontakt / Name:** ${contact}`, '');
  }

  if (sel) {
    lines.push('---', '### Markierter Bereich', '');
    if (Array.isArray(sel.elements) && sel.elements.length > 0) {
      const cleanEls = sel.elements.slice(0, 8).map((e) => `\`${cleanText(String(e), 60)}\``).join(', ');
      lines.push(`- **UI-Elemente:** ${cleanEls}`);
    }
    if (sel.rect && typeof sel.rect === 'object') {
      const { x = 0, y = 0, w = 0, h = 0 } = sel.rect;
      lines.push(`- **Auswahl-Box:** \`${Math.round(Number(w) || 0)}×${Math.round(Number(h) || 0)} px\` bei \`(${Math.round(Number(x) || 0)}, ${Math.round(Number(y) || 0)})\``);
    }
    if (sel.textExcerpt) {
      lines.push(`- **Markierter Text:** > ${cleanText(sel.textExcerpt, 420).replace(/\n/g, ' ')}`);
    }
    lines.push('');
  }

  if (q && q.id != null) {
    lines.push('---', '### Fragen-Kontext', '');
    lines.push(`- **Frage:** Orig. #${Number(q.id)}`);
    if (q.dellas || q.chapter) {
      lines.push(`- **Kapitel:** ${cleanText(q.dellas || q.chapter, 120)}`);
    }
    if (q.subtopic) {
      lines.push(`- **Unterthema:** ${cleanText(q.subtopic, 120)}`);
    }
    if (q.selectedLetter || q.correctLetter) {
      lines.push(
        `- **Antwort:** gewählt \`${cleanText(q.selectedLetter || '–', 8)}\` · offiziell \`${cleanText(q.correctLetter || '–', 8)}\``
      );
    }
    if (q.textSnippet) {
      lines.push(`- **Fragetext:** > ${cleanText(q.textSnippet, 280).replace(/\n/g, ' ')}`);
    }
    lines.push('');
  }

  const techParts = [];
  if (meta.appVersion) techParts.push(`Version: \`${cleanText(String(meta.appVersion), 24)}\``);
  if (meta.view) techParts.push(`Ansicht: \`${cleanText(String(meta.view), 32)}\``);
  if (meta.mode) techParts.push(`Modus: \`${cleanText(String(meta.mode), 40)}\``);
  if (meta.viewport) techParts.push(`Viewport: \`${cleanText(String(meta.viewport), 32)}\``);
  if (meta.userAgent) techParts.push(`UA: \`${cleanText(String(meta.userAgent), 160)}\``);

  if (techParts.length > 0) {
    lines.push('<details><summary>Technische Details</summary>', '', ...techParts.map((p) => `- ${p}`), '', '</details>');
  }

  return {
    title,
    body: lines.join('\n'),
    labels: [cat.label],
  };
}

async function createGitHubIssue(env, issue) {
  const repo = env.GITHUB_REPO || 'wohlfahrtflorin-droid/pharma';
  const url = `https://api.github.com/repos/${repo}/issues`;
  const headers = {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'pharma-kreuztrainer-feedback',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  let res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(issue),
  });

  // Fallback without labels in case token lacks label creation permission
  if (res.status === 422 && Array.isArray(issue.labels) && issue.labels.length > 0) {
    res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title: issue.title, body: issue.body }),
    });
  }

  return res;
}

async function handleFeedback(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Nur POST erlaubt.' }, 405);
  }

  if (!isAllowedOrigin(request.headers.get('Origin') || '')) {
    return jsonResponse({ ok: false, error: 'Ungültige Anfragequelle.' }, 403);
  }

  const contentLen = Number(request.headers.get('Content-Length') || 0);
  if (contentLen > 16384) {
    return jsonResponse({ ok: false, error: 'Nachricht ist zu lang.' }, 413);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Ungültiges JSON-Format.' }, 400);
  }

  if (!payload || typeof payload !== 'object') {
    return jsonResponse({ ok: false, error: 'Ungültige Eingabe.' }, 400);
  }

  // Honeypot spam trap
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    console.log(JSON.stringify({ event: 'feedback_honeypot_dropped' }));
    return jsonResponse({ ok: true });
  }

  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (!checkRateLimit(ip)) {
    console.log(JSON.stringify({ event: 'feedback_rate_limited' }));
    return jsonResponse({ ok: false, error: 'Zu viele Meldungen in kurzer Zeit. Bitte in ein paar Minuten erneut versuchen.' }, 429);
  }

  const message = cleanText(payload.message, 2500);
  if (message.length < 5) {
    return jsonResponse({ ok: false, error: 'Bitte gib mindestens 5 Zeichen als Beschreibung ein.' }, 400);
  }

  if (!env.GITHUB_TOKEN) {
    console.error(JSON.stringify({ event: 'feedback_missing_token' }));
    return jsonResponse({ ok: false, error: 'Feedback-Weiterleitung ist serverseitig noch nicht aktiviert (GITHUB_TOKEN fehlt).' }, 503);
  }

  const issue = buildIssuePayload(payload);
  try {
    const ghRes = await createGitHubIssue(env, issue);
    if (!ghRes.ok) {
      const errText = await ghRes.text();
      console.error(JSON.stringify({ event: 'feedback_github_error', status: ghRes.status, detail: errText.slice(0, 300) }));
      return jsonResponse({ ok: false, error: 'Meldung konnte gerade nicht übermittelt werden. Bitte später erneut versuchen.' }, 502);
    }
    const created = await ghRes.json();
    console.log(JSON.stringify({ event: 'feedback_created', issueNumber: created.number, category: payload.category }));
    return jsonResponse({ ok: true, issueNumber: created.number || null });
  } catch (err) {
    console.error(JSON.stringify({ event: 'feedback_exception', message: String(err?.message || err) }));
    return jsonResponse({ ok: false, error: 'Netzwerkfehler beim Übermitteln. Bitte erneut versuchen.' }, 502);
  }
}

// ---------------------------------------------------------------------------
// Geräte-Sync: Lernstand pro Sync-Code in D1 (gzip-komprimiert) speichern.
// Optimistic Concurrency über eine fortlaufende Revision (rev).
// ---------------------------------------------------------------------------

const SYNC_RATE_WINDOW_MS = 10 * 60 * 1000;
const SYNC_RATE_MAX_REQUESTS = 400;
const SYNC_MAX_RAW_BYTES = 8 * 1024 * 1024;
const SYNC_MAX_STORED_BYTES = 1900 * 1000;
const syncRateBuckets = new Map();
let syncTableReady = false;

function checkSyncRateLimit(ip) {
  const now = Date.now();
  const key = ip || 'unknown';
  const prev = (syncRateBuckets.get(key) || []).filter((ts) => now - ts < SYNC_RATE_WINDOW_MS);
  if (prev.length >= SYNC_RATE_MAX_REQUESTS) {
    syncRateBuckets.set(key, prev);
    return false;
  }
  prev.push(now);
  syncRateBuckets.set(key, prev);
  if (syncRateBuckets.size > 1000) {
    for (const [k, list] of syncRateBuckets.entries()) {
      if (!list.some((ts) => now - ts < SYNC_RATE_WINDOW_MS)) syncRateBuckets.delete(k);
    }
  }
  return true;
}

function isAllowedOrigin(origin) {
  return (
    !origin ||
    /^https:\/\/pharma\.gartensklave\.de$/i.test(origin) ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
    /\.workers\.dev$/i.test(origin)
  );
}

function normalizeSyncCode(raw) {
  const code = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return code.length >= 12 && code.length <= 64 ? code : '';
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function gzipText(text) {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function gunzipText(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).text();
}

async function ensureSyncTable(db) {
  if (syncTableReady) return;
  await db
    .prepare(
      'CREATE TABLE IF NOT EXISTS sync_state (id TEXT PRIMARY KEY, data BLOB NOT NULL, rev INTEGER NOT NULL, updated_at INTEGER NOT NULL)'
    )
    .run();
  syncTableReady = true;
}

async function readSyncMeta(db, id) {
  const row = await db.prepare('SELECT rev, updated_at FROM sync_state WHERE id = ?').bind(id).first();
  if (!row) return { exists: false, rev: 0, updatedAt: 0 };
  return { exists: true, rev: Number(row.rev) || 0, updatedAt: Number(row.updated_at) || 0 };
}

async function readSyncRow(db, id) {
  const row = await db.prepare('SELECT data, rev, updated_at FROM sync_state WHERE id = ?').bind(id).first();
  if (!row) return { exists: false, rev: 0, updatedAt: 0, state: null };
  const bytes = row.data instanceof ArrayBuffer ? new Uint8Array(row.data) : new Uint8Array(row.data || []);
  const state = JSON.parse(await gunzipText(bytes));
  return { exists: true, rev: Number(row.rev) || 0, updatedAt: Number(row.updated_at) || 0, state };
}

async function handleSync(request, env) {
  if (request.method !== 'GET' && request.method !== 'PUT') {
    return jsonResponse({ ok: false, error: 'Methode nicht erlaubt.' }, 405);
  }
  if (!isAllowedOrigin(request.headers.get('Origin') || '')) {
    return jsonResponse({ ok: false, error: 'Ungültige Anfragequelle.' }, 403);
  }
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Sync ist serverseitig noch nicht aktiviert (D1-Datenbank fehlt).' }, 503);
  }
  const code = normalizeSyncCode(request.headers.get('X-Sync-Code'));
  if (!code) {
    return jsonResponse({ ok: false, error: 'Ungültiger Sync-Code.' }, 400);
  }
  if (!checkSyncRateLimit(request.headers.get('CF-Connecting-IP') || '')) {
    return jsonResponse({ ok: false, error: 'Zu viele Sync-Anfragen. Bitte kurz warten.' }, 429);
  }

  const id = await sha256Hex(`pharma-sync:${code}`);
  try {
    await ensureSyncTable(env.DB);

    if (request.method === 'GET') {
      const sinceRev = Math.max(0, Math.floor(Number(request.headers.get('X-Sync-Rev')) || 0));
      if (sinceRev > 0) {
        const meta = await readSyncMeta(env.DB, id);
        if (!meta.exists) {
          return jsonResponse({ ok: true, exists: false, rev: 0, updatedAt: 0, state: null });
        }
        if (meta.rev === sinceRev) {
          return jsonResponse({ ok: true, exists: true, rev: meta.rev, updatedAt: meta.updatedAt, unchanged: true });
        }
      }
      const current = await readSyncRow(env.DB, id);
      return jsonResponse({ ok: true, ...current });
    }

    const contentLen = Number(request.headers.get('Content-Length') || 0);
    if (contentLen > SYNC_MAX_RAW_BYTES) {
      return jsonResponse({ ok: false, error: 'Lernstand ist zu groß für den Sync.' }, 413);
    }
    const raw = await request.text();
    if (raw.length > SYNC_MAX_RAW_BYTES) {
      return jsonResponse({ ok: false, error: 'Lernstand ist zu groß für den Sync.' }, 413);
    }
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return jsonResponse({ ok: false, error: 'Ungültiges JSON-Format.' }, 400);
    }
    if (!body || typeof body !== 'object' || !body.state || typeof body.state !== 'object' || Array.isArray(body.state)) {
      return jsonResponse({ ok: false, error: 'Ungültiger Lernstand.' }, 400);
    }
    const baseRev = Math.max(0, Math.floor(Number(body.baseRev) || 0));
    const data = await gzipText(JSON.stringify(body.state));
    if (data.byteLength > SYNC_MAX_STORED_BYTES) {
      return jsonResponse({ ok: false, error: 'Lernstand ist zu groß für den Sync.' }, 413);
    }
    const now = Date.now();
    let result;
    if (baseRev === 0) {
      result = await env.DB
        .prepare('INSERT INTO sync_state (id, data, rev, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(id) DO NOTHING')
        .bind(id, data, now)
        .run();
    } else {
      result = await env.DB
        .prepare('UPDATE sync_state SET data = ?, rev = rev + 1, updated_at = ? WHERE id = ? AND rev = ?')
        .bind(data, now, id, baseRev)
        .run();
    }
    if (!result.meta || result.meta.changes !== 1) {
      const current = await readSyncRow(env.DB, id);
      return jsonResponse({ ok: false, conflict: true, ...current }, 409);
    }
    return jsonResponse({ ok: true, rev: baseRev + 1, updatedAt: now });
  } catch (err) {
    console.error(JSON.stringify({ event: 'sync_exception', message: String(err?.message || err) }));
    return jsonResponse({ ok: false, error: 'Serverfehler beim Synchronisieren.' }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/feedback') {
      return handleFeedback(request, env);
    }
    if (url.pathname === '/api/sync') {
      return handleSync(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
