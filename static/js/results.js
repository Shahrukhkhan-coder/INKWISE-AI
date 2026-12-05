// Result panel states (empty / loading / error / result), confidence gauge, and summary download.
import { S, esc, ic, toast } from './state.js';
import { categoryOf } from './labels.js';

const MSGS = ['Preparing character image…', 'Sending image to recognition engine…', 'Processing handwriting features…', 'Preparing prediction result…'];
export const loadingMessages = MSGS;
const SRC = { draw: 'Drawing canvas', upload: 'Uploaded image' };

function gauge(p) {
  const r = 52, c = 2 * Math.PI * r, t = (p * 100).toFixed(1) + '%';
  return `<svg class="gauge" viewBox="0 0 140 140" role="img" aria-label="Model confidence ${t}"><circle class="gbg" cx="70" cy="70" r="${r}"/><circle class="gfg" cx="70" cy="70" r="${r}" transform="rotate(-90 70 70)" style="stroke-dasharray:${c * p} ${c}"/><text x="70" y="74" text-anchor="middle" class="gnum">${t}</text><text x="70" y="92" text-anchor="middle" class="glab">confidence</text></svg>`;
}
export function resultPanel() {
  const head = '<div class="ph"><h2 class="serif">Recognition Result</h2></div>';
  if (S.busy) return `<section class="panel res" aria-live="polite">${head}<div class="state"><div class="ring"></div><b id="lm">${MSGS[S.msg % 4]}</b><span class="note">Waiting for the model to respond.</span></div></section>`;
  if (S.error) return `<section class="panel res" aria-live="polite">${head}<div class="alert" role="alert">${ic('alert')}<div>${esc(S.error)}</div></div>${S.result ? '<p class="note">Showing no new result. Your last successful result is still in the activity list.</p>' : ''}</section>`;
  const r = S.result;
  if (!r) return `<section class="panel res">${head}<div class="state empty"><svg viewBox="0 0 120 80" aria-hidden="true"><path d="M22 58c10-2 14-14 18-34 4 20 8 32 18 34M28 46h26" fill="none" stroke="#B9C9C1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M78 24c8 0 14 6 14 14s-6 14-14 14" fill="none" stroke="#DDEFE6" stroke-width="5" stroke-linecap="round"/></svg><b>Your recognition result will appear here.</b><span class="note">Draw or upload one character, then choose Recognize Character.</span></div></section>`;
  return `<section class="panel res" aria-live="polite">${head}<div class="rbody"><div class="glyph" aria-label="Predicted character ${esc(r.character)}">${esc(r.character)}</div>${gauge(r.confidence)}</div>
  <p class="note">Confidence is the model's own score for this prediction. It is not a guarantee that the character is correct.</p>
  <dl class="facts"><div><dt>Predicted character</dt><dd>${esc(r.character)}</dd></div><div><dt>Class index</dt><dd>${r.classIndex}</dd></div><div><dt>Category</dt><dd>${categoryOf(r.character)}</dd></div><div><dt>Model confidence</dt><dd>${(r.confidence * 100).toFixed(1)}%</dd></div><div><dt>Input source</dt><dd>${SRC[r.source]}</dd></div></dl>
  <div class="row"><button type="button" class="btn p" data-a="again">${ic('rotate')}Recognize Another Character</button><button type="button" class="btn" data-a="clearall">${ic('eraser')}Clear Workspace</button><button type="button" class="btn" data-a="download">${ic('download')}Download Result Summary</button></div></section>`;
}
export function downloadSummary() {
  const r = S.result; if (!r) return;
  const lines = ['INKWISE AI — Recognition Result', '', `Date: ${r.at.toLocaleString()}`, `Predicted character: ${r.character}`, `Class index: ${r.classIndex}`, `Category: ${categoryOf(r.character)}`, `Model confidence: ${(r.confidence * 100).toFixed(1)}% (the model's own score, not a guarantee of correctness)`, `Input source: ${SRC[r.source]}`, '', 'The model recognizes one handwritten character per image (digits 0–9, letters A–Z, a–z).'];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
  a.download = `inkwise-result-${r.character.charCodeAt(0)}-${r.at.toISOString().slice(0, 10)}.txt`; a.click(); URL.revokeObjectURL(a.href);
  toast('Result summary downloaded.', 'ok');
}
