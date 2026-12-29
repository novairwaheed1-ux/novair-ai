import { execSync } from 'node:child_process';
import fs from 'node:fs';
for (let attempt = 1; attempt <= 3; attempt++) {
  let err = '';
  try { execSync('npx tsc --noEmit', { encoding: 'utf8' }); console.log('الكود سليم'); process.exit(0); }
  catch (e) { err = (e.stdout || '') + (e.stderr || ''); }
  console.log(`محاولة ${attempt}:\n${err.slice(0, 1500)}`);
  const m = err.match(/^([^\s(]+\.tsx?)\(/m);
  if (!m || !fs.existsSync(m[1])) { console.log('مش عارف أحدد الملف'); process.exit(1); }
  const file = m[1], code = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file + '.bak', code);
  const r = await fetch('http://127.0.0.1:11434/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'qwen3-coder:30b', stream: false, messages: [
      { role: 'system', content: 'Fix the TypeScript error. Reply with the complete corrected file only, no explanation, no markdown fences.' },
      { role: 'user', content: `Error:\n${err.slice(0, 3000)}\n\nFile ${file}:\n${code}` }] }) });
  const data = await r.json();
  const fixed = (data.message?.content || '').replace(/^```\w*\n?|```$/g, '').trim();
  if (fixed.length < 50) { console.log('الموديل مردش بملف'); process.exit(1); }
  fs.writeFileSync(file, fixed);
  console.log('صلحت', file);
}
console.log('لسه في أخطاء بعد 3 محاولات');
