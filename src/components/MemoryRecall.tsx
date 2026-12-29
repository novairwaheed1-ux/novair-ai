import { useEffect } from 'react';
import { speakText } from '../services/voice/voiceService';
export function MemoryRecall() {
  useEffect(() => {
    try {
      const raw = localStorage.getItem('jarvis-memory');
      const last = localStorage.getItem('jarvis-last-seen');
      localStorage.setItem('jarvis-last-seen', String(Date.now()));
      if (!raw || !last || Date.now() - Number(last) < 30 * 60 * 1000) return;
      const mem = JSON.parse(raw) as { topic: string; at: number };
      const t = setTimeout(() => speakText(`أهلاً بيك. آخر مرة كنت شغال على: ${mem.topic}. نكمل؟`, { language: 'ar' }), 1500);
      return () => clearTimeout(t);
    } catch {}
  }, []);
  return null;
}
