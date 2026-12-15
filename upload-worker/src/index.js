/* Upload service for the GRY 100L study site.

   The site's Upload page sends new course materials here (slides, PDFs, Word
   files, photos, or plain text and links). Files are stored in the private R2
   bucket bound as BUCKET; nothing is ever public. Every request must carry the
   upload code (the UPLOAD_CODE secret) in the X-Upload-Code header.

   POST /upload        multipart form: files (any number), note (text/links),
                       course (course code or "other")
   GET  /list          everything uploaded so far, newest first
   GET  /file/<key>    one stored file, for viewing or downloading
*/

import { sendMail } from './mail.js';

const PREFIX = 'uploads/';
const PAGE = 'https://geography-year-one-first-semester.vercel.app/#/upload';
const MAX_BODY = 95 * 1024 * 1024;     // Workers accept up to 100 MB per request
const MAX_NOTE = 20000;                // characters of pasted text per upload

export default {
  async fetch(req, env, ctx) {
    const cors = corsHeaders(req.headers.get('Origin') || '', env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    if (!env.UPLOAD_CODE || !sameCode(req.headers.get('X-Upload-Code') || '', env.UPLOAD_CODE)) {
      return json({ error: 'That upload code is not right.' }, 401, cors);
    }

    const url = new URL(req.url);
    try {
      if (req.method === 'POST' && url.pathname === '/upload') return await upload(req, env, ctx, cors);
      if (req.method === 'GET' && url.pathname === '/list') return await list(env, cors);
      if (req.method === 'GET' && url.pathname.startsWith('/file/')) {
        return await getFile(decodeURIComponent(url.pathname.slice(6)), env, cors);
      }
      return json({ error: 'Not found.' }, 404, cors);
    } catch (e) {
      return json({ error: 'Something went wrong on the server. Try again.' }, 500, cors);
    }
  },
};

async function upload(req, env, ctx, cors) {
  const len = +(req.headers.get('Content-Length') || 0);
  if (len > MAX_BODY) return json({ error: 'That is too large: keep each upload under 95 MB.' }, 413, cors);

  const form = await req.formData();
  const course = clean(form.get('course') || '', 40) || 'unsorted';
  const note = String(form.get('note') || '').slice(0, MAX_NOTE).trim();
  const files = form.getAll('files').filter((f) => f && typeof f === 'object' && f.size > 0);
  if (!files.length && !note) return json({ error: 'Choose a file or type something first.' }, 400, cors);

  const now = new Date();
  const batch = now.toISOString().replace(/[-:]/g, '').replace(/\..*/, '') + '-' + rand(4);
  const day = now.toISOString().slice(0, 10);
  const meta = { course, batch, uploadedAt: now.toISOString() };
  const saved = [];

  for (const f of files) {
    const name = safeName(f.name || 'file');
    const key = `${PREFIX}${day}/${batch}-${name}`;
    await env.BUCKET.put(key, f.stream(), {
      httpMetadata: { contentType: f.type || 'application/octet-stream' },
      customMetadata: { ...meta, kind: 'file', name: clean(f.name || name, 200) },
    });
    saved.push(key);
  }
  if (note) {
    const key = `${PREFIX}${day}/${batch}-note.txt`;
    await env.BUCKET.put(key, note, {
      httpMetadata: { contentType: 'text/plain; charset=utf-8' },
      customMetadata: { ...meta, kind: 'text', name: 'Text / links', preview: note.slice(0, 400) },
    });
    saved.push(key);
  }
  // The email goes out after the reply, so a mail problem never fails an upload.
  ctx.waitUntil(notify(env, course, files, note, now)
    .catch((e) => console.error('Upload saved, but the email failed:', e.message)));
  return json({ ok: true, batch, saved: saved.length }, 200, cors);
}

function notify(env, course, files, note, when) {
  const label = course === 'unsorted' ? 'no course chosen' : course === 'other' ? 'another course'
    : course.replace(/^([A-Z]{3})(\d{3})$/, '$1 $2');
  const what = files.length ? `${files.length} file${files.length > 1 ? 's' : ''}${note ? ' and a note' : ''}` : 'a note';
  const lines = [`New upload on the GRY 100L site: ${what}.`, '', `Course: ${label}`,
    `Time: ${when.toLocaleString('en-GB', { timeZone: 'Africa/Lagos', dateStyle: 'medium', timeStyle: 'short' })}`];
  if (files.length) lines.push('', 'Files:', ...files.map((f) => `- ${clean(f.name || 'file', 200)} (${sizeText(f.size)})`));
  if (note) lines.push('', 'Text or links:', note.slice(0, 3000) + (note.length > 3000 ? '...' : ''));
  lines.push('', `See everything: ${PAGE}`);
  return sendMail(env, `New upload: ${label}, ${what}`, lines.join('\n'));
}

function sizeText(n) {
  return n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`;
}

async function list(env, cors) {
  const items = [];
  let cursor;
  do {
    const page = await env.BUCKET.list({ prefix: PREFIX, cursor, limit: 1000, include: ['customMetadata', 'httpMetadata'] });
    for (const o of page.objects) {
      const m = o.customMetadata || {};
      items.push({
        key: o.key, size: o.size, type: (o.httpMetadata || {}).contentType || '',
        name: m.name || o.key.split('/').pop(), course: m.course || 'unsorted',
        kind: m.kind || 'file', batch: m.batch || '', preview: m.preview || '',
        uploadedAt: m.uploadedAt || o.uploaded.toISOString(),
      });
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  items.sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));
  return json({ items }, 200, cors);
}

async function getFile(key, env, cors) {
  if (!key.startsWith(PREFIX) || key.includes('..')) return json({ error: 'Not found.' }, 404, cors);
  const obj = await env.BUCKET.get(key);
  if (!obj) return json({ error: 'Not found.' }, 404, cors);
  const h = new Headers(cors);
  h.set('Content-Type', (obj.httpMetadata || {}).contentType || 'application/octet-stream');
  const name = ((obj.customMetadata || {}).name || key.split('/').pop()).replace(/["\\\r\n]/g, '');
  h.set('Content-Disposition', `inline; filename="${name}"`);
  return new Response(obj.body, { headers: h });
}

function corsHeaders(origin, env) {
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const h = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Upload-Code',
    'Access-Control-Expose-Headers': 'Content-Disposition',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
  if (allowed.includes(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}

function json(body, status, cors) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

function sameCode(a, b) {
  a = String(a).trim().toLowerCase(); b = String(b).trim().toLowerCase();
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function safeName(n) {
  n = String(n).normalize('NFKD').replace(/[^\w.\- ]+/g, '').replace(/\s+/g, '_').replace(/^\.+/, '');
  return (n || 'file').slice(-120);
}

function clean(s, max) {
  return String(s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
}

function rand(n) {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return [...a].map((x) => x.toString(16).padStart(2, '0')).join('');
}
