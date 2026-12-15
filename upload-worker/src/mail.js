/* Emails the site owner when an upload arrives, through Gmail's SMTP server.
   Needs two Worker secrets: MAIL_USER (the Gmail address, which also receives
   the notice unless MAIL_TO is set) and MAIL_PASS (a Gmail app password).
   Without them uploads work as normal and no email is sent. */

import { connect } from 'cloudflare:sockets';

export async function sendMail(env, subject, text) {
  const user = String(env.MAIL_USER || '').trim();
  const pass = String(env.MAIL_PASS || '').replace(/\s+/g, '');
  if (!user || !pass) return false;
  const to = String(env.MAIL_TO || user).trim();
  const port = +(env.MAIL_PORT || 465);
  const socket = connect({ hostname: env.MAIL_HOST || 'smtp.gmail.com', port },
    { secureTransport: port === 465 ? 'on' : 'off', allowHalfOpen: false });

  let timer;
  const timeout = new Promise((_, no) => { timer = setTimeout(() => no(new Error('mail server timed out')), 20000); });
  try {
    await Promise.race([talk(socket, user, pass, to, message(user, to, subject, text)), timeout]);
    return true;
  } finally {
    clearTimeout(timer);
    socket.close().catch(() => {});
  }
}

async function talk(socket, user, pass, to, body) {
  const reader = socket.readable.getReader(), writer = socket.writable.getWriter();
  const enc = new TextEncoder(), dec = new TextDecoder();
  let buf = '';
  // Read one full reply. Its last line has a space after the code: "250 OK".
  async function expect(code, step) {
    for (;;) {
      const m = /^(\d{3}) [^\n]*\n/m.exec(buf);
      if (m) {
        buf = buf.slice(m.index + m[0].length);
        if (m[1] !== String(code)) throw new Error(`mail ${step} refused (${m[1]})`);
        return;
      }
      const { value, done } = await reader.read();
      if (done) throw new Error(`mail connection closed at ${step}`);
      buf += dec.decode(value, { stream: true });
    }
  }
  const say = async (line, code, step) => { await writer.write(enc.encode(line + '\r\n')); await expect(code, step); };

  await expect(220, 'greeting');
  await say('EHLO gry100-uploads', 250, 'hello');
  await say('AUTH PLAIN ' + b64(`\0${user}\0${pass}`), 235, 'sign-in');
  await say(`MAIL FROM:<${user}>`, 250, 'sender');
  await say(`RCPT TO:<${to}>`, 250, 'recipient');
  await say('DATA', 354, 'data');
  await say(body + '\r\n.', 250, 'message');
  await writer.write(enc.encode('QUIT\r\n')).catch(() => {});
}

function message(from, to, subject, text) {
  return [
    `From: GRY 100L uploads <${from}>`,
    `To: <${to}>`,
    `Subject: ${subject.replace(/[^\x20-\x7e]+/g, ' ').slice(0, 150)}`,
    `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${crypto.randomUUID()}@gry100-uploads>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(text).replace(/.{76}/g, '$&\r\n'),
  ].join('\r\n');
}

function b64(s) {
  let bin = '';
  for (const c of new TextEncoder().encode(s)) bin += String.fromCharCode(c);
  return btoa(bin);
}
