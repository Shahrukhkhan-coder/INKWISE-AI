// Page content: marketing home, overview, recognition studio, model information.
import { S, ic, esc } from './state.js';
import { hasInk, strokeCount } from './canvas.js';
import { resultPanel } from './results.js';
import { CLASS_LABELS } from './labels.js';

export function healthInfo() {
  const h = S.health;
  if (!h) return { c: 'wait', b: 'Checking…', m: 'Checking…', mc: 'wait' };
  if (h === 'down') return { c: 'bad', b: 'Unavailable', m: 'Unknown', mc: 'wait' };
  return { c: h.Status === 'OK' ? 'ok' : 'wn', b: h.Status === 'OK' ? 'Connected' : String(h.Status), m: h.model_loaded ? 'Model ready' : 'Model unavailable', mc: h.model_loaded ? 'ok' : 'bad' };
}
export const statusPills = () => { const h = healthInfo(); return `<span class="pill"><i class="dot ${h.c}"></i>Backend ${h.b.toLowerCase()}</span><span class="pill"><i class="dot ${h.mc}"></i>${h.m}</span>`; };
const link = (href, t, cls = '', icon = 'arrow-right') => `<a class="btn ${cls}" href="${href}">${t}${icon ? ic(icon) : ''}</a>`;

/* ---------- marketing ---------- */
const glyph = '<path d="M62 196 112 56l50 140M80 146h64" fill="none" stroke="#202B28" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>';
const preview = () => `<div class="browser"><div class="bbar"><i></i><i></i><i></i><span>inkwise.ai / studio · sample layout</span></div><div class="bgrid">
  <div class="pn cvp fl1"><div class="pt">Handwriting canvas</div><div class="mcv"><svg viewBox="0 0 224 224" aria-hidden="true"><rect x="22" y="22" width="180" height="180" rx="10" fill="none" stroke="#E4E8E5" stroke-dasharray="4 5"/>${glyph}</svg></div><div class="tb"><span>Clear</span><span>Undo</span><span>Redraw</span><b>Predict</b></div></div>
  <div class="pn rs fl2"><div class="pt">Recognition result</div><div class="gl">A</div><div class="cbar"><i></i></div><small>Sample layout. Your real result appears in the studio.</small></div>
  <div class="pn ct fl3"><div class="pt">Character set</div><div class="pills"><span class="pm">Digits</span><span class="pl">Uppercase</span><span class="pg">Lowercase</span></div></div>
  <div class="pn fw fl1"><div class="pt">Workflow</div><ol><li>Draw or upload</li><li>Backend preprocessing</li><li>CNN prediction</li></ol></div></div></div>`;

export const homePage = () => `<section class="hero" id="platform"><div class="hl"><span class="badge">✦ AI-POWERED HANDWRITING RECOGNITION</span>
  <h1 class="serif">From Handwritten <span>Strokes</span> to Intelligent <span>Recognition.</span></h1>
  <p class="lead">Discover a smarter way to recognize handwritten characters. Draw a digit or letter, upload an image, and let our trained AI model interpret the character in seconds.</p>
  <div class="row"><a class="btn p lg" href="#/recognize">Try the AI Workspace ${ic('arrow-right')}</a><button type="button" class="btn lg" data-scroll="how">Explore How It Works</button></div>
  <ul class="points"><li>${ic('layers')}62 Character Classes</li><li>${ic('pen')}Draw or Upload</li><li>${ic('sparkle')}AI-Powered Recognition</li></ul></div><div class="hr">${preview()}</div></section>
  <section class="sect" id="features"><h2 class="serif">Intelligence Behind Every Character.</h2><div class="g3">
  <article class="fcard"><span class="si">${ic('pen')}</span><h3 class="serif">Draw to Recognize</h3><p>Write a digit or letter directly on the interactive drawing canvas and submit it for AI recognition.</p></article>
  <article class="fcard lav"><span class="si">${ic('upload')}</span><h3 class="serif">Upload to Analyze</h3><p>Upload an image containing a single handwritten character and let the model process it.</p></article>
  <article class="fcard mint"><span class="si">${ic('sparkle')}</span><h3 class="serif">Instant AI Insights</h3><p>View the predicted character, its class index, and the confidence returned by the trained model.</p></article></div></section>
  <section class="sect" id="how"><h2 class="serif">How It Works</h2><div class="g4">${steps()}</div></section>
  <section class="sect"><div class="aboutm"><div><h2 class="serif">Sixty-two characters, one at a time.</h2><p>The model knows digits 0–9, uppercase A–Z and lowercase a–z. Browse every class it can predict.</p>${link('#/explorer', 'Open Character Explorer', 'p')}</div><div class="mini">${['0', '7', 'A', 'g', 'Q', '5', 'k', 'M'].map(c => `<span>${c}</span>`).join('')}</div></div></section>
  <section class="sect" id="about"><div class="abt"><div><div class="eyebrow">About</div><h2 class="serif">A focused tool, honestly described.</h2></div><div><p>INKWISE AI predicts exactly one handwritten character per image using a convolutional neural network trained on the EMNIST ByClass dataset. It does not read words or sentences, and its confidence is a model score, not a guarantee.</p>${link('#/model', 'Read the model information', '', 'arrow-right')}</div></div></section>`;

