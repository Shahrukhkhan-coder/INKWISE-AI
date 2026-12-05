// The only module that talks to the FastAPI backend. Set window.INKWISE_API_BASE to use another host.
import { CLASS_LABELS } from './labels.js';
export const API_BASE = window.INKWISE_API_BASE = 'http://127.0.0.1:8000';

async function request(path, opts) {
  let r;
  try { r = await fetch(API_BASE + path, opts); }
  catch { throw { kind: 'network', message: 'Cannot reach the backend. Check that the FastAPI server is running, then try again. Your drawing and image are kept.' }; }
  let body = null; try { body = await r.json(); } catch { /* non-JSON body */ }
  if (r.status === 422) {
    const d = body && Array.isArray(body.detail) ? body.detail.map(x => x.msg).join('; ') : '';
    throw { kind: 'validation', message: `The backend could not read this image. Try a different PNG or JPEG.${d ? ' (' + d + ')' : ''}` };
  }
  if (!r.ok) throw { kind: 'server', message: typeof body === 'string' ? body : (body && (body.error || body.detail)) || `The backend returned an error (HTTP ${r.status}).` };
  return body;
}
export const getHealth = () => request('/health');

// body.image is a PNG/JPEG data URL; the backend does all preprocessing (invert, crop, 28x28, orientation).
export async function predictEmnist(image) {
  const b = await request('/Predict_emnist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image }) });
  const ok = b && Number.isInteger(b.Class_Index) && b.Class_Index >= 0 && b.Class_Index < CLASS_LABELS.length
    && typeof b.Character === 'string' && typeof b.Confidence === 'number' && b.Confidence >= 0 && b.Confidence <= 1;
  if (!ok || CLASS_LABELS[b.Class_Index] !== b.Character) throw { kind: 'unexpected', message: 'Unexpected response from the backend: expected Class_Index (0–61), a matching Character and a Confidence between 0 and 1.' };
  return { classIndex: b.Class_Index, character: b.Character, confidence: b.Confidence };
}
