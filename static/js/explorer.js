// Character Explorer: the full EMNIST ByClass label set in three tabs.
import { S, ic } from './state.js';
import { CLASS_LABELS, GROUPS, categoryOf } from './labels.js';

export function explorerPage() {
  const g = GROUPS[S.tab], [a, b] = g.range, items = CLASS_LABELS.slice(a, b + 1);
  return `<header class="phead"><div class="eyebrow">Character Explorer</div><h1 class="serif">The 62 characters INKWISE AI knows.</h1><p class="note">The model's output classes follow the EMNIST ByClass order: digits 0–9 (classes 0–9), uppercase A–Z (10–35) and lowercase a–z (36–61). This view is informational; it does not measure model accuracy.</p></header>
  <div class="seg" role="tablist" aria-label="Character groups">${Object.entries(GROUPS).map(([k, v]) => `<button type="button" role="tab" aria-selected="${k === S.tab}" class="${k === S.tab ? 'on' : ''}" data-tab="${k}">${v.label}<small>${v.range[1] - v.range[0] + 1}</small></button>`).join('')}</div>
  <div class="cgrid" role="tabpanel">${items.map((c, i) => `<div class="cc" tabindex="0"><b>${c}</b><span>${categoryOf(c)}</span><small>Class ${a + i}</small></div>`).join('')}</div>
  <div class="edu">${ic('info')}<p>Some characters look alike when handwritten (for example 0 and O, 1, I and l, or S and 5), so the model can confuse them. Writing clearly and at full height helps.</p></div>`;
}
