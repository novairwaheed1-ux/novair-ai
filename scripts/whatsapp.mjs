import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';
import http from 'node:http';

let sock = null, selfJid = null;
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('.wa-auth');
  sock = makeWASocket({ auth: state, printQRInTerminal: false, logger: (await import('pino')).default({ level: 'silent' }) });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', ({ connection, qr, lastDisconnect }) => {
    if (qr) { console.log('امسح الكود ده من واتساب: الإعدادات ← الأجهزة المرتبطة ← ربط جهاز'); qrcode.generate(qr, { small: true }); }
    if (connection === 'open') { selfJid = sock.user.id.split(':')[0] + '@s.whatsapp.net'; console.log('واتساب اتصل، هبعت على', selfJid); }
    if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start();
  });
}
await start();
http.createServer(async (req, res) => {
  let body = ''; for await (const c of req) body += c;
  try {
    const { text, to } = JSON.parse(body || '{}');
    if (!sock || !selfJid) throw new Error('whatsapp not connected');
    await sock.sendMessage(to || selfJid, { text: String(text || '') });
    res.end(JSON.stringify({ ok: true }));
  } catch (e) { res.statusCode = 500; res.end(JSON.stringify({ ok: false, error: String(e) })); }
}).listen(47720, '127.0.0.1', () => console.log('whatsapp bridge on 47720'));
