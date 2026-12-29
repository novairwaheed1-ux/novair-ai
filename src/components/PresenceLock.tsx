import { useEffect, useRef } from 'react';
export function PresenceLock({ onLock }: { onLock: () => void }) {
  const lockRef = useRef(onLock); lockRef.current = onLock;
  useEffect(() => {
    let stream: MediaStream | null = null, timer = 0, goneSince = 0, alive = true;
    const video = document.createElement('video'); video.muted = true;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
        video.srcObject = stream; await video.play();
        const FD = (window as any).FaceDetector;
        const detector = FD ? new FD({ fastMode: true }) : null;
        const canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 48;
        const ctx = canvas.getContext('2d')!;
        let prev: Uint8ClampedArray | null = null;
        timer = window.setInterval(async () => {
          if (!alive) return;
          let present = false;
          if (detector) { try { present = (await detector.detect(video)).length > 0; } catch {} }
          else {
            ctx.drawImage(video, 0, 0, 64, 48);
            const cur = ctx.getImageData(0, 0, 64, 48).data;
            if (prev) { let diff = 0; for (let i = 0; i < cur.length; i += 16) diff += Math.abs(cur[i] - prev[i]); present = diff > 800; }
            prev = cur;
          }
          if (present) goneSince = 0;
          else { if (!goneSince) goneSince = Date.now(); if (Date.now() - goneSince > 12000) lockRef.current(); }
        }, 1500);
      } catch {}
    })();
    return () => { alive = false; clearInterval(timer); stream?.getTracks().forEach(t => t.stop()); };
  }, []);
  return null;
}
