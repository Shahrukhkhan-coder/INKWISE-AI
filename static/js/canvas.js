// Handwriting canvas: Pointer Events, smooth strokes, undo, replay. Strokes are kept as data so undo never clears everything.
const SIZE = 448, LINE = 30, INK = '#111111', PAPER = '#ffffff';
const strokes = [];
let cv = null, ctx = null, cur = null, replaying = false, onChange = () => {};

const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
function paintBase() { ctx.fillStyle = PAPER; ctx.fillRect(0, 0, SIZE, SIZE); }
function dot(p) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p[0], p[1], LINE / 2, 0, Math.PI * 2); ctx.fill(); }
function paintStroke(s) {
  if (s.length === 1) return dot(s[0]);
  ctx.beginPath(); ctx.moveTo(...s[0]);
  for (let i = 1; i < s.length - 1; i++) { const m = mid(s[i], s[i + 1]); ctx.quadraticCurveTo(s[i][0], s[i][1], m[0], m[1]); }
  ctx.lineTo(...s[s.length - 1]); ctx.stroke();
}
function repaint() { paintBase(); ctx.strokeStyle = INK; ctx.lineWidth = LINE; ctx.lineCap = ctx.lineJoin = 'round'; strokes.forEach(paintStroke); }
const point = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * SIZE / r.width, (e.clientY - r.top) * SIZE / r.height]; };

export function initCanvas(changeCb) {
  if (cv) return; onChange = changeCb;
  cv = document.createElement('canvas'); cv.width = cv.height = SIZE; cv.className = 'draw';
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Handwriting canvas. Draw one character with a mouse, finger or pen.');
  ctx = cv.getContext('2d'); repaint();
  cv.addEventListener('pointerdown', e => {
    if (replaying || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = [point(e)]; dot(cur[0]);
  });
  cv.addEventListener('pointermove', e => {
    if (!cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) {
      const p = point(ev), last = cur[cur.length - 1];
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 1.5) continue;
      ctx.strokeStyle = INK; ctx.lineWidth = LINE; ctx.lineCap = ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); cur.push(p);
    }
  });
  const end = () => { if (!cur) return; strokes.push(cur); cur = null; repaint(); onChange('draw'); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
}
export const mountCanvas = slot => slot.append(cv);
export const hasInk = () => strokes.length > 0;
export const strokeCount = () => strokes.length;
export const isReplaying = () => replaying;
export const toDataURL = () => cv.toDataURL('image/png'); // opaque white paper, dark ink: the backend inverts it itself
export function clearCanvas() { if (replaying) return; strokes.length = 0; repaint(); onChange('edit'); }
export function undoStroke() { if (replaying || !strokes.length) return; strokes.pop(); repaint(); onChange('edit'); }
export async function replay() {
  if (replaying || !strokes.length) return;
  replaying = true; const snap = strokes.map(s => s.slice()); paintBase();
  ctx.strokeStyle = INK; ctx.lineWidth = LINE; ctx.lineCap = ctx.lineJoin = 'round';
  for (const s of snap) {
    if (s.length === 1) dot(s[0]);
    for (let i = 1; i < s.length; i++) {
      ctx.beginPath(); ctx.moveTo(...s[i - 1]); ctx.lineTo(...s[i]); ctx.stroke();
      if (i % 2 === 0) await new Promise(r => requestAnimationFrame(r));
    }
    await new Promise(r => setTimeout(r, 90));
  }
  replaying = false; repaint(); onChange('edit');
}
