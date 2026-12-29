import { useEffect, useRef, useState } from 'react';
import { speakText, stopSpeaking } from '../services/voice/voiceService';
declare const Hands: any, Camera: any;
export function HandControl() {
  const [label, setLabel] = useState('');
  const lastRef = useRef(0);
  useEffect(() => {
    let camera: any = null, alive = true;
    const load = (src: string) => new Promise<void>((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = () => res(); s.onerror = () => rej(); document.head.appendChild(s); });
    (async () => {
      try {
        await load('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
        await load('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');
        const video = document.createElement('video');
        const hands = new Hands({ locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}` });
        hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.6 });
        hands.onResults((r: any) => {
          const lm = r.multiHandLandmarks?.[0]; if (!lm || Date.now() - lastRef.current < 2500) return;
          const up = [8, 12, 16, 20].filter(i => lm[i].y < lm[i - 2].y).length;
          const thumbUp = lm[4].y < lm[3].y && lm[4].y < lm[8].y;
          if (up === 4) { lastRef.current = Date.now(); setLabel('✋ وقفت'); stopSpeaking(); }
          else if (thumbUp && up === 0) { lastRef.current = Date.now(); setLabel('👍 تمام'); speakText('تمام', { language: 'ar' }); }
          else if (up === 2) { lastRef.current = Date.now(); window.dispatchEvent(new Event('novair-peace')); }
        });
        camera = new Camera(video, { onFrame: async () => { if (alive) await hands.send({ image: video }); }, width: 320, height: 240 });
        camera.start();
      } catch {}
    })();
    return () => { alive = false; camera?.stop(); };
  }, []);
  return label ? <div className="fixed bottom-20 left-5 z-50 rounded-full bg-black/70 px-4 py-2 text-white">{label}</div> : null;
}
