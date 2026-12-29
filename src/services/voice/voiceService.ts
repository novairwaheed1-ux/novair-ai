export interface VoiceCapabilities {
  sttSupported: boolean;
  ttsSupported: boolean;
  engineLabel: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function detectVoiceCapabilities(): VoiceCapabilities {
  const sttSupported = getSpeechRecognitionCtor() !== null;
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

  return {
    sttSupported,
    ttsSupported,
    engineLabel: isTauri
      ? 'macOS WebKit Speech + Native Rust Audio Hook'
      : sttSupported || ttsSupported
        ? 'Web Speech API (Browser)'
        : 'Unavailable in current browser',
  };
}

export function listSpeechVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

let currentAudio: HTMLAudioElement | null = null;

export function speakText(
  text: string,
  opts?: { rate?: number; voiceName?: string; language?: string; onStart?: () => void; onEnd?: () => void },
): boolean {
  return false; // muted: Novair AI stays silent
  const isArabic = (opts?.language ?? 'ar').startsWith('ar');
  const clean = text
    .replace(/```[\s\S]*?```/g, isArabic ? ' تم تخطي مقطع الكود. ' : ' Code block omitted. ')
    .replace(/[#*_`>]/g, '')
    .trim()
    .slice(0, 1200);
  if (!clean) return false;
  stopSpeaking();
  fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: clean, voice: isArabic ? 'ar-EG-ShakirNeural' : 'en-US-AndrewNeural' }),
  })
    .then((r) => { if (!r.ok) throw new Error('tts failed'); return r.blob(); })
    .then((blob) => {
      const audio = new Audio(URL.createObjectURL(blob));
      currentAudio = audio;
      audio.onplay = () => opts?.onStart?.();
      audio.onended = () => opts?.onEnd?.();
      audio.onerror = () => opts?.onEnd?.();
      return audio.play();
    })
    .catch(() => {
      if (!('speechSynthesis' in window)) { opts?.onEnd?.(); return; }
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = isArabic ? 'ar-EG' : 'en-US';
      u.rate = opts?.rate ?? 1.0;
      u.onend = () => opts?.onEnd?.();
      window.speechSynthesis.speak(u);
    });
  return true;
}

export function stopSpeaking(): void {
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function createVoiceRecognizer(opts: {
  lang?: string; continuous?: boolean;
  onTranscript: (text: string, isFinal: boolean) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): { start: () => void; stop: () => void } | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  const targetLang = opts.lang || 'ar-EG';
  const isArabic = targetLang.startsWith('ar');
  recognition.lang = targetLang;
  recognition.continuous = opts.continuous ?? true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let combined = '';
    let hasFinal = false;
    for (let i = 0; i < event.results.length; i++) {
      const res = event.results[i];
      combined += res[0]?.transcript ?? '';
      if (res.isFinal) hasFinal = true;
    }
    opts.onTranscript(combined.trim(), hasFinal);
  };

  recognition.onerror = (ev) => {
    const msg =
      ev.error === 'not-allowed'
        ? isArabic
          ? 'تم رفض إذن الميكروفون. يرجى السماح بالوصول للميكروفون من إعدادات المتصفح أو النظام.'
          : 'Microphone permission denied. Allow microphone access in browser or macOS System Settings.'
        : ev.error === 'no-speech'
          ? isArabic
            ? 'لم يتم اكتشاف صوت.'
            : 'No speech detected.'
          : isArabic
            ? `خطأ في التعرف على الصوت: ${ev.error}`
            : `Speech recognition error: ${ev.error}`;
    opts.onError(msg);
  };

  recognition.onend = () => {
    opts.onEnd();
  };

  return {
    start: () => recognition.start(),
    stop: () => recognition.stop(),
  };
}