const steps = () => [['pen', 'Draw or upload', 'Write one character on the canvas, or upload a PNG or JPEG.'], ['layers', 'Backend preprocessing', 'The server inverts, crops, centers and resizes it to 28 × 28.'], ['cpu', 'CNN prediction', 'The trained network scores all 62 classes.'], ['sparkle', 'Review the result', 'See the character, class index and model confidence.']]
  .map((s, i) => `<div class="step"><span class="n">0${i + 1}</span>${ic(s[0])}<h3>${s[1]}</h3><p>${s[2]}</p></div>`).join('');

/* ---------- overview ---------- */
export function overviewPage() {
  const h = healthInfo();
  const kpi = (l, v, s, dot) => `<div class="kpi"><span class="kl">${l}</span><b class="kv2">${dot ? `<i class="dot ${dot}"></i>` : ''}${v}</b><small>${s}</small></div>`;
  return `<header class="phead row-h"><div><h1 class="serif">Your handwriting workspace.</h1><p class="note">Draw or upload one character, get the model's prediction, and explore the classes it knows.</p></div><div class="row nm">${link('#/recognize', 'Open Recognize', 'p sm', 'pen')}</div></header>
  <div class="kpis">${kpi('Supported classes', String(CLASS_LABELS.length), 'Digits, uppercase, lowercase')}${kpi('Input methods', '02', 'Drawing canvas and image upload')}${kpi('Backend', h.b, h.m, h.c)}</div>
  <section class="panel"><h2 class="ph">How it works</h2><div class="g4 in">${steps()}</div></section>
  <div class="g3 sc">${[['recognize', 'pen', 'Recognize', 'Draw or upload a character.'], ['explorer', 'grid', 'Character Explorer', 'Browse all 62 classes.'], ['model', 'cpu', 'Model Information', 'Architecture and preprocessing.']].map(c => `<a class="short" href="#/${c[0]}"><span class="si">${ic(c[1])}</span><span><b>${c[2]}</b><small>${c[3]}</small></span>${ic('arrow-right')}</a>`).join('')}</div>`;
}

/* ---------- recognition studio ---------- */
function uploadPanel() {
  const u = S.upload;
  const body = u
    ? `<div class="upv"><img src="${u.dataUrl}" alt="Uploaded character preview"><div class="upi"><b title="${esc(u.name)}">${esc(u.name)}</b><span class="note">${u.type.replace('image/', '').toUpperCase()} · ${u.w}×${u.h}px · ${(u.size / 1024).toFixed(0)} KB</span><div class="row"><button type="button" class="btn sm" data-a="browse">${ic('rotate')}Replace Image</button><button type="button" class="btn sm" data-a="removeup">${ic('trash')}Remove Image</button></div></div></div>`
    : `<button type="button" class="drop" data-a="browse">${ic('upload')}<b>Drag and drop an image here</b><span>or <u>Browse Files</u> · PNG or JPEG, one character, up to 5 MB</span></button>`;
  return `<section class="panel"><h2 class="ph">Upload a Handwritten Character</h2>${body}<input type="file" id="file" accept="image/png,image/jpeg" hidden>${S.uploadError ? `<div class="alert sm" role="alert">${ic('alert')}<div>${esc(S.uploadError)}</div></div>` : ''}</section>`;
}
function controlPanel() {
  const h = healthInfo(), canD = hasInk(), canU = !!S.upload;
  const chip = (k, l, ok) => `<button type="button" class="schip ${S.source === k ? 'on' : ''}" data-source="${k}" aria-pressed="${S.source === k}" ${ok ? '' : 'disabled'}>${l}</button>`;
  const row = (l, v) => `<div class="mrow"><span>${l}</span><b>${v}</b></div>`;
  return `<section class="panel"><h2 class="ph">Recognition Controls</h2><div class="mrow"><span>Input source</span><div class="schips">${chip('draw', 'Drawing Canvas', true)}${chip('upload', 'Uploaded Image', canU)}</div></div>
  ${row('Recognition type', 'Single Character Recognition')}${row('Supported classes', '62 Classes')}${row('Model status', `<span data-ms><i class="dot ${h.mc}"></i>${h.m}</span>`)}
  <button type="button" class="btn p lg full" data-a="recognize" ${S.busy ? 'disabled' : ''}>Recognize Character ${ic('arrow-right')}</button>
  ${S.source === 'draw' && !canD ? '<p class="note">The canvas is empty.</p>' : ''}</section>`;
}
function lowerPanels() {
  const h = healthInfo(), last = S.history[0];
  const list = S.history.length ? `<ol class="act">${S.history.slice(0, 8).map(e => `<li><span class="ch">${esc(e.character)}</span><span><b>${e.category}</b><small>#${e.n} · ${e.source === 'draw' ? 'Drawing' : 'Upload'} · ${e.at.toLocaleTimeString()}</small></span><em>${(e.confidence * 100).toFixed(1)}%</em></li>`).join('')}</ol>` : '<p class="note empt">No recognitions yet in this session.</p>';
  const row = (l, v) => `<div class="mrow"><span>${l}</span><b>${v}</b></div>`;
  return `<div class="g2"><section class="panel"><h2 class="ph">Recognition Activity</h2><p class="note">Local session history. It is kept in this browser tab only and is not stored on a server.</p>${list}</section>
  <section class="panel"><h2 class="ph">Recognition Insights</h2><p class="note">Calculated from this session's activity.</p>${row('Recognition attempts', S.attempts)}${row('Successful responses', S.successes)}${row('Most recent character', last ? esc(last.character) : '—')}${row('Model status', `<span data-ms><i class="dot ${h.mc}"></i>${h.m}</span>`)}</section></div>`;
}
export function studioPage() {
  const n = strokeCount(), has = hasInk();
  return `<header class="phead"><div class="eyebrow">Recognize</div><h1 class="serif">Handwriting Recognition Studio</h1><p class="note">Draw or upload a handwritten character to discover what the AI sees.</p><div class="row sp0" data-st>${statusPills()}</div></header>
  <div class="studio"><div class="col1"><section class="panel"><div class="phd"><h2 class="ph">Drawing Canvas</h2><span class="note">Supported: 0–9, A–Z, a–z.</span></div>
    <div class="cwrap"><div id="cslot" class="cslot"></div><div class="guide" aria-hidden="true"></div></div><p class="note c">Write one clear character inside the canvas.</p>
    <div class="tools"><button type="button" class="btn sm" data-a="clear" ${has ? '' : 'disabled'}>${ic('eraser')}Clear Canvas</button><button type="button" class="btn sm" data-a="undo" ${has ? '' : 'disabled'}>${ic('undo')}Undo Last Stroke</button><button type="button" class="btn sm" data-a="redraw" ${has ? '' : 'disabled'}>${ic('play')}Redraw</button><button type="button" class="btn p sm" data-a="recognize" ${S.busy ? 'disabled' : ''}>${ic('sparkle')}Predict Character</button></div>
    ${n ? `<p class="note">${n} stroke${n === 1 ? '' : 's'}</p>` : ''}</section>${uploadPanel()}</div>
  <div class="col2">${controlPanel()}${resultPanel()}</div></div>${lowerPanels()}`;
}

