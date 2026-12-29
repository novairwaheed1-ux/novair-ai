import { useEffect, useRef, useState } from 'react';
import { createVoiceRecognizer } from '../services/voice/voiceService';

const WAKE_RE = /^(done|dun|don|dawn|\u062f\u0627\u0646|\u062f\u0648\u0646|\u062f\u0646|\u062a\u0645|\u062c\u0627\u0631\u0641(\u0633|\u064a\u0633)?)\b/i;
const norm = (s: string) => s.replace(/[\u064B-\u0652]/g, '').replace(/إ|أ|آ/g, 'ا').trim();

export function WakeWord({ onCommand }: { onCommand: (text: string) => void }) {
  const [armed, setArmed] = useState(false);
  const [heard, setHeard] = useState('');
  const [err, setErr] = useState('');
  const armedRef = useRef(false);
  const lastRef = useRef('');
  const cmdRef = useRef(onCommand);
  cmdRef.current = onCommand;

  useEffect(() => {
    let alive = true;
    let rec: ReturnType<typeof createVoiceRecognizer> = null;
    const start = () => {
      if (!alive) return;
      rec = createVoiceRecognizer({ continuous: false,
        onTranscript: (raw, isFinal) => {
          const text = norm(raw);
          setHeard(text);
          if (!text || text === lastRef.current) return;
          const m = text.match(WAKE_RE);
          if (armedRef.current) {
            if (!isFinal) return;
            armedRef.current = false; setArmed(false);
            lastRef.current = text;
            cmdRef.current(m ? text.slice((m.index ?? 0) + m[0].length).trim() || text : text);
            return;
          }
          if (!m) return;
          const rest = text.slice((m.index ?? 0) + m[0].length).replace(/^[،,.\s]+/, '').trim();
          if (!isFinal) { setArmed(true); return; }
          lastRef.current = text;
          if (rest.length > 2) cmdRef.current(rest);
          else { armedRef.current = true; setArmed(true); }
        },
        onError: (msg) => { if (!msg.includes('لم يتم اكتشاف')) setErr(msg); },
        onEnd: () => { if (alive) setTimeout(start, 50); },
      });
      try { rec?.start(); } catch {}
    };
    const onPeace = () => { if (armedRef.current) return; armedRef.current = true; setArmed(true); start(); };
    window.addEventListener('novair-peace', onPeace);
    return () => { alive = false; rec?.stop(); window.removeEventListener('novair-peace', onPeace); };
  }, []);

  return (
    <div dir="rtl" className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm text-white backdrop-blur">
      <span className={`h-2.5 w-2.5 rounded-full ${armed ? 'bg-green-400 animate-ping' : 'bg-white/40 animate-pulse'}`} />
      {err || (armed ? 'أنا نوفير ٢ سامعك' : 'اعمل ✌ وكلمني')}
    </div>
  );
}
