/* Upload service for the GRY 100L study site.

   The site's Upload page sends new course materials here (slides, PDFs, Word
   files, photos, or plain text and links). Files are stored in the private R2
   bucket bound as BUCKET; nothing is ever public. Every request must carry the
   upload code (the UPLOAD_CODE secret) in the X-Upload-Code header.

   POST /upload        multipart form: files (any number), note (text/links),
                       course (course code or "other")
   GET  /list          everything uploaded so far, newest first
   GET  /file/<key>    one stored file, for downloading
   GET  /link/<key>    a link that opens that one file for two hours

   GET  /open/<token>/<name>  the file behind such a link. It needs no upload
                       code, because the browser's PDF viewer and the Office
                       viewer cannot send one; the signed token stands in.
*/

import { sendMail } from './mail.js';

const PREFIX = 'uploads/';
const PAGE = 'https://geography-year-one-first-semester.vercel.app/#/upload';
const MAX_BODY = 95 * 1024 * 1024;     // Workers accept up to 100 MB per request
const LINK_LIFE = 2 * 60 * 60;         // seconds an /open link works
const MAX_NOTE = 20000;                // characters of pasted text per upload

export default {
  async fetch(req, env, ctx) {
    const cors = corsHeaders(req.headers.get('Origin') || '', env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const { pathname, origin } = new URL(req.url);
    if ((req.method === 'GET' || req.method === 'HEAD') && pathname.startsWith('/open/')) {
      try { return await openFile(req, pathname.split('/')[2] || '', env, cors); }
      catch (e) { return json({ error: 'Could not open that file.' }, 500, cors); }
    }

    if (!env.UPLOAD_CODE || !sameCode(req.headers.get('X-Upload-Code') || '', env.UPLOAD_CODE)) {
      return json({ error: 'That upload code is not right.' }, 401, cors);
    }

    try {
      if (req.method === 'POST' && pathname === '/upload') return await upload(req, env, ctx, cors);
      if (req.method === 'GET' && pathname === '/list') return await list(env, cors);
      if (req.method === 'GET' && pathname.startsWith('/file/')) {
        return await getFile(decodeURIComponent(pathname.slice(6)), env, cors);
      }
      if (req.method === 'GET' && pathname.startsWith('/link/')) {
        return await makeLink(decodeURIComponent(pathname.slice(6)), origin, env, cors);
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
  const name = (obj.customMetadata || {}).name || key.split('/').pop();
  h.set('Content-Disposition', disposition('attachment', name));
  h.set('X-Content-Type-Options', 'nosniff');
  return new Response(obj.body, { headers: h });
}

/* Types the browser may show in place. Anything else is sent as a download,
   so an uploaded web page or SVG can never run as one. */
const SHOW = {
  pdf: 'application/pdf', txt: 'text/plain; charset=utf-8', csv: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp',
  heic: 'image/heic', heif: 'image/heif', bmp: 'image/bmp', avif: 'image/avif',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav',
  mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm',
};
const OFFICE = {
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ppt: 'application/vnd.ms-powerpoint',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', doc: 'application/msword',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xls: 'application/vnd.ms-excel',
};

async function makeLink(key, origin, env, cors) {
  if (!key.startsWith(PREFIX) || key.includes('..')) return json({ error: 'Not found.' }, 404, cors);
  const obj = await env.BUCKET.head(key);
  if (!obj) return json({ error: 'Not found.' }, 404, cors);
  const body = b64url(new TextEncoder().encode(`${Math.floor(Date.now() / 1000) + LINK_LIFE}|${key}`));
  const sig = b64url(new Uint8Array(await crypto.subtle.sign('HMAC', await linkKey(env), new TextEncoder().encode(body))));
  const ext = extOf((obj.customMetadata || {}).name || '') || extOf(key);
  return json({ url: `${origin}/open/${body}.${sig}/file${ext ? '.' + ext : ''}`, ext, size: obj.size }, 200, cors);
}

async function openFile(req, token, env, cors) {
  const [body, sig] = token.split('.');
  let ok = false, text = '';
  try {
    ok = await crypto.subtle.verify('HMAC', await linkKey(env), unb64url(sig), new TextEncoder().encode(body));
    text = new TextDecoder().decode(unb64url(body));
  } catch (e) { ok = false; }
  const cut = text.indexOf('|');
  if (!ok || cut < 1) return json({ error: 'This link is not valid.' }, 403, cors);
  if (+text.slice(0, cut) < Date.now() / 1000) {
    return json({ error: 'This link has expired. Open the file again from the Upload page.' }, 410, cors);
  }
  const key = text.slice(cut + 1);

  const h = new Headers(cors);
  const describe = (o) => {
    const name = (o.customMetadata || {}).name || key.split('/').pop();
    const ext = extOf(name) || extOf(key);
    h.set('Content-Type', SHOW[ext] || OFFICE[ext] || 'application/octet-stream');
    h.set('Content-Disposition', disposition(SHOW[ext] ? 'inline' : 'attachment', name));
    h.set('X-Content-Type-Options', 'nosniff');
    h.set('Accept-Ranges', 'bytes');
    // Not cached: Chrome makes parallel range requests for one cached URL wait
    // for each other, which stalls the PDF reader.
    h.set('Cache-Control', 'no-store');
    h.set('ETag', o.httpEtag);
  };
  if (req.method === 'HEAD') {
    const o = await env.BUCKET.head(key);
    if (!o) return new Response(null, { status: 404, headers: cors });
    describe(o); h.set('Content-Length', String(o.size));
    return new Response(null, { headers: h });
  }

  // Phones ask for audio and video in pieces, so answer byte ranges.
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') || '');
  if (m && (m[1] || m[2])) {
    const head = await env.BUCKET.head(key);
    if (!head) return json({ error: 'Not found.' }, 404, cors);
    const start = m[1] ? +m[1] : Math.max(0, head.size - +m[2]);
    const end = m[1] && m[2] ? Math.min(+m[2], head.size - 1) : head.size - 1;
    if (start > end) {
      return new Response(null, { status: 416, headers: { ...cors, 'Content-Range': `bytes */${head.size}` } });
    }
    const part = await env.BUCKET.get(key, { range: { offset: start, length: end - start + 1 } });
    if (!part) return json({ error: 'Not found.' }, 404, cors);
    describe(head);
    h.set('Content-Range', `bytes ${start}-${end}/${head.size}`);
    h.set('Content-Length', String(end - start + 1));
    return new Response(part.body, { status: 206, headers: h });
  }
  const obj = await env.BUCKET.get(key);
  if (!obj) return json({ error: 'Not found.' }, 404, cors);
  describe(obj); h.set('Content-Length', String(obj.size));
  return new Response(obj.body, { headers: h });
}

function linkKey(env) {
  if (!env.LINK_SECRET) throw new Error('LINK_SECRET is not set');
  return crypto.subtle.importKey('raw', new TextEncoder().encode(env.LINK_SECRET),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

function b64url(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(s) {
  return Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
}

function extOf(name) {
  const m = /\.([a-z0-9]{1,5})$/i.exec(String(name).trim());
  return m ? m[1].toLowerCase() : '';
}

/* Names can hold any script; header values cannot, so send both forms. */
function disposition(kind, name) {
  const plain = name.replace(/[^\x20-\x7e]+/g, '_').replace(/["\\]/g, '');
  const full = encodeURIComponent(name).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  return `${kind}; filename="${plain}"; filename*=UTF-8''${full}`;
}

function corsHeaders(origin, env) {
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const h = {
    'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Upload-Code, Range',
    'Access-Control-Expose-Headers': 'Content-Disposition, Content-Length, Content-Range, Accept-Ranges',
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
