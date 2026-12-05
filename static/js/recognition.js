// Orchestrates one recognition: pick the source image, call the API, update session state.
import { S, hooks } from './state.js';
import { hasInk, toDataURL } from './canvas.js';
import { predictEmnist } from './api.js';
import { categoryOf } from './labels.js';
import { toast } from './state.js';
import { loadingMessages } from './results.js';

export async function recognize() {
  if (S.busy) return;
  let image;
  if (S.source === 'draw') { if (!hasInk()) return fail('Nothing to recognize yet. Draw one character on the canvas first.'); image = toDataURL(); }
  else { if (!S.upload) return fail('No image selected. Upload a PNG or JPEG of one handwritten character.'); image = S.upload.dataUrl; }
  if (S.health && S.health !== 'down' && S.health.model_loaded === false) return fail('The recognition model is unavailable on the backend.');
  const source = S.source;
  S.attempts++; S.busy = true; S.error = ''; S.msg = 0; hooks.refresh();
  const tick = setInterval(() => { S.msg++; const e = document.getElementById('lm'); if (e) e.textContent = loadingMessages[S.msg % 4]; }, 1100);
  try {
    const p = await predictEmnist(image);
    S.result = { ...p, source, image, at: new Date() }; S.successes++;
    S.history.unshift({ n: S.successes, character: p.character, category: categoryOf(p.character), confidence: p.confidence, source, at: S.result.at });
    toast(`Recognized “${p.character}”.`, 'ok');
  } catch (e) { S.error = e.message || 'Something went wrong.'; toast(S.error, 'bad'); }
  finally { clearInterval(tick); S.busy = false; hooks.refresh(); }
}
function fail(msg) { S.error = msg; toast(msg, 'bad'); hooks.refresh(); }
