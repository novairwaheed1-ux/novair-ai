import { useState } from 'react';

const KEY = 'jarvis-credential-id';
const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export function FingerprintLock({ onUnlock }: { onUnlock: () => void }) {
  const [msg, setMsg] = useState(localStorage.getItem(KEY) ? 'حط صباعك على البصمة' : 'أول مرة، سجل بصمتك');
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const saved = localStorage.getItem(KEY);
      if (!saved) {
        const cred = await navigator.credentials.create({
          publicKey: {
            challenge: crypto.getRandomValues(new Uint8Array(32)),
            rp: { name: 'Novair AI' },
            user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'novair', displayName: 'Novair' },
            pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
            authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
            timeout: 60000,
          },
        }) as PublicKeyCredential;
        localStorage.setItem(KEY, b64(cred.rawId));
      } else {
        await navigator.credentials.get({
          publicKey: {
            challenge: crypto.getRandomValues(new Uint8Array(32)),
            allowCredentials: [{ type: 'public-key', id: unb64(saved) }],
            userVerification: 'required',
            timeout: 60000,
          },
        });
      }
      setOk(true); setMsg('أهلاً بيك');
      setTimeout(onUnlock, 700);
    } catch {
      setMsg('البصمة متعرفتش، حاول تاني');
    } finally { setBusy(false); }
  }

  return (
    <div dir="rtl" className="flex h-screen w-screen flex-col items-center justify-center gap-6 bg-black text-white">
      <style>{`@keyframes pop { 0% { transform: scale(.7); opacity: 0 } 60% { transform: scale(1.12) } 100% { transform: scale(1); opacity: 1 } }`}</style>
      <button onClick={run} disabled={busy} className="flex h-36 w-36 items-center justify-center rounded-full border-2 transition active:scale-95"
        style={{ borderColor: ok ? '#30d158' : 'rgba(255,255,255,.35)', boxShadow: ok ? '0 0 60px rgba(48,209,88,.5)' : '0 0 40px rgba(255,255,255,.08)' }}>
        <span style={{ fontSize: 72, lineHeight: 1, animation: ok ? 'pop .4s ease-out' : undefined }}>{ok ? '✓' : '◎'}</span>
      </button>
      <div className="text-center">
        <div className="text-2xl font-semibold tracking-widest">Novair AI</div>
        <div className="mt-1 text-sm text-white/60">{msg}</div>
      </div>
      <button onClick={run} disabled={busy} className="rounded-full bg-white px-8 py-3 font-semibold text-black active:scale-95 transition disabled:opacity-50">
        {localStorage.getItem(KEY) ? 'افتح بالبصمة' : 'سجل بصمتي'}
      </button>
    </div>
  );
}