/* ---------- model information ---------- */
export function modelPage() {
  const L = [['Input', '28 × 28 × 1', 'Grayscale image'], ['Conv2D', '32 filters · 3×3', 'ReLU · same padding'], ['MaxPooling', '2 × 2', '→ 14 × 14 × 32'], ['Conv2D', '64 filters · 3×3', 'ReLU · same padding'], ['MaxPooling', '2 × 2', '→ 7 × 7 × 64'], ['Flatten', '3,136 values', ''], ['Dense', '128 units', 'ReLU'], ['Dropout', '0.3', 'Training only'], ['Dense', '62 units', 'Softmax output']];
  const flow = ['Input Image', 'Image Preprocessing', '28 × 28 Character Representation', 'CNN Feature Extraction', 'Classification', 'Predicted Character'];
  return `<header class="phead"><div class="eyebrow">Model Information</div><h1 class="serif">How the recognition model is built.</h1><p class="note">Everything on this page comes from your training notebook and backend code.</p></header>
  <section class="panel"><h2 class="ph">Recognition workflow</h2><ol class="flow">${flow.map(f => `<li>${f}</li>`).join('')}</ol></section>
  <section class="panel"><h2 class="ph">CNN architecture</h2><div class="arch">${L.map(l => `<div class="lyr"><b>${l[0]}</b><span>${l[1]}</span><small>${l[2]}</small></div>`).join('')}</div><p class="note">Total parameters: 428,350 (from the notebook's model summary). Adam optimizer, sparse categorical cross-entropy loss.</p></section>
  <div class="g2"><section class="panel"><h2 class="ph">Training and evaluation</h2><div class="mrow"><span>Dataset</span><b>EMNIST ByClass</b></div><div class="mrow"><span>Training images</span><b>697,932</b></div><div class="mrow"><span>Test images</span><b>116,323</b></div><div class="mrow"><span>Epochs</span><b>20 (20% validation split)</b></div><div class="mrow"><span>Test accuracy</span><b>86.4%</b></div><p class="note">Test accuracy was measured in the notebook on the full ByClass test split. Hand-drawn input from a browser can behave differently from EMNIST images.</p></section>
  <section class="panel"><h2 class="ph">What the backend does to your image</h2><ul class="pl2"><li>Transparent pixels are treated as white paper.</li><li>Dark-on-light images are inverted to light ink on a dark background.</li><li>The image is cropped around the character and scaled to 24 px.</li><li>It is centered on a 28 × 28 canvas and normalized to 0–1.</li><li>The orientation is adjusted to match how EMNIST images are stored.</li></ul><p class="note">The browser sends the image as-is; no preprocessing is done in JavaScript.</p></section></div>
  <div class="edu">${ic('info')}<p>The model predicts one character per image. Look-alike characters (for example 0 and O, or 1, I and l) can be confused. Confidence is the model's own score, not a guarantee.</p></div>`;
}
