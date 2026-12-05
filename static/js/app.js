// Routing, page shells (marketing vs workspace), events and boot.
import { S, $, ic, toast, hooks } from './state.js';
import { getHealth } from './api.js';
import { initCanvas, mountCanvas, clearCanvas, undoStroke, replay, isReplaying } from './canvas.js';
import { loadImage } from './upload.js';
import { recognize } from './recognition.js';
import { downloadSummary } from './results.js';
import { explorerPage } from './explorer.js';
import { homePage, overviewPage, studioPage, modelPage, statusPills } from './pages.js';

const ROUTES = { home: ['Home', homePage, 'm'], overview: ['Overview', overviewPage], recognize: ['Recognize', studioPage], explorer: ['Character Explorer', explorerPage], model: ['Model Information', modelPage] };
const NAVA = [['overview', 'Overview'], ['recognize', 'Recognize'], ['explorer', 'Character Explorer'], ['model', 'Model Information']];
const logo = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#145C48"/><path d="M11 24c5-1 7-6 8-12" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="20" cy="8.5" r="2.2" fill="#DDEFE6"/></svg>`;
const brand = href => `<a class="brand" href="${href}">${logo}<span>INKWISE <em>AI</em></span></a>`;
const burger = () => `<button type="button" class="ib burger" data-a="menu" aria-label="Menu" aria-expanded="${S.menu}">${ic(S.menu ? 'x' : 'menu')}</button>`;

function shell() {
  const r = ROUTES[S.page];
  if (r[2] === 'm') return `<header class="mnav">${brand('#/home')}<nav class="mlinks ${S.menu ? 'open' : ''}" aria-label="Primary"><button type="button" data-scroll="platform">Platform</button><button type="button" data-scroll="features">Features</button><button type="button" data-scroll="how">How It Works</button><a href="#/explorer">Character Explorer</a><button type="button" data-scroll="about">About</button><a class="mob" href="#/recognize">Launch Workspace</a></nav>
    <div class="mr"><a class="btn p sm" href="#/recognize">Launch Workspace</a>${burger()}</div></header><main class="page m" id="pg" tabindex="-1">${r[1]()}</main><footer class="foot">INKWISE AI · Every Stroke Holds a Prediction.</footer>`;
  return `<header class="anav">${brand('#/overview')}<nav class="pnav ${S.menu ? 'open' : ''}" aria-label="Primary">${NAVA.map(([k, l]) => `<a href="#/${k}" ${k === S.page ? 'aria-current="page"' : ''}>${l}</a>`).join('')}<a class="mob" href="#/home">Back to homepage</a></nav>
    <div class="ar"><span class="sts" data-st>${statusPills()}</span>${burger()}</div></header><main class="page a" id="pg" tabindex="-1">${r[1]()}</main><footer class="foot">INKWISE AI · One handwritten character at a time.</footer>`;
}
function render(focusPage) {
  const keep = document.activeElement?.dataset?.a, y = scrollY;
  $('#app').innerHTML = shell(); document.title = `${ROUTES[S.page][0]} · INKWISE AI`;
  document.body.className = ROUTES[S.page][2] === 'm' ? 'is-m' : 'is-a';
  if (S.page === 'recognize') mountCanvas($('#cslot'));
  if (S.page === 'recognize' && S.result) requestAnimationFrame(() => document.querySelector('.gfg')?.classList.add('go'));
  if (focusPage) $('#pg').focus({ preventScroll: true });
  else { if (keep) document.querySelector(`[data-a="${keep}"]:not([disabled])`)?.focus({ preventScroll: true }); scrollTo(0, y); }
}
hooks.refresh = () => { if (S.page === 'recognize') render(); };
function route() { const k = location.hash.replace('#/', ''); S.page = ROUTES[k] ? k : (k === 'studio' ? 'recognize' : 'home'); S.menu = false; render(true); scrollTo(0, 0); }

let sig = '';
function paintStatus() {
  document.querySelectorAll('[data-st]').forEach(e => e.innerHTML = statusPills());
  const m = document.querySelector('[data-st] .pill:last-child')?.innerHTML; document.querySelectorAll('[data-ms]').forEach(e => { if (m) e.innerHTML = m; });
  const s = JSON.stringify(S.health); if (s !== sig && ['home', 'overview'].includes(S.page)) { sig = s; const y = scrollY; render(); scrollTo(0, y); } else sig = s;
}
const ping = async () => { try { S.health = await getHealth(); } catch { S.health = 'down'; } S.checkedAt = new Date(); paintStatus(); };

/* ---------- input handling ---------- */
function onCanvasChange(kind) {
  if (kind === 'draw') { if (S.upload) { S.upload = null; toast('Uploaded image removed. Using the drawing canvas.', 'info'); } S.source = 'draw'; S.error = ''; S.uploadError = ''; }
  hooks.refresh();
}
async function handleFile(file) {
  try { S.upload = await loadImage(file); S.source = 'upload'; S.uploadError = ''; S.error = ''; toast('Image ready.', 'ok'); }
  catch (e) { S.uploadError = e.message; toast(e.message, 'bad'); }
  hooks.refresh();
}
function resetInputs() { clearCanvas(); S.upload = null; S.uploadError = ''; S.source = 'draw'; }

document.addEventListener('click', e => {
  const sc = e.target.closest('[data-scroll]');
  if (sc) { S.menu = false; document.querySelector('.mlinks')?.classList.remove('open'); return document.getElementById(sc.dataset.scroll)?.scrollIntoView({ behavior: 'smooth' }); }
  const tab = e.target.closest('[data-tab]'); if (tab) { S.tab = tab.dataset.tab; return render(); }
  const src = e.target.closest('[data-source]'); if (src && !src.disabled) { S.source = src.dataset.source; return hooks.refresh(); }
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
  if (a === 'menu') { S.menu = !S.menu; render(); }
  else if (a === 'clear') clearCanvas();
  else if (a === 'undo') undoStroke();
  else if (a === 'redraw') replay();
  else if (a === 'recognize') recognize();
  else if (a === 'browse') document.getElementById('file')?.click();
  else if (a === 'removeup') { S.upload = null; S.uploadError = ''; S.source = 'draw'; hooks.refresh(); }
  else if (a === 'again') { resetInputs(); S.error = ''; hooks.refresh(); document.getElementById('cslot')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  else if (a === 'clearall') { resetInputs(); S.result = null; S.error = ''; hooks.refresh(); toast('Workspace cleared.', 'info'); }
  else if (a === 'download') downloadSummary();
});
document.addEventListener('change', e => { if (e.target.id === 'file') { const f = e.target.files[0]; e.target.value = ''; handleFile(f); } });
document.addEventListener('dragover', e => { const d = e.target.closest('.drop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => e.target.closest('.drop')?.classList.remove('over'));
document.addEventListener('drop', e => { const d = e.target.closest('.drop'); if (d) { e.preventDefault(); d.classList.remove('over'); handleFile(e.dataTransfer.files[0]); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.menu) { S.menu = false; render(); } });

/* ---------- boot ---------- */
initCanvas(onCanvasChange);
addEventListener('hashchange', route);
route(); ping(); setInterval(ping, 30000);
