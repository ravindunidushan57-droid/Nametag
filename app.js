/* =========================================================
   Sticker Studio Pro — Engine
   Name tags · Auto-width subject tags · Grade 1–11 subject banks
   ========================================================= */
'use strict';

/* ---------------- Utilities ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const num = (v, d) => (Number.isFinite(+v) ? +v : d);

function h(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function getPath(o, p) {
  return p.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o);
}
function setPath(o, p, v) {
  const ks = p.split('.');
  const last = ks.pop();
  let t = o;
  for (const k of ks) {
    if (t[k] == null) t[k] = {};
    t = t[k];
  }
  t[last] = v;
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function tint(hex, amt) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return '#f1f5f9';
  const n = parseInt(m[1], 16);
  const mix = (c) => Math.round(c + (255 - c) * amt);
  const r = mix((n >> 16) & 255), g = mix((n >> 8) & 255), b = mix(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
function mergeDeep(def, src) {
  if (src === undefined || src === null) return def;
  if (Array.isArray(def) || typeof def !== 'object' || def === null) return src;
  if (typeof src !== 'object' || Array.isArray(src)) return def;
  const out = { ...def };
  Object.keys(src).forEach((k) => { out[k] = k in def ? mergeDeep(def[k], src[k]) : src[k]; });
  return out;
}

/* ---------------- Fonts ---------------- */
const FM_FONTS = [
  ['fm_abhaya', 'FM Abhaya', 'FM Abhaya', [{ url: 'fonts/FMAbhaya%20x.ttf', weight: '400' }, { url: 'fonts/FMAbabld%20Bold.ttf', weight: '700 900' }]],
  ['fm_abhaya_bold', 'FM Abhaya Bold', 'FM Abhaya Bold', [{ url: 'fonts/FMAbabld%20Bold.ttf', weight: '100 900' }]],
  ['fm_malithi', 'FM Malithi', 'FM Malithi', [{ url: 'fonts/FMMalithi%20x.ttf', weight: '400' }]],
  ['fm_bindumathi', 'FM Bindumathi', 'FM Bindumathi', [{ url: 'fonts/FMBindumathi%20x.ttf', weight: '400' }]],
  ['fm_gemunu', 'FM Gemunu', 'FM Gemunu', [{ url: 'fonts/FMGemunu%20x.ttf', weight: '400' }]],
  ['fm_samantha', 'FM Samantha', 'FM Samantha', [{ url: 'fonts/FMSamantha%20x.ttf', weight: '400' }]],
  ['fm_arjunn', 'FM Arjunn', 'FM Arjunn', [{ url: 'fonts/FMArjunn%20x.ttf', weight: '400' }]],
  ['fm_basuru', 'FM Basuru', 'FM Basuru', [{ url: 'fonts/FMBasuru%20x.ttf', weight: '400' }]],
  ['fm_derana', 'FM Derana', 'FM Derana', [{ url: 'fonts/FMDerana%20x.ttf', weight: '400' }]],
  ['fm_emanee', 'FM Emanee', 'FM Emanee', [{ url: 'fonts/FMEmanee%20x.ttf', weight: '400' }]],
  ['fm_ganganee', 'FM Ganganee', 'FM Ganganee', [{ url: 'fonts/FMGanganee%20x.ttf', weight: '400' }]],
  ['fm_rajantha', 'FM Rajantha', 'FM Rajantha', [{ url: 'fonts/FMRajantha%20x.ttf', weight: '400' }]],
  ['fm_rashmee', 'FM Rashmee', 'FM Rashmee', [{ url: 'fonts/FMRashmee%20%20x.ttf', weight: '400' }]],
  ['fm_sandhyanee', 'FM Sandhyanee', 'FM Sandhyanee', [{ url: 'fonts/FMSandhyanee%20x.ttf', weight: '400' }]],
  ['fm_ajantha_bold', 'FM Ajantha Bold', 'FM Ajantha Bold', [{ url: 'fonts/fmajb_0.ttf', weight: '100 900' }]],
  ['fm_buwaneka', 'FM Buwaneka Heavy', 'FM Buwaneka Heavy', [{ url: 'fonts/fmbuh_0.ttf', weight: '100 900' }]],
  ['fm_econ_bold', 'FM Econ Bold', 'FM Econ Bold', [{ url: 'fonts/FMEconbld%20%20Bold.ttf', weight: '100 900' }]],
  ['fm_ganaka', 'FM Ganaka Box', 'FM Ganaka Box', [{ url: 'fonts/fmgab_0.ttf', weight: '400' }]],
  ['fm_geethika', 'FM Geethika Bold', 'FM Geethika Bold', [{ url: 'fonts/fmgeb_0.ttf', weight: '100 900' }]],
  ['fm_hiruni', 'FM Hiruni Light', 'FM Hiruni Light', [{ url: 'fonts/fmhil_0.ttf', weight: '400' }]],
  ['fm_latha', 'FM Latha Light', 'FM Latha Light', [{ url: 'fonts/fmlal_0.ttf', weight: '400' }]],
  ['fm_maduri', 'FM Maduri Thin', 'FM Maduri Thin', [{ url: 'fonts/fmmat_0.ttf', weight: '400' }]],
  ['fm_praneeth', 'FM Praneeth Bold', 'FM Praneeth Bold', [{ url: 'fonts/fmprb_0.ttf', weight: '100 900' }]],
  ['fm_rajasinghe', 'FM Rajasinghe Thin', 'FM Rajasinghe Thin', [{ url: 'fonts/fmrat_0.ttf', weight: '400' }]],
  ['fm_renuka', 'FM Renuka Bold', 'FM Renuka Bold', [{ url: 'fonts/fmreb_0.ttf', weight: '100 900' }]],
  ['fm_rukshika', 'FM Rukshika', 'FM Rukshika', [{ url: 'fonts/fmrukshi_0.ttf', weight: '400' }]],
];

const FM_FONT_FILES = Object.fromEntries(FM_FONTS.map(([, , fam, files]) => [fam, files]));

const FONTS = {
  ...Object.fromEntries(FM_FONTS.map(([k, label, fam]) => [k, { label, css: `'${fam}','Abhaya Libre','Noto Sans Sinhala',serif`, g: 'fm', fm: fam }])),
  abhaya: { label: 'Abhaya Libre (Unicode)', css: "'Abhaya Libre','Noto Sans Sinhala',serif", g: 'si' },
  notosans: { label: 'Noto Sans Sinhala', css: "'Noto Sans Sinhala',sans-serif", g: 'si' },
  notoserif: { label: 'Noto Serif Sinhala', css: "'Noto Serif Sinhala',serif", g: 'si' },
  gemunu: { label: 'Gemunu Libre (Bold display)', css: "'Gemunu Libre','Noto Sans Sinhala',sans-serif", g: 'si' },
  yaldevi: { label: 'Yaldevi (Clean)', css: "'Yaldevi','Noto Sans Sinhala',sans-serif", g: 'si' },
  sticknobills: { label: 'Stick No Bills', css: "'Stick No Bills','Noto Sans Sinhala',sans-serif", g: 'si' },
  poppins: { label: 'Poppins', css: "'Poppins','Noto Sans Sinhala',sans-serif", g: 'en' },
  nunito: { label: 'Nunito (Rounded)', css: "'Nunito','Noto Sans Sinhala',sans-serif", g: 'en' },
  fredoka: { label: 'Fredoka (Kids)', css: "'Fredoka','Noto Sans Sinhala',sans-serif", g: 'en' },
  baloo: { label: 'Baloo 2 (Kids bold)', css: "'Baloo 2','Noto Sans Sinhala',sans-serif", g: 'en' },
  spartan: { label: 'League Spartan', css: "'League Spartan','Noto Sans Sinhala',sans-serif", g: 'en' },
  comic: { label: 'Comic Neue', css: "'Comic Neue','Noto Sans Sinhala',cursive", g: 'en' },
  patrick: { label: 'Patrick Hand (Handwriting)', css: "'Patrick Hand','Noto Sans Sinhala',cursive", g: 'en' },
  playfair: { label: 'Playfair Display (Classic)', css: "'Playfair Display','Noto Serif Sinhala',serif", g: 'en' },
  inter: { label: 'Inter', css: "'Inter','Noto Sans Sinhala',sans-serif", g: 'en' },
};
const customFontMap = {};
let customFonts = [];
const fontEntry = (key) => FONTS[key] || customFontMap[key] || FONTS.fm_abhaya;
const fontCss = (key) => fontEntry(key).css;
const isFMKey = (key) => Boolean(fontEntry(key).fm);

/* ---------------- Designs ---------------- */
const CATS = [
  ['all', 'All'], ['classic', 'Classic'], ['modern', 'Modern'], ['kids', 'Kids'], ['space', 'Space'], ['nature', 'Nature'],
];

const DESIGNS = [
  { id: 'crest', name: 'Crest Ribbon', cat: 'classic', field: 'plain', ribbon: true,
    frame: { background: '#ffffff', border: '3px double var(--a)' }, panel: { inset: '0' },
    text: '#0f172a', label: '#334155', accents: [['#111827', '#e5e7eb']] },
  { id: 'classic', name: 'Classic Double', cat: 'classic', field: 'plain',
    frame: { background: '#ffffff', border: '3.5px double var(--a)' }, panel: { inset: '0' },
    text: '#111827', label: '#374151', accents: [['#111827', '#f3f4f6']] },
  { id: 'royal', name: 'Royal Frame', cat: 'classic', field: 'plain',
    frame: { background: 'var(--a)', borderRadius: '4px' },
    panel: { inset: '5px', background: '#ffffff', border: '1.5px solid var(--b)', borderRadius: '3px' },
    text: '#1e293b', label: '#475569', accents: [['#1e3a8a', '#d4a017'], ['#7f1d1d', '#d4a017'], ['#064e3b', '#d4a017']] },
  { id: 'minimal', name: 'Clean Line', cat: 'classic', field: 'plain',
    frame: { background: '#ffffff', border: '1.5px solid var(--a)', borderRadius: '8px' }, panel: { inset: '0' },
    text: '#0f172a', label: '#475569', accents: [['#334155', '#f1f5f9']] },
  { id: 'dashed', name: 'Dashed Cut', cat: 'classic', field: 'plain',
    frame: { background: '#ffffff', border: '2px dashed var(--a)', borderRadius: '6px' }, panel: { inset: '0' },
    text: '#0f172a', label: '#334155', accents: [['#475569', '#f1f5f9']] },
  { id: 'topbar', name: 'Top Accent', cat: 'modern', field: 'plain',
    frame: { background: '#ffffff', border: '1.5px solid var(--a)', borderTop: '9px solid var(--a)', borderRadius: '8px' }, panel: { inset: '0' },
    text: '#0f172a', label: '#475569', accents: [['#2563eb', '#dbeafe'], ['#db2777', '#fce7f3'], ['#059669', '#d1fae5'], ['#ea580c', '#ffedd5']] },
  { id: 'gradient', name: 'Gradient Pop', cat: 'modern', field: 'plain',
    frame: { background: 'linear-gradient(135deg,var(--a),var(--b))', borderRadius: '12px' },
    panel: { inset: '5px', background: '#ffffff', borderRadius: '9px' },
    text: '#1e1b4b', label: '#4338ca', accents: [['#6366f1', '#ec4899'], ['#06b6d4', '#3b82f6'], ['#f59e0b', '#ef4444'], ['#10b981', '#84cc16']] },
  { id: 'candy', name: 'Candy Stripes', cat: 'kids', field: 'dotted',
    frame: { background: 'repeating-linear-gradient(45deg,var(--a) 0 7px,var(--b) 7px 14px)', borderRadius: '14px' },
    panel: { inset: '7px', background: '#ffffff', borderRadius: '10px' },
    text: '#3f3f46', label: '#27272a', accents: [['#f9a8d4', '#fce7f3'], ['#fdba74', '#fef3c7']],
    chars: ['🎀', '✏️', '📒', '🎁', '📖'], charPos: 'br', charSize: 30, deco: [{ e: '⭐', pos: 'tl', size: 16 }] },
  { id: 'sweets', name: 'Sweet Pastel', cat: 'kids', field: 'dotted',
    frame: { background: 'var(--b)', border: '2px solid var(--a)', borderRadius: '22px 6px 22px 6px' }, panel: { inset: '0' },
    text: '#334155', label: '#334155',
    accents: [['#7dd3fc', '#e0f2fe'], ['#f9a8d4', '#fdf2f8'], ['#fcd34d', '#fefce8'], ['#86efac', '#f0fdf4'], ['#d8b4fe', '#faf5ff']],
    chars: ['🍦', '🧁', '🍩', '🥤', '🍰'], charPos: 'tr', charSize: 30, deco: [{ e: '🍬', pos: 'bl', size: 15 }] },
  { id: 'school', name: 'School Bold', cat: 'kids', field: 'dotted',
    frame: { background: '#ffffff', border: '5px solid var(--a)', borderRadius: '16px' },
    panel: { inset: '0', background: '#f0f9ff', borderRadius: '11px' },
    text: '#1e293b', label: '#be123c',
    accents: [['#1e3a8a', '#dbeafe'], ['#38bdf8', '#e0f2fe'], ['#9333ea', '#f3e8ff'], ['#f97316', '#ffedd5'], ['#65a30d', '#ecfccb'], ['#e11d48', '#ffe4e6']],
    chars: ['🎒', '✏️', '📐', '🌍', '🔬', '📚', '⏰', '🧪'], charPos: 'r', charSize: 38 },
  { id: 'jungle', name: 'Jungle Friends', cat: 'kids', field: 'dotted', header: 'This Book Belongs to',
    frame: { background: '#fffbeb', border: '3px solid var(--a)', borderRadius: '14px' }, panel: { inset: '0' },
    text: '#1e3a5f', label: '#1e3a5f', accents: [['#facc15', '#fef9c3'], ['#fb923c', '#ffedd5'], ['#94a3b8', '#f1f5f9']],
    chars: ['🦁', '🐯', '🐘'], charPos: 'tl', charSize: 34, deco: [{ e: '⭐', pos: 'tr', size: 15 }, { e: '🔍', pos: 'br', size: 19 }] },
  { id: 'unicorn', name: 'Unicorn Dream', cat: 'kids', field: 'line',
    frame: { background: '#ffffff', border: '2.5px solid #111111', borderRadius: '14px' }, panel: { inset: '0' },
    text: '#111111', label: '#111111', accents: [['#f9a8d4', '#fdf2f8']],
    chars: ['🦄'], charPos: 'tr', charSize: 38, deco: [{ e: '💗', pos: 'br', size: 21 }] },
  { id: 'dino', name: 'Dino Park', cat: 'kids', field: 'plain',
    frame: { background: 'repeating-linear-gradient(-45deg,var(--a) 0 8px,var(--b) 8px 16px)', borderRadius: '12px' },
    panel: { inset: '6px', background: '#ffffff', borderRadius: '9px' },
    text: '#14532d', label: '#166534', accents: [['#4ade80', '#bbf7d0'], ['#facc15', '#fef08a']],
    chars: ['🦕', '🦖'], charPos: 'l', charSize: 36, deco: [{ e: '🌿', pos: 'tr', size: 15 }] },
  { id: 'spacenight', name: 'Space Night', cat: 'space', field: 'line',
    frame: { background: 'var(--a)', borderRadius: '12px' },
    panel: { inset: '6px', background: '#ffffff', border: '1.5px solid var(--b)', borderRadius: '8px' },
    text: '#0f172a', label: '#0f172a', accents: [['#0f172a', '#fbbf24'], ['#0f172a', '#f87171'], ['#1e1b4b', '#a78bfa']],
    chars: ['🧑‍🚀', '🚀', '🪐', '🛸'], charPos: 'br', charSize: 32, deco: [{ e: '⭐✨⭐✨⭐', pos: 'tl', size: 10 }] },
  { id: 'spaceblocks', name: 'Space Blocks', cat: 'space', field: 'line',
    frame: { background: 'var(--a)', borderRadius: '3px' },
    panel: { inset: '7px', background: '#ffffff', border: '1.5px dashed #94a3b8', borderRadius: '2px' },
    text: '#0f172a', label: '#0f172a',
    accents: [['#3b82f6', '#dbeafe'], ['#1d4ed8', '#dbeafe'], ['#1e293b', '#e2e8f0'], ['#4d7c0f', '#ecfccb'], ['#0f766e', '#ccfbf1'], ['#f59e0b', '#fef3c7'], ['#111827', '#e5e7eb'], ['#64748b', '#f1f5f9']],
    chars: ['🧑‍🚀', '🪐', '🚀', '🌍', '🛰️'], charPos: 'r', charSize: 38 },
  { id: 'spacepills', name: 'Space Pills', cat: 'space', field: 'pill',
    frame: { background: 'var(--a)', borderRadius: '18px' },
    panel: { inset: '5px', border: '2px dashed rgba(255,255,255,0.85)', borderRadius: '14px' },
    text: '#0f172a', label: '#64748b',
    accents: [['#3b82f6', '#dbeafe'], ['#38bdf8', '#e0f2fe'], ['#1e1b4b', '#c7d2fe'], ['#fbbf24', '#fef3c7'], ['#0f766e', '#ccfbf1'], ['#3f2a1e', '#e7d7c9'], ['#1e40af', '#dbeafe'], ['#57534e', '#f5f5f4']],
    chars: ['🧑‍🚀', '🪐', '🚀'], charPos: 'l', charSize: 38 },
  { id: 'meadow', name: 'Sunny Meadow', cat: 'nature', field: 'plain',
    frame: { background: 'linear-gradient(180deg,#bae6fd 0%,#e0f2fe 50%,#bbf7d0 72%,#4ade80 100%)', borderRadius: '8px' },
    panel: { inset: '7px 10px 13px 10px', background: '#ffffff', border: '2px solid #7dd3fc', borderRadius: '8px' },
    text: '#0f4c5c', label: '#0f4c5c', accents: [['#38bdf8', '#e0f2fe']],
    chars: ['🧒', '👦', '👧', '🧑‍🎓'], charPos: 'bl', charSize: 34, deco: [{ e: '🌼', pos: 'br', size: 15 }, { e: '🕊️', pos: 'tr', size: 15 }] },
  { id: 'garden', name: 'Bee Garden', cat: 'nature', field: 'dotted',
    frame: { background: 'radial-gradient(circle at 10% 18%,#22c55e 0 16%,transparent 17%),radial-gradient(circle at 92% 12%,#16a34a 0 14%,transparent 15%),linear-gradient(180deg,#7dd3fc 0%,#bae6fd 40%,#86efac 72%,#15803d 100%)', borderRadius: '8px' },
    panel: { inset: '9px 12px 11px 12px', background: '#ffffff', borderRadius: '12px' },
    text: '#1c1917', label: '#1c1917', accents: [['#16a34a', '#dcfce7']],
    chars: ['🐝'], charPos: 'tr', charSize: 30, deco: [{ e: '🌳', pos: 'bl', size: 22 }, { e: '🌸', pos: 'br', size: 15 }] },
  { id: 'ocean', name: 'Ocean Fun', cat: 'nature', field: 'plain',
    frame: { background: 'linear-gradient(180deg,#e0f2fe 0%,#7dd3fc 60%,#0ea5e9 100%)', borderRadius: '12px' },
    panel: { inset: '6px 8px 11px 8px', background: '#ffffff', border: '2px solid #38bdf8', borderRadius: '10px' },
    text: '#0c4a6e', label: '#0369a1', accents: [['#0ea5e9', '#e0f2fe']],
    chars: ['🐳', '🐠', '🐙', '🐢', '🐬'], charPos: 'br', charSize: 30, deco: [{ e: '🫧', pos: 'tr', size: 15 }] },
  { id: 'leafy', name: 'Leafy Green', cat: 'nature', field: 'plain',
    frame: { background: '#f0fdf4', border: '2.5px solid var(--a)', borderRadius: '24px 4px 24px 4px' }, panel: { inset: '0' },
    text: '#14532d', label: '#166534', accents: [['#16a34a', '#dcfce7'], ['#0d9488', '#ccfbf1']],
    chars: ['🌿', '🍀', '🌱'], charPos: 'br', charSize: 26, deco: [{ e: '🍃', pos: 'tl', size: 15 }] },
];
const DESIGN_MAP = Object.fromEntries(DESIGNS.map((d) => [d.id, d]));
const designOf = (id) => DESIGN_MAP[id] || DESIGNS[0];

const POS = {
  tl: { top: '3px', left: '4px' },
  tr: { top: '3px', right: '4px' },
  bl: { bottom: '3px', left: '4px' },
  br: { bottom: '3px', right: '4px' },
  l: { left: '4px', top: '50%', transform: 'translateY(-50%)' },
  r: { right: '4px', top: '50%', transform: 'translateY(-50%)' },
};

const EMOJIS = ['🦁', '🐯', '🐘', '🐼', '🐻', '🐰', '🦊', '🐶', '🐱', '🦄', '🦋', '🐝', '🐞', '🐢', '🐳', '🐠', '🐬', '🦕', '🦖', '🐧', '🦉', '🐸',
  '🧑‍🚀', '🚀', '🪐', '🛸', '🌈', '⭐', '🌸', '🌼', '🌻', '🍓', '🍦', '🧁', '🍩', '🎀', '🎈', '⚽', '🏏', '🎨', '📚', '✏️', '🎒', '🔬',
  '🌍', '🏆', '👑', '💗', '🚗', '✈️', '🧒', '👧', '👦', '🧑‍🎓'];

/* ---------------- Subject Banks (Grade 1–11) ---------------- */
const ICON_RULES = [
  ['සාහිත්‍ය', '📜'], ['සිංහල', '✍️'], ['ගණිත', '➗'], ['math', '➗'], ['පරිසර', '🌿'], ['ඉංග්‍රීසි', '🔤'], ['english', '🔤'],
  ['බුද්ධ', '☸️'], ['ක්‍රිස්තු', '✝️'], ['ඉස්ලාම්', '☪️'], ['හින්දු', '🕉️'], ['චිත්‍ර', '🎨'], ['art', '🎨'], ['අසා ලිවීම', '👂'],
  ['dictation', '🎧'], ['දෙමළ', '📝'], ['tamil', '📝'], ['ව්‍යාකරණ', '📖'], ['grammar', '📖'], ['නිර්මාණ', '🖋️'], ['පෙළපොත්', '📘'],
  ['writing', '✏️'], ['කටු පොත', '📒'], ['rough', '📒'], ['භූගෝල', '🌍'], ['geography', '🌍'], ['විද්‍යා', '🔬'], ['science', '🔬'],
  ['ඉතිහාස', '🏛️'], ['history', '🏛️'], ['පුරවැසි', '⚖️'], ['civic', '⚖️'], ['සෞඛ්‍ය', '⚽'], ['health', '⚽'], ['සංගීත', '🎵'],
  ['music', '🎵'], ['නැටුම්', '💃'], ['dance', '💃'], ['තොරතුරු', '💻'], ['ict', '💻'], ['ප්‍රායෝගික', '🛠️'], ['ව්‍යාපාර', '📊'],
  ['commerce', '📊'], ['කෘෂි', '🌾'], ['agri', '🌾'], ['ශිෂ්‍යත්ව', '🏆'], ['scholar', '🏆'], ['spelling', '🔡'], ['homework', '🏠'],
];
function iconFor(name) {
  const n = String(name).toLowerCase();
  const hit = ICON_RULES.find(([k]) => n.includes(k.toLowerCase()));
  return hit ? hit[1] : '📘';
}

const SUBJ_P1 = ['සිංහල', 'ගණිතය', 'පරිසරය', 'ඉංග්‍රීසි', 'බුද්ධ ධර්මය', 'චිත්‍ර', 'අසා ලිවීම', 'Writing Book', 'කටු පොත'];
const SUBJ_P2 = ['සිංහල', 'ගණිතය', 'පරිසරය', 'ඉංග්‍රීසි', 'බුද්ධ ධර්මය', 'දෙමළ', 'චිත්‍ර', 'අසා ලිවීම', 'ව්‍යාකරණ',
  'නිර්මාණාත්මක ලිවීම', 'පෙළපොත් අභ්‍යාස', 'Dictation', 'Writing Book', 'කටු පොත'];
const SUBJ_JS = ['සිංහල', 'ගණිතය', 'විද්‍යාව', 'ඉංග්‍රීසි', 'ඉතිහාසය', 'භූගෝල විද්‍යාව', 'පුරවැසි අධ්‍යාපනය', 'බුද්ධ ධර්මය', 'දෙමළ',
  'සෞඛ්‍ය හා ශාරීරික අධ්‍යාපනය', 'චිත්‍ර', 'සංගීතය', 'නැටුම්', 'තොරතුරු හා සන්නිවේදන තාක්ෂණය', 'ප්‍රායෝගික හා තාක්ෂණික කුසලතා', 'කටු පොත'];
const SUBJ_OL = ['සිංහල', 'ගණිතය', 'විද්‍යාව', 'ඉංග්‍රීසි', 'ඉතිහාසය', 'බුද්ධ ධර්මය', 'ව්‍යාපාර හා ගිණුම්කරණ අධ්‍යයනය', 'භූගෝල විද්‍යාව',
  'පුරවැසි අධ්‍යාපනය', 'තොරතුරු හා සන්නිවේදන තාක්ෂණය', 'සෞඛ්‍ය හා ශාරීරික අධ්‍යාපනය', 'චිත්‍ර', 'සංගීතය', 'නැටුම්', 'සිංහල සාහිත්‍යය',
  'ඉංග්‍රීසි සාහිත්‍යය', 'කෘෂිකර්මය', 'දෙමළ', 'කටු පොත'];
const GRADE_DEFAULTS = {
  1: SUBJ_P1, 2: SUBJ_P2, 3: SUBJ_P2, 4: SUBJ_P2, 5: [...SUBJ_P2, 'ශිෂ්‍යත්ව අභ්‍යාස'],
  6: SUBJ_JS, 7: SUBJ_JS, 8: SUBJ_JS, 9: SUBJ_JS, 10: SUBJ_OL, 11: SUBJ_OL,
};
const GRADES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
const makeSubject = (name, icon) => ({ id: uid('s'), name: String(name).trim(), icon: icon || iconFor(name) });
const defaultBank = (g) => (GRADE_DEFAULTS[g] || []).map((n) => makeSubject(n));

/* ---------------- State ---------------- */
const K = { STATE: 'ssp_v4_state', VIEW: 'ssp_v4_view', FONTS: 'ssp_v4_fonts', DOCS: 'ssp_v4_docs', GH_TOKEN: 'ssp_v4_gh_token' };
const DEFAULT_DRIVE_URL = 'https://drive.google.com/drive/folders/12e7B7GhduC0ig_LhNoz4qhjTHTqS_RuK?usp=sharing';

function detectGitHubRepo() {
  try {
    const host = location.hostname || '';
    if (host.endsWith('.github.io')) {
      const owner = host.split('.')[0];
      const seg = (location.pathname || '').split('/').filter(Boolean)[0] || '';
      return { owner, repo: seg || `${owner}.github.io` };
    }
  } catch { /* ignore */ }
  return { owner: '', repo: '' };
}

function defaultState() {
  const banks = {};
  GRADES.forEach((g) => { banks[g] = defaultBank(g); });
  return {
    version: 4,
    docId: uid('doc'),
    docTitle: 'සිතුෂ සනුල් — Document 1',
    name: {
      design: 'crest', fieldStyle: 'plain', labelLang: 'si', blank: false,
      header: '', headerSize: 15,
      fields: [
        { key: 'name', si: 'නම', en: 'Name', value: 'සිතුෂ සනුල් ගුණවර්ධන', show: true, size: 19, bold: true },
        { key: 'school', si: 'පාසල', en: 'School', value: 'ශ්‍රී සුමංගල විදුහල', show: true, size: 16.5, bold: false },
        { key: 'grade', si: 'ශ්‍රේණිය', en: 'Class', value: '5 ශ්‍රේණිය B', show: true, size: 15.5, bold: false },
        { key: 'subject', si: 'විෂය', en: 'Subject', value: '', show: true, size: 15, bold: false },
      ],
      subjectMode: 'none', bankGrade: '5', bankPick: [], bankQty: {}, perSubject: 1,
      copies: 14, w: 3.9, h: 1.5, autoFit: true,
      font: 'fm_abhaya', fmDirect: false, scale: 100, bold: true, italic: false, underline: false, upper: false, align: 'center', lineH: 1.15,
      textColor: '#0f172a', labelColor: '#334155', useAccent: false, accent: '#4f46e5', mixColors: true, useBg: false, bg: '#ffffff',
      borderMode: 'auto', shadow: false,
      image: '', imagePos: 'left', imageSize: 62, imageX: 0, imageY: 0,
      charMode: 'auto', charEmoji: '🦁', charPos: 'auto', charSize: 34, deco: true,
      ribbon: true, ribbonColors: ['#16a34a', '#facc15', '#2563eb'],
    },
    subject: {
      design: 'classic', grade: '5', qty: {}, defaultQty: 1,
      font: 'fm_abhaya', fmDirect: false, scale: 100, size: 21, bold: true, italic: false, underline: false, upper: false, align: 'center',
      textColor: '#111827', labelColor: '#374151', useAccent: false, accent: '#4f46e5', mixColors: true, useBg: false, bg: '#ffffff',
      borderMode: 'auto', shadow: false,
      padX: 4, padY: 1.75, autoPad: true, widthMode: 'auto', fixedW: 2.2, minW: 0.8,
      icons: false, extra: 'none', extraText: '', extraScale: 52, deco: false,
      ribbon: false, ribbonColors: ['#16a34a', '#facc15', '#2563eb'], sheetAlign: 'left',
    },
    banks,
    logos: [],
    students: [],
    sheet: [],
    print: { margin: 4.5, gap: 2.5, guides: 'none', offX: 0, offY: 0 },
    drive: { folderUrl: DEFAULT_DRIVE_URL, scriptUrl: '', autoBackup: true, lastSync: 0 },
    github: { ...detectGitHubRepo(), branch: 'main', path: 'data/studio-data.json', autoSave: true, lastSync: 0 },
  };
}
const DEFAULT_VIEW = { tab: 'name', lastCtx: 'name', previewMode: 'live', zoom: 0, dark: false, previewW: 520, bankGrade: '5', nameCat: 'all', subjCat: 'all', subjSearch: '' };

let state = defaultState();
let view = { ...DEFAULT_VIEW };

const ctx = () => (view.tab === 'subject' ? 'subject' : view.tab === 'name' ? 'name' : view.lastCtx || 'name');
const fieldVal = (cfg, key) => ((cfg.fields || []).find((f) => f.key === key) || {}).value || '';
const setField = (cfg, key, v) => { const f = cfg.fields.find((x) => x.key === key); if (f) f.value = v; };

/* ---------------- History (Undo / Redo) ---------------- */
const hist = { stack: [], idx: -1, timer: null };
function pushHistory() {
  clearTimeout(hist.timer);
  hist.timer = null;
  const s = JSON.stringify(state);
  if (hist.stack[hist.idx] === s) return;
  hist.stack = hist.stack.slice(0, hist.idx + 1);
  hist.stack.push(s);
  if (hist.stack.length > 60) hist.stack.shift();
  hist.idx = hist.stack.length - 1;
  syncUndo();
}
function pushHistorySoon() {
  clearTimeout(hist.timer);
  hist.timer = setTimeout(pushHistory, 450);
}
function undo() {
  if (hist.timer) pushHistory();
  if (hist.idx <= 0) return;
  hist.idx -= 1;
  state = JSON.parse(hist.stack[hist.idx]);
  fullRefresh();
  saveSoon();
  toast('↶ Undo');
}
function redo() {
  if (hist.idx >= hist.stack.length - 1) return;
  hist.idx += 1;
  state = JSON.parse(hist.stack[hist.idx]);
  fullRefresh();
  saveSoon();
  toast('↷ Redo');
}
function syncUndo() {
  $('#btnUndo').disabled = hist.idx <= 0 && !hist.timer;
  $('#btnRedo').disabled = hist.idx >= hist.stack.length - 1;
}

/* ---------------- Persistence + Internal Document DB + Google Drive Sync ---------------- */
let saveTimer = null;
let driveTimer = null;
let ghTimer = null;
let docsCache = [];
let docsSearchQuery = '';
let nameSubjSearchQuery = '';
let driveSyncing = false;
let ghSyncing = false;
let ghToken = '';
let ghSha = '';

function extractDriveFolderId(url) {
  const s = String(url || '').trim();
  const m = s.match(/\/folders\/([a-zA-Z0-9_-]+)/) || s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  return /^[a-zA-Z0-9_-]{15,}$/.test(s) ? s : '12e7B7GhduC0ig_LhNoz4qhjTHTqS_RuK';
}

const DocDB = {
  db: null,
  async open() {
    if (this.db) return this.db;
    if (!window.indexedDB) return null;
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open('sticker_studio_db', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('documents')) {
            db.createObjectStore('documents', { keyPath: 'id' });
          }
        };
        req.onsuccess = () => { this.db = req.result; resolve(this.db); };
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
  },
  async getAll() {
    const db = await this.open();
    if (!db) {
      try { return JSON.parse(localStorage.getItem(K.DOCS) || '[]'); } catch { return []; }
    }
    return new Promise((resolve) => {
      const tx = db.transaction('documents', 'readonly');
      const req = tx.objectStore('documents').getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  },
  async put(doc) {
    const db = await this.open();
    if (!db) {
      const list = docsCache.filter((x) => x.id !== doc.id);
      list.unshift(doc);
      try { localStorage.setItem(K.DOCS, JSON.stringify(list.slice(0, 40))); } catch { /* ignore */ }
      return;
    }
    return new Promise((resolve) => {
      const tx = db.transaction('documents', 'readwrite');
      tx.objectStore('documents').put(doc);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  },
  async del(id) {
    const db = await this.open();
    if (!db) {
      const list = docsCache.filter((x) => x.id !== id);
      try { localStorage.setItem(K.DOCS, JSON.stringify(list)); } catch { /* ignore */ }
      return;
    }
    return new Promise((resolve) => {
      const tx = db.transaction('documents', 'readwrite');
      tx.objectStore('documents').delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  },
};

function buildDocRecord(idOverride, titleOverride) {
  const id = idOverride || state.docId || (state.docId = uid('doc'));
  const fallbackName = fieldVal(state.name, 'name') || 'Untitled Document';
  const title = (titleOverride != null ? titleOverride : state.docTitle) || fallbackName;
  const sheetCount = state.sheet.reduce((s, b) => s + b.items.length, 0);
  const liveCount = ctx() === 'subject' ? subjectItems(state.subject).length : nameItems(state.name).length;
  const existing = docsCache.find((d) => d.id === id);
  return {
    id,
    title,
    updatedAt: Date.now(),
    syncedAt: existing ? existing.syncedAt || 0 : 0,
    batchCount: state.sheet.length,
    stickerCount: sheetCount || liveCount,
    data: {
      name: clone(state.name),
      subject: clone(state.subject),
      sheet: clone(state.sheet),
      print: clone(state.print),
    },
  };
}

async function saveActiveDoc() {
  const rec = buildDocRecord();
  const idx = docsCache.findIndex((d) => d.id === rec.id);
  if (idx >= 0) docsCache[idx] = rec;
  else docsCache.unshift(rec);
  docsCache.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  await DocDB.put(rec);
  renderDocs();
  syncDriveUI();
  return rec;
}

function buildAppsScriptCode(folderId) {
  return `function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var folderId = data.folderId || "${folderId}";
    var folder = DriveApp.getFolderById(folderId);
    var fileName = data.fileName || ("StickerDoc_" + (data.docId || Date.now()) + ".json");
    var content = JSON.stringify(data.payload, null, 2);
    var files = folder.getFilesByName(fileName);
    if (files.hasNext()) {
      files.next().setContent(content);
    } else {
      folder.createFile(fileName, content, MimeType.PLAIN_TEXT);
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true, fileName: fileName }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;
}

async function uploadDocToDrive(rec) {
  const scriptUrl = String(state.drive?.scriptUrl || '').trim();
  if (!/^https:\/\/script\.google\.com\//i.test(scriptUrl)) return false;
  const folderId = extractDriveFolderId(state.drive?.folderUrl);
  const safeName = String(rec.title || 'StickerDoc').replace(/[^\w\u0D80-\u0DFF\- ]+/g, '_').trim().slice(0, 60) || 'StickerDoc';
  const fileName = `${safeName}__${rec.id}.json`;
  const body = JSON.stringify({
    folderId,
    docId: rec.id,
    fileName,
    payload: {
      app: 'sticker-studio-pro',
      version: 4,
      savedAt: new Date().toISOString(),
      document: rec,
      banks: state.banks,
      students: state.students,
    },
  });
  await fetch(scriptUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body,
  });
  rec.syncedAt = Date.now();
  state.drive.lastSync = rec.syncedAt;
  await DocDB.put(rec);
  return true;
}

function scheduleDriveSync() {
  clearTimeout(driveTimer);
  const scriptUrl = String(state.drive?.scriptUrl || '').trim();
  if (!state.drive?.autoBackup || !/^https:\/\/script\.google\.com\//i.test(scriptUrl)) return;
  driveTimer = setTimeout(async () => {
    try {
      driveSyncing = true;
      syncDriveUI();
      const rec = await saveActiveDoc();
      await uploadDocToDrive(rec);
    } catch { /* silent on auto */ }
    finally {
      driveSyncing = false;
      renderDocs();
      syncDriveUI();
      try { localStorage.setItem(K.STATE, JSON.stringify(state)); } catch { /* ignore */ }
    }
  }, 2400);
}

async function syncAllDocsToDrive() {
  const scriptUrl = String(state.drive?.scriptUrl || '').trim();
  if (!/^https:\/\/script\.google\.com\//i.test(scriptUrl)) {
    switchTab('docs');
    toast('☁️ Google Drive auto-backup සඳහා Apps Script URL එක මෙතන දාන්න');
    return;
  }
  driveSyncing = true;
  syncDriveUI();
  try {
    const activeRec = await saveActiveDoc();
    let count = 0;
    for (const d of docsCache) {
      if (d.id === activeRec.id || !d.syncedAt || d.updatedAt > d.syncedAt) {
        await uploadDocToDrive(d);
        count += 1;
      }
    }
    if (count === 0) {
      await uploadDocToDrive(activeRec);
      count = 1;
    }
    localStorage.setItem(K.STATE, JSON.stringify(state));
    toast(`☁️ ${count} document(s) Google Drive වෙත backup කළා!`);
  } catch (err) {
    toast('⚠ Drive sync failed — Apps Script URL පරීක්ෂා කරන්න');
  } finally {
    driveSyncing = false;
    renderDocs();
    syncDriveUI();
  }
}

/* ---------------- GitHub Live Data Sync ---------------- */
function getGitHubCfg() {
  const g = state.github || {};
  const det = detectGitHubRepo();
  return {
    owner: String(g.owner || det.owner || '').trim(),
    repo: String(g.repo || det.repo || '').trim(),
    branch: String(g.branch || 'main').trim() || 'main',
    path: String(g.path || 'data/studio-data.json').trim() || 'data/studio-data.json',
    autoSave: g.autoSave !== false,
  };
}

function buildGitHubPayload() {
  const cleanState = clone(state);
  cleanState.updatedAt = Date.now();
  return {
    app: 'sticker-studio-pro',
    version: 4,
    exportedAt: Date.now(),
    state: cleanState,
    docs: docsCache,
  };
}

async function applyCloudPayload(data, sourceLabel = 'GitHub') {
  if (!data || !data.state) return false;
  const def = defaultState();
  const incoming = mergeDeep(def, data.state);
  if (!incoming.github?.owner && state.github?.owner) incoming.github.owner = state.github.owner;
  if (!incoming.github?.repo && state.github?.repo) incoming.github.repo = state.github.repo;
  state = incoming;
  GRADES.forEach((g) => { if (!Array.isArray(state.banks[g])) state.banks[g] = defaultBank(g); });
  if (Array.isArray(data.docs)) {
    docsCache = data.docs.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    for (const d of docsCache) await DocDB.put(d);
  }
  try { localStorage.setItem(K.STATE, JSON.stringify(state)); } catch { /* ignore */ }
  fullRefresh();
  pushHistory();
  toast(`🐙 ${sourceLabel} data loaded!`);
  return true;
}

async function fetchGitHubLive(manual = false) {
  const cfg = getGitHubCfg();
  try {
    let payload = null;
    if (ghToken && cfg.owner && cfg.repo) {
      const apiUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${cfg.path}?ref=${encodeURIComponent(cfg.branch)}&t=${Date.now()}`;
      const res = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${ghToken}`, Accept: 'application/vnd.github+json' },
      });
      if (res.ok) {
        const meta = await res.json();
        ghSha = meta.sha || '';
        const bin = atob((meta.content || '').replace(/\s/g, ''));
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        payload = JSON.parse(new TextDecoder().decode(bytes));
      }
    }
    if (!payload) {
      const res = await fetch(`${cfg.path}?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) payload = await res.json();
    }
    if (!payload || !payload.state) {
      if (manual) toast('GitHub හි saved data තවම නැහැ');
      return false;
    }
    const localHasState = Boolean(localStorage.getItem(K.STATE));
    const localTs = state.updatedAt || 0;
    const remoteTs = payload.exportedAt || payload.state?.updatedAt || 0;
    if (manual || !localHasState || remoteTs > localTs) {
      await applyCloudPayload(payload, 'GitHub');
      return true;
    }
    return false;
  } catch {
    if (manual) toast('⚠ GitHub වෙතින් load කරන්න බැරි වුණා');
    return false;
  }
}

async function pushToGitHub(isAuto = false) {
  const cfg = getGitHubCfg();
  if (!ghToken || !cfg.owner || !cfg.repo) {
    if (!isAuto) {
      switchTab('docs');
      toast('🐙 GitHub Token, Username සහ Repo Name දමා Save කරන්න');
    }
    return false;
  }
  ghSyncing = true;
  syncDriveUI();
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${cfg.path}`;
  const headers = {
    Authorization: `Bearer ${ghToken}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  const getSha = async () => {
    const r = await fetch(`${apiUrl}?ref=${encodeURIComponent(cfg.branch)}&t=${Date.now()}`, { headers });
    if (r.ok) { const j = await r.json(); return j.sha || ''; }
    return '';
  };

  try {
    if (!ghSha) ghSha = await getSha();
    const payload = buildGitHubPayload();
    const jsonStr = JSON.stringify(payload, null, 2);
    const bytes = new TextEncoder().encode(jsonStr);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const content = btoa(bin);

    const putBody = (sha) => JSON.stringify({
      message: `Auto-save Sticker Studio Pro data (${docsCache.length} docs)`,
      content,
      branch: cfg.branch,
      ...(sha ? { sha } : {}),
    });

    let res = await fetch(apiUrl, { method: 'PUT', headers, body: putBody(ghSha) });
    if (res.status === 409) {
      ghSha = await getSha();
      res = await fetch(apiUrl, { method: 'PUT', headers, body: putBody(ghSha) });
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const out = await res.json();
    ghSha = out.content?.sha || ghSha;
    state.github.lastSync = Date.now();
    try { localStorage.setItem(K.STATE, JSON.stringify(state)); } catch { /* ignore */ }
    if (!isAuto) toast('🐙 GitHub repo එකට සියලුම data save කළා!');
    return true;
  } catch (err) {
    if (!isAuto) toast(`⚠ GitHub save failed (${err.message})`);
    return false;
  } finally {
    ghSyncing = false;
    syncDriveUI();
  }
}

function scheduleGitHubSync() {
  clearTimeout(ghTimer);
  const cfg = getGitHubCfg();
  if (!cfg.autoSave || !ghToken || !cfg.owner || !cfg.repo) return;
  ghTimer = setTimeout(() => { pushToGitHub(true); }, 2800);
}

function setStatus(t) { $('#saveStatus').textContent = t; }
function saveSoon() {
  clearTimeout(saveTimer);
  setStatus('● Saving…');
  saveTimer = setTimeout(saveNow, 350);
}
function saveNow() {
  state.updatedAt = Date.now();
  try {
    localStorage.setItem(K.STATE, JSON.stringify(state));
    setStatus('✓ Auto-saved');
  } catch (e) {
    setStatus('⚠ Storage full');
    toast('⚠ Storage full — saved logos / sheet batches අඩු කරන්න');
  }
  saveActiveDoc().then(() => {
    scheduleDriveSync();
    scheduleGitHubSync();
  });
}
function saveView() {
  try { localStorage.setItem(K.VIEW, JSON.stringify(view)); } catch (e) { /* ignore */ }
}

function commit() {
  saveSoon();
  pushHistorySoon();
  syncDynamic();
  queueRender();
}

/* ---------------- Toast ---------------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------------- Item builders ---------------- */
function visibleFields(cfg) {
  return cfg.fields.filter((f) => (f.key === 'subject' ? cfg.subjectMode !== 'none' : f.show));
}

function nameSubjectQty(cfg, id) {
  if (cfg.bankQty && id in cfg.bankQty) return clamp(parseInt(cfg.bankQty[id], 10) || 0, 0, 500);
  return (cfg.bankPick || []).includes(id) ? clamp(parseInt(cfg.perSubject, 10) || 1, 1, 500) : 0;
}

function getNameBankSubjects(grade) {
  if (grade === 'all') {
    const out = [];
    GRADES.forEach((g) => {
      (state.banks[g] || []).forEach((s) => out.push({ ...s, _grade: g }));
    });
    return out;
  }
  return (state.banks[grade] || []).map((s) => ({ ...s, _grade: grade }));
}

function nameItems(cfg) {
  const vals = {};
  cfg.fields.forEach((f) => { vals[f.key] = cfg.blank ? '' : f.value || ''; });
  if (cfg.subjectMode === 'bank' && !cfg.blank) {
    const bank = getNameBankSubjects(cfg.bankGrade);
    const out = [];
    bank.forEach((s) => {
      const q = nameSubjectQty(cfg, s.id);
      for (let k = 0; k < q; k++) out.push({ ...vals, subject: s.name });
    });
    if (out.length) return out;
    vals.subject = '';
  }
  const n = clamp(parseInt(cfg.copies, 10) || 1, 1, 500);
  return Array.from({ length: n }, () => ({ ...vals }));
}

function subjectItems(cfg) {
  const bank = state.banks[cfg.grade] || [];
  const nm = fieldVal(state.name, 'name');
  const gr = fieldVal(state.name, 'grade');
  let extra = '';
  if (cfg.extra === 'name') extra = nm;
  else if (cfg.extra === 'name-grade') extra = [nm, gr].filter(Boolean).join(' • ');
  else if (cfg.extra === 'custom') extra = cfg.extraText || '';
  const out = [];
  bank.forEach((s) => {
    const q = clamp(parseInt(cfg.qty[s.id], 10) || 0, 0, 500);
    for (let k = 0; k < q; k++) out.push({ name: s.name, icon: s.icon, extra });
  });
  return out;
}

function accentFor(d, cfg, i) {
  if (cfg.useAccent) return [cfg.accent, tint(cfg.accent, 0.82)];
  const list = d.accents && d.accents.length ? d.accents : [['#334155', '#f1f5f9']];
  const p = list[cfg.mixColors ? i % list.length : 0];
  return [p[0], p[1] || tint(p[0], 0.82)];
}

function makeRibbon(colors, size) {
  const r = h('div', 'st-ribbon');
  r.style.width = `${size}px`;
  r.style.height = `${size}px`;
  const [c1, c2, c3] = colors;
  r.style.background = `linear-gradient(135deg, ${c1} 0 24%, ${c2} 24% 38%, ${c3} 38% 52%, transparent 52%)`;
  return r;
}

/* ---------------- Sinhala Unicode -> FM Converter (100% Verified against FM TTFs) ---------------- */
const UNI_INDEP = {
  '\u0D85': 'w', '\u0D86': 'wd', '\u0D87': 'we', '\u0D88': 'wE',
  '\u0D89': 'b', '\u0D8A': 'B', '\u0D8B': 'W', '\u0D8C': 'W!',
  '\u0D8D': 'R', '\u0D8E': 'RD', '\u0D8F': 'bx', '\u0D90': 'Bx',
  '\u0D91': 't', '\u0D92': 'ta', '\u0D93': 'ft', '\u0D94': 'T', '\u0D95': '\u00B4', '\u0D96': 'T!',
  '\u0D82': 'x', '\u0D83': '#',
};

const UNI_CONS = {
  '\u0D9A': 'l', '\u0D9B': 'L', '\u0D9C': '.', '\u0D9D': '>', '\u0D9E': 'X', '\u0D9F': 'Õ',
  '\u0DA0': 'p', '\u0DA1': 'P', '\u0DA2': 'c', '\u0DA3': 'C', '\u0DA4': '[', '\u0DA5': '{', '\u0DA6': 'J',
  '\u0DA7': 'g', '\u0DA8': 'G', '\u0DA9': 'v', '\u0DAA': 'V', '\u0DAB': 'K', '\u0DAC': '~',
  '\u0DAD': ';', '\u0DAE': ':', '\u0DAF': 'o', '\u0DB0': 'O', '\u0DB1': 'k', '\u0DB3': '|',
  '\u0DB4': 'm', '\u0DB5': 'M', '\u0DB6': 'n', '\u0DB7': 'N', '\u0DB8': 'u', '\u0DB9': 'U',
  '\u0DBA': 'h', '\u0DBB': 'r', '\u0DBD': ',', '\u0DC0': 'j',
  '\u0DC1': 'Y', '\u0DC2': 'I', '\u0DC3': 'i', '\u0DC4': 'y', '\u0DC5': '<', '\u0DC6': 'F',
};

// Precomposed Hal-Kirima (Al-Lakuna) glyphs for round-top consonants in FM fonts
const FM_HAL_GLYPHS = {
  '\u0D9B': '\u00C4', // ඛ් (Ä)
  '\u0DA0': '\u00C9', // ච් (É)
  '\u0DA1': '\u00CA', // ඡ් (Ê)
  '\u0DA2': '\u00FE', // ජ් (þ)
  '\u0DA7': '\u00DC', // ට් (Ü)
  '\u0DA8': '\u2039', // ඨ් (‹)
  '\u0DA9': '\u00E2', // ඩ් (â)
  '\u0DAA': '\u00D9', // ඪ් (Ù)
  '\u0DAB': '\u201C', // ණ් (“)
  '\u0DAC': '\u00E5', // ඬ් (å)
  '\u0DB0': '\u00E8', // ධ් (è)
  '\u0DB6': '\u00ED', // බ් (í)
  '\u0DB8': '\u00EF', // ම් (ï)
  '\u0DB9': '\u00F2', // ඹ් (ò)
  '\u0DBB': '\u00BE', // ර් (¾)
  '\u0DC0': '\u00F5', // ව් (õ)
  KVA: '\u02C9',      // ක්‍ව් (ˉ)
};

// Precomposed Ispilla (ි) & Diga Ispilla (ී) glyphs — verified directly from FMAbhaya x.ttf
const FM_I_GLYPHS = {
  '\u0D9B': ['\u00C5', '\u00C7'], // ඛි (Å), ඛී (Ç)
  '\u0DA0': ['\u00D1', '\u00D6'], // චි (Ñ), චී (Ö)
  '\u0DA1': ['\u00D4', '\u00C2'], // ඡි (Ô), ඡී (Â)
  '\u0DA2': ['\u00FD', '\u00F0'], // ජි (ý), ජී (ð)
  '\u0DA7': ['\u00E1', '\u00E0'], // ටි (á), ටී (à)
  '\u0DA8': ['\u00C0', '\u00C1'], // ඨි (À), ඨී (Á)
  '\u0DA9': ['\u00E4', '\u00E3'], // ඩි (ä), ඩී (ã)
  '\u0DAA': ['\u00CE', '\u00D0'], // ඪි (Î), ඪී (Ð)
  '\u0DAB': ['\u201A', '\u0152'], // ණි (‚), ණී (Œ)
  '\u0DAC': ['\u00E7', '\u00E9'], // ඬි (ç), ඬී (é)
  '\u0DAE': ['\u00D3', '\u00D2'], // ථි (Ó), ථී (Ò)
  '\u0DAF': ['\u00C8', '\u00A7'], // දි (È), දී (§)
  '\u0DB0': ['\u00EA', '\u00EB'], // ධි (ê), ධී (ë)
  '\u0DB3': ['\u00A2', '\u00A3'], // ඳි (¢), ඳී (£)
  '\u0DB5': ['\u00DD', '\u00DA'], // ඵි (Ý), ඵී (Ú)
  '\u0DB6': ['\u00EC', '\u00EE'], // බි (ì), බී (î)
  '\u0DB8': ['\u00F1', '\u00F3'], // මි (ñ), මී (ó)
  '\u0DB9': ['\u00F4', '\u00F6'], // ඹි (ô), ඹී (ö)
  '\u0DBB': ['\u00DF', '\u00CD'], // රි (ß), රී (Í)
  '\u0DC0': ['\u00FA', '\u00F9'], // වි (ú), වී (ù)
  KVA: ['\u00AF', '\u00B0'],      // ක්‍වි (¯), ක්‍වී (°)
};

// Precomposed Paapilla (ු / ූ) glyphs
const FM_U_SPEC = {
  '\u0DA4': ['\u00FB', '\u00FC'], // ඤු (û), ඤූ (ü)
  '\u0DAF': ['\u00FF', '\u00A5'], // දු (ÿ), දූ (¥)
  '\u0DB3': ['\u00F7', '\u00AA'], // ඳු (÷), ඳූ (ª)
  '\u0DBD': ['\u00A8', '\u00C6'], // ලු (¨), ලූ (Æ)
};

// Consonants that take curved-tail Paapilla (= / +) instead of square bottom Paapilla (q / Q)
const FM_U_EQ = new Set(['\u0D9A', '\u0D9C', '\u0D9F', '\u0DA5', '\u0DAD', '\u0DB7', '\u0DBB', '\u0DC1', '\u0DC6']);

// Conjunct ligatures (C1 + ් + ZWJ + C2) present in FM fonts
const FM_CONJUNCTS = {
  '\u0D9A\u0DC2': ['KSHA', '\u00CB'], // ක්‍ෂ (Ë)
  '\u0D9A\u0DC0': ['KVA', '\u00AE'],  // ක්‍ව (®)
  '\u0DAD\u0DC0': ['TVA', '\u2026'],  // ත්‍ව (…)
  '\u0DAD\u0DAE': ['TTHA', '\u2020'], // ත්‍ථ (†)
  '\u0DB1\u0DAF': ['NDA', '\u2021'],  // න්‍ද (‡)
  '\u0DB1\u0DB0': ['NDHA', '\u02C6'], // න්‍ධ (ˆ)
  '\u0DAF\u0DC0': ['DVA', '\u00B1'],  // ද්‍ව (±)
};

// FM Renuka Bold (fmreb_0.ttf) & FM Rukshika (fmrukshi_0.ttf) have swapped s/S, broken a/q, and un-looped outlines on some precomposed slots
const QUIRKY_FM_KEYS = new Set(['fm_renuka', 'fm_rukshika']);
const QUIRKY_SAFE_I = new Set(['\u0DA1', '\u0DA8', '\u0DAA', '\u0DAB', '\u0DAE', '\u0DAF', '\u0DB3', '\u0DB5', '\u0DBB', 'KVA']);
const QUIRKY_SAFE_HAL = new Set(['\u0DA1', '\u0DA2', '\u0DAB', '\u0DBB']);

function unicodeToFM(input, fontKey = '') {
  const quirky = QUIRKY_FM_KEYS.has(fontKey);
  const HAL = quirky ? 'A' : 'a';
  const I_SHORT = quirky ? 'S' : 's';
  const I_LONG = quirky ? 's' : 'S';
  const U_SQ = quirky ? '=' : 'q';
  const U_SQ_LONG = 'Q';

  const halFor = (consKey, fmBase) => {
    if (FM_HAL_GLYPHS[consKey] && (!quirky || QUIRKY_SAFE_HAL.has(consKey))) {
      return FM_HAL_GLYPHS[consKey];
    }
    return fmBase + HAL;
  };
  const iFor = (consKey, fmBase, long) => {
    if (FM_I_GLYPHS[consKey] && (!quirky || QUIRKY_SAFE_I.has(consKey))) {
      return FM_I_GLYPHS[consKey][long ? 1 : 0];
    }
    return fmBase + (long ? I_LONG : I_SHORT);
  };

  let out = '';
  let i = 0;
  const n = input.length;

  while (i < n) {
    // 1. Repaya: ර + ් + ZWJ + consonant
    let hasRepaya = false;
    if (input[i] === '\u0DBB' && input[i + 1] === '\u0DCA' && input[i + 2] === '\u200D' && UNI_CONS[input[i + 3]]) {
      hasRepaya = true;
      i += 3;
    }

    // 2. Consonant (or conjunct ligature C1 + ් + ZWJ + C2)
    let consKey = input[i];
    let fmBase = UNI_CONS[consKey];
    let step = 1;
    if (fmBase && input[i + 1] === '\u0DCA' && input[i + 2] === '\u200D' && input[i + 3]) {
      const conj = FM_CONJUNCTS[consKey + input[i + 3]];
      if (conj) {
        consKey = conj[0];
        fmBase = conj[1];
        step = 4;
      }
    }

    if (fmBase) {
      i += step;
      // Optional rakaransaya (්‍ර) or yansaya (්‍ය), or touching consonant
      let medial = '';
      if (input[i] === '\u0DCA' && input[i + 1] === '\u200D') {
        if (input[i + 2] === '\u0DBB') {
          medial = '%';
          i += 3;
        } else if (input[i + 2] === '\u0DBA') {
          medial = 'H';
          i += 3;
        } else {
          // Touching consonant without dedicated ligature: emit clean hal-form and continue to next consonant
          if (hasRepaya) out += '\u00BE';
          out += halFor(consKey, fmBase);
          i += 2;
          continue;
        }
      }

      let sign = input[i] || '';
      const isSign = (sign >= '\u0DCA' && sign <= '\u0DDF') || sign === '\u0DF2' || sign === '\u0DF3';
      if (isSign) {
        i += 1;
        // Skip optional ZWNJ immediately after hal-kirima (e.g. ර + ් + ZWNJ + ධ)
        if (sign === '\u0DCA' && input[i] === '\u200C') i += 1;
      }

      // If repaya precedes a syllable that already has a top mark (ි, ී, ්, ේ), use ර් (¾) before the syllable so marks never collide
      const hasTopMark = sign === '\u0DCA' || sign === '\u0DD2' || sign === '\u0DD3' || sign === '\u0DDA';
      const repPrefix = hasRepaya && hasTopMark ? '\u00BE' : '';
      const repMark = hasRepaya && !hasTopMark ? '_' : '';

      // Special dedicated glyphs: ශ්‍රී (›) and ද්‍ර (ø)
      if (consKey === '\u0DC1' && medial === '%' && sign === '\u0DD3') {
        out += repPrefix + '\u203A';
        continue;
      }
      if (consKey === '\u0DAF' && medial === '%' && sign !== '\u0DD2' && sign !== '\u0DD3' && sign !== '\u0DD4' && sign !== '\u0DD6') {
        const dra = '\u00F8';
        if (!isSign) out += repPrefix + dra + repMark;
        else if (sign === '\u0DCA') out += repPrefix + dra + HAL;
        else if (sign === '\u0DCF') out += repPrefix + dra + repMark + 'd';
        else if (sign === '\u0DD0') out += repPrefix + dra + repMark + 'e';
        else if (sign === '\u0DD1') out += repPrefix + dra + repMark + 'E';
        else if (sign === '\u0DD9') out += repPrefix + 'f' + dra + repMark;
        else if (sign === '\u0DDA') out += repPrefix + 'f' + dra + HAL;
        else if (sign === '\u0DDB') out += repPrefix + 'ff' + dra + repMark;
        else if (sign === '\u0DDC') out += repPrefix + 'f' + dra + repMark + 'd';
        else if (sign === '\u0DDD') out += repPrefix + 'f' + dra + repMark + 'd' + HAL;
        else if (sign === '\u0DDE') out += repPrefix + 'f' + dra + repMark + '!';
        else out += repPrefix + dra + repMark;
        continue;
      }

      const core = fmBase + medial;
      if (!isSign) {
        out += repPrefix + core + repMark;
      } else if (sign === '\u0DCA') {
        if (medial === '') out += repPrefix + halFor(consKey, fmBase);
        else if (medial === '%') out += repPrefix + (FM_HAL_GLYPHS[consKey] && (!quirky || QUIRKY_SAFE_HAL.has(consKey)) ? FM_HAL_GLYPHS[consKey] + '%' : fmBase + '%' + HAL);
        else out += repPrefix + core + HAL;
      } else if (sign === '\u0DCF') {
        out += repPrefix + core + repMark + 'd';
      } else if (sign === '\u0DD0') {
        if (medial === '' && consKey === '\u0DBB') out += repPrefix + '/' + repMark;
        else out += repPrefix + core + repMark + 'e';
      } else if (sign === '\u0DD1') {
        if (medial === '' && consKey === '\u0DBB') out += repPrefix + '?' + repMark;
        else out += repPrefix + core + repMark + 'E';
      } else if (sign === '\u0DD2' || sign === '\u0DD3') {
        const long = sign === '\u0DD3';
        if (medial === '') {
          out += repPrefix + iFor(consKey, fmBase, long);
        } else if (medial === '%') {
          if (FM_I_GLYPHS[consKey] && (!quirky || QUIRKY_SAFE_I.has(consKey))) {
            out += repPrefix + FM_I_GLYPHS[consKey][long ? 1 : 0] + '%';
          } else {
            out += repPrefix + fmBase + '%' + (long ? I_LONG : I_SHORT);
          }
        } else {
          out += repPrefix + core + (long ? I_LONG : I_SHORT);
        }
      } else if (sign === '\u0DD4' || sign === '\u0DD6') {
        const long = sign === '\u0DD6';
        if (medial === '' && FM_U_SPEC[consKey]) {
          out += repPrefix + FM_U_SPEC[consKey][long ? 1 : 0] + repMark;
        } else if (medial === '%' || (medial === '' && FM_U_EQ.has(consKey))) {
          out += repPrefix + core + (long ? '+' : '=') + repMark;
        } else {
          out += repPrefix + core + (long ? U_SQ_LONG : U_SQ) + repMark;
        }
      } else if (sign === '\u0DD8') {
        out += repPrefix + core + repMark + 'D';
      } else if (sign === '\u0DF2') {
        out += repPrefix + core + repMark + 'DD';
      } else if (sign === '\u0DD9') {
        out += repPrefix + 'f' + core + repMark;
      } else if (sign === '\u0DDA') {
        if (medial === '') out += repPrefix + 'f' + halFor(consKey, fmBase);
        else if (medial === '%') out += repPrefix + 'f' + (FM_HAL_GLYPHS[consKey] && (!quirky || QUIRKY_SAFE_HAL.has(consKey)) ? FM_HAL_GLYPHS[consKey] + '%' : fmBase + '%' + HAL);
        else out += repPrefix + 'f' + core + HAL;
      } else if (sign === '\u0DDB') {
        out += repPrefix + 'ff' + core + repMark;
      } else if (sign === '\u0DDC') {
        out += repPrefix + 'f' + core + repMark + 'd';
      } else if (sign === '\u0DDD') {
        out += repPrefix + 'f' + core + repMark + 'd' + HAL;
      } else if (sign === '\u0DDE') {
        out += repPrefix + 'f' + core + repMark + '!';
      } else if (sign === '\u0DDF' || sign === '\u0DF3') {
        out += repPrefix + core + repMark + '!';
      } else {
        out += repPrefix + core + repMark;
      }
      continue;
    }

    // 3. Independent vowels / anusvara / visarga
    if (UNI_INDEP[input[i]]) {
      let ind = UNI_INDEP[input[i]];
      if (quirky && ind === 'ta') ind = 'tA';
      out += ind;
      i += 1;
      continue;
    }

    // 4. Stray ZWJ/ZWNJ or other char
    if (input[i] !== '\u200D' && input[i] !== '\u200C') out += input[i];
    i += 1;
  }
  return out;
}

function setStickerText(el, rawText, cfg) {
  el.textContent = '';
  const text = String(rawText ?? '');
  if (!text) return;
  const entry = fontEntry(cfg.font);
  if (!entry.fm) {
    el.textContent = text;
    return;
  }
  // Direct FM Keyboard mode: pass raw legacy keystrokes directly to the FM font
  if (cfg.fmDirect && !/[\u0D80-\u0DFF]/.test(text)) {
    const sp = document.createElement('span');
    sp.className = 'fm-seg';
    sp.style.fontFamily = `'${entry.fm}', 'Abhaya Libre', serif`;
    sp.style.textTransform = 'none';
    sp.textContent = text;
    el.appendChild(sp);
    return;
  }
  const latinFont = "'Abhaya Libre','Inter','Noto Sans Sinhala',sans-serif";
  const parts = text.split(/([\u0D80-\u0DFF\u200D\u200C]+)/);
  parts.forEach((part) => {
    if (!part) return;
    if (/[\u0D80-\u0DFF]/.test(part)) {
      const sp = document.createElement('span');
      sp.className = 'fm-seg';
      sp.style.fontFamily = `'${entry.fm}', 'Abhaya Libre', serif`;
      sp.style.textTransform = 'none';
      sp.textContent = unicodeToFM(part, cfg.font);
      el.appendChild(sp);
    } else {
      const sp = document.createElement('span');
      sp.className = 'latin-seg';
      sp.style.fontFamily = latinFont;
      sp.textContent = part;
      el.appendChild(sp);
    }
  });
}

function applyBoxExtras(el, cfg, a) {
  const m = cfg.borderMode || 'auto';
  if (m === 'double') el.style.border = `3.5px double ${a}`;
  else if (m === 'solid') el.style.border = `1.8px solid ${a}`;
  else if (m === 'thick') el.style.border = `3.5px solid ${a}`;
  else if (m === 'dashed') el.style.border = `2px dashed ${a}`;
  if (cfg.shadow) el.style.boxShadow = '0 2px 8px rgba(15, 23, 42, 0.14)';
}

/* ---------------- Render: Name Sticker ---------------- */
function logoTransform(pos, x, y) {
  const ix = Math.round(num(x, 0));
  const iy = Math.round(num(y, 0));
  if (pos === 'free') return `translate(calc(-50% + ${ix}px), calc(-50% + ${iy}px))`;
  return ix || iy ? `translate(${ix}px, ${iy}px)` : '';
}

function renderNameSticker(cfg, item, i) {
  const d = designOf(cfg.design);
  const [a, b] = accentFor(d, cfg, i);
  const wIn = clamp(num(cfg.w, 3.9), 0.8, 8);
  const hIn = clamp(num(cfg.h, 1.5), 0.4, 5);

  const st = h('div', 'st');
  st.style.setProperty('--a', a);
  st.style.setProperty('--b', b);
  Object.assign(st.style, d.frame);
  applyBoxExtras(st, cfg, a);
  st.style.width = `${wIn}in`;
  st.style.height = `${hIn}in`;
  st.style.fontFamily = fontCss(cfg.font);

  const panel = h('div', 'st-panel');
  Object.assign(panel.style, d.panel);
  if (!d.panel.inset) panel.style.inset = '0';
  if (cfg.useBg) panel.style.background = cfg.bg;
  st.appendChild(panel);

  if (cfg.ribbon) st.appendChild(makeRibbon(cfg.ribbonColors, Math.round(hIn * 96 * 0.42)));

  // Character
  let reserveL = 0;
  let reserveR = 0;
  let charPos = null;
  const chars = cfg.charMode === 'none' ? [] : cfg.charMode === 'custom' ? [cfg.charEmoji] : d.chars || [];
  if (chars.length) {
    const ch = chars[cfg.mixColors ? i % chars.length : 0];
    charPos = cfg.charPos === 'auto' ? d.charPos || 'br' : cfg.charPos;
    const size = clamp(num(cfg.charSize, 34), 10, 120);
    const s = h('span', 'st-deco st-char', ch);
    s.style.fontSize = `${size}px`;
    Object.assign(s.style, POS[charPos] || POS.br);
    st.appendChild(s);
    const res = size * 0.85;
    if (['l', 'tl', 'bl'].includes(charPos)) reserveL = res;
    else reserveR = res;
  }
  if (cfg.deco && d.deco) {
    d.deco.forEach((x) => {
      if (x.pos === charPos) return;
      const s = h('span', 'st-deco', x.e);
      s.style.fontSize = `${x.size}px`;
      Object.assign(s.style, POS[x.pos]);
      st.appendChild(s);
    });
  }

  // Image
  let imgEl = null;
  if (cfg.image && cfg.imagePos !== 'none') {
    const pos = cfg.imagePos || 'left';
    imgEl = h('img', pos === 'watermark' ? 'st-watermark' : pos === 'free' ? 'st-img-free' : 'st-img');
    imgEl.src = cfg.image;
    imgEl.alt = '';
    imgEl.draggable = false;
    imgEl.dataset.logoImg = '1';
    imgEl.dataset.logoPos = pos;
    const s = pos === 'watermark'
      ? Math.round(clamp(num(cfg.imageSize, 62), 16, 200) * 1.55)
      : clamp(num(cfg.imageSize, 62), 14, 200);
    imgEl.style.width = `${s}px`;
    imgEl.style.height = `${s}px`;
    const tf = logoTransform(pos, cfg.imageX, cfg.imageY);
    if (tf) imgEl.style.transform = tf;
  }

  // Body
  const body = h('div', 'st-body');
  body.style.color = cfg.textColor;
  body.style.lineHeight = String(num(cfg.lineH, 1.15));
  if (cfg.italic) body.style.fontStyle = 'italic';
  if (cfg.upper) body.style.textTransform = 'uppercase';

  const sc = num(cfg.scale, 100) / 100;
  const style = cfg.fieldStyle || 'plain';
  const lang = cfg.labelLang || 'si';
  const align = cfg.align || 'center';
  const labelOf = (f) => (lang === 'en' ? f.en : lang === 'both' ? `${f.si} / ${f.en}` : f.si);
  const weightOf = (f) => (cfg.bold ? (f.key === 'name' ? 800 : 700) : f.bold ? 700 : 400);
  const sizeOf = (f) => clamp(num(f.size, 15), 5, 80) * sc;
  const flexAlign = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';

  const addHeader = () => {
    if (!cfg.header) return;
    const hd = h('div', 'st-header fs fit');
    setStickerText(hd, cfg.header, cfg);
    hd.style.fontSize = `${clamp(num(cfg.headerSize, 15), 6, 40) * sc}px`;
    hd.style.color = cfg.labelColor;
    hd.style.textAlign = align;
    body.appendChild(hd);
  };

  const fields = visibleFields(cfg);
  if (style === 'plain') {
    body.style.alignItems = flexAlign;
    body.style.textAlign = align;
    addHeader();
    fields.forEach((f) => {
      const v = String(item[f.key] || '').trim();
      if (!v) return;
      const ln = h('div', 'st-line fs fit');
      setStickerText(ln, v, cfg);
      ln.style.fontSize = `${sizeOf(f)}px`;
      ln.style.fontWeight = weightOf(f);
      if (cfg.underline) ln.style.textDecoration = 'underline';
      body.appendChild(ln);
    });
  } else if (style === 'pill') {
    body.classList.add('pills');
    addHeader();
    fields.forEach((f) => {
      const v = String(item[f.key] || '').trim();
      const p = h('div', 'st-pill fs fit');
      p.style.fontSize = `${sizeOf(f)}px`;
      p.style.justifyContent = flexAlign;
      if (lang !== 'none') {
        const l = h('span', 'st-plab');
        setStickerText(l, `${labelOf(f)}:`, cfg);
        l.style.color = cfg.labelColor;
        p.appendChild(l);
      }
      const vv = h('span', 'st-pval');
      if (v) setStickerText(vv, v, cfg);
      else vv.textContent = '\u00a0';
      vv.style.fontWeight = weightOf(f);
      if (cfg.underline) vv.style.textDecoration = 'underline';
      p.appendChild(vv);
      body.appendChild(p);
    });
  } else {
    body.classList.add('grid', style === 'line' ? 'ls-line' : 'ls-dotted');
    if (lang === 'none') body.style.gridTemplateColumns = 'minmax(0,1fr)';
    body.style.setProperty('--line', `${cfg.labelColor}aa`);
    addHeader();
    fields.forEach((f) => {
      const v = String(item[f.key] || '').trim();
      const fs = sizeOf(f);
      if (lang !== 'none') {
        const l = h('span', 'st-lab fs');
        setStickerText(l, labelOf(f), cfg);
        l.style.fontSize = `${fs * 0.82}px`;
        l.style.color = cfg.labelColor;
        const c = h('span', 'st-colon fs', ':');
        c.style.fontSize = `${fs * 0.82}px`;
        c.style.color = cfg.labelColor;
        body.append(l, c);
      }
      const val = h('span', 'st-val fs fit');
      if (v) setStickerText(val, v, cfg);
      else val.textContent = '\u00a0';
      val.style.fontSize = `${fs}px`;
      val.style.fontWeight = weightOf(f);
      val.style.textAlign = align;
      if (cfg.underline) val.style.textDecoration = 'underline';
      body.appendChild(val);
    });
  }

  if (imgEl && cfg.imagePos === 'watermark') panel.appendChild(imgEl);
  if (imgEl && cfg.imagePos === 'left') panel.appendChild(imgEl);
  panel.appendChild(body);
  if (imgEl && cfg.imagePos === 'right') panel.appendChild(imgEl);
  if (imgEl && cfg.imagePos === 'free') st.appendChild(imgEl);
  panel.style.paddingLeft = `calc(3mm + ${reserveL}px)`;
  panel.style.paddingRight = `calc(3mm + ${reserveR}px)`;
  return st;
}

/* ---------------- Render: Subject Tag (auto width) ---------------- */
function renderSubjectTag(cfg, item, i) {
  const d = designOf(cfg.design);
  const [a, b] = accentFor(d, cfg, i);
  const sc = num(cfg.scale, 100) / 100;
  const fs = clamp(num(cfg.size, 21), 6, 90) * sc;

  const sj = h('div', 'sj');
  sj.style.setProperty('--a', a);
  sj.style.setProperty('--b', b);
  Object.assign(sj.style, d.frame);
  applyBoxExtras(sj, cfg, a);
  sj.style.padding = d.panel.inset || '0';
  sj.style.fontFamily = fontCss(cfg.font);

  const { inset, ...panelStyle } = d.panel;
  const panel = h('div', 'sj-panel');
  Object.assign(panel.style, panelStyle);
  if (cfg.useBg) panel.style.background = cfg.bg;
  const padScale = cfg.autoPad !== false ? clamp(fs / 21, 0.55, 2.2) : 1;
  const pxMm = clamp(num(cfg.padX, 4), 0, 30) * padScale;
  const pyMm = clamp(num(cfg.padY, 1.75), 0, 20) * padScale;
  const ribPad = cfg.ribbon ? Math.max(pxMm, (fs * 0.95) / 3.78) : pxMm;
  panel.style.padding = `${pyMm.toFixed(2)}mm ${pxMm.toFixed(2)}mm ${pyMm.toFixed(2)}mm ${ribPad.toFixed(2)}mm`;
  panel.style.justifyContent = cfg.align === 'left' ? 'flex-start' : cfg.align === 'right' ? 'flex-end' : 'center';

  if (cfg.icons && item.icon) {
    const ic = h('span', 'sj-icon fs', item.icon);
    ic.style.fontSize = `${fs * 1.05}px`;
    panel.appendChild(ic);
  }

  const col = h('div', 'sj-text');
  col.style.color = cfg.textColor;
  col.style.textAlign = cfg.align;
  col.style.alignItems = cfg.align === 'left' ? 'flex-start' : cfg.align === 'right' ? 'flex-end' : 'center';
  if (cfg.italic) col.style.fontStyle = 'italic';
  if (cfg.upper) col.style.textTransform = 'uppercase';

  const nm = h('div', 'sj-name fs fit');
  setStickerText(nm, item.name, cfg);
  nm.style.fontSize = `${fs}px`;
  nm.style.fontWeight = cfg.bold ? 700 : 400;
  if (cfg.underline) nm.style.textDecoration = 'underline';
  col.appendChild(nm);

  if (item.extra) {
    const ex = h('div', 'sj-extra fs fit');
    setStickerText(ex, item.extra, cfg);
    ex.style.fontSize = `${fs * clamp(num(cfg.extraScale, 52), 20, 100) / 100}px`;
    ex.style.color = cfg.labelColor;
    ex.style.fontWeight = 600;
    col.appendChild(ex);
  }
  panel.appendChild(col);

  if (cfg.deco) {
    const chars = d.chars && d.chars.length ? d.chars : ['⭐'];
    const ch = h('span', 'sj-icon fs', chars[cfg.mixColors ? i % chars.length : 0]);
    ch.style.fontSize = `${fs * 1.1}px`;
    panel.appendChild(ch);
  }
  sj.appendChild(panel);

  if (cfg.ribbon) sj.appendChild(makeRibbon(cfg.ribbonColors, Math.round(fs * 1.5)));

  if (cfg.widthMode === 'fixed') sj.style.width = `${clamp(num(cfg.fixedW, 2.2), 0.4, 8)}in`;
  sj.style.minWidth = `${clamp(num(cfg.minW, 0), 0, 8)}in`;
  return sj;
}

/* ---------------- Auto-fit ---------------- */
function shrink(el, f) {
  el.style.fontSize = `${(parseFloat(el.style.fontSize) * f).toFixed(2)}px`;
}
function fitName(st) {
  const body = $('.st-body', st);
  if (!body) return;
  const all = $$('.fs', body);
  let g = 0;
  while (body.scrollHeight > body.clientHeight + 1 && g++ < 18) all.forEach((e) => shrink(e, 0.93));
  $$('.fit', body).forEach((e) => {
    let k = 0;
    while (e.scrollWidth > e.clientWidth + 1 && k++ < 26) shrink(e, 0.94);
  });
}
function fitSubject(sj) {
  $$('.fit', sj).forEach((e) => {
    let k = 0;
    while (e.scrollWidth > e.clientWidth + 1 && k++ < 26) shrink(e, 0.94);
  });
}

/* ---------------- A4 Pagination ---------------- */
const A4W = 793.7;
const A4H = 1122.5;

function capacity(w, hh) {
  const m = num(state.print.margin, 4.5);
  const g = num(state.print.gap, 2.5);
  const cw = 210 - 2 * m;
  const ch = 297 - 2 * m;
  const cols = Math.max(1, Math.floor((cw + g) / (w * 25.4 + g) + 1e-6));
  const rows = Math.max(1, Math.floor((ch + g) / (hh * 25.4 + g) + 1e-6));
  return { cols, rows, total: cols * rows };
}

function fitZoom() {
  const vp = $('#viewport');
  return clamp((vp.clientWidth - 40) / A4W, 0.2, 1.6);
}
const currentZoom = () => (view.zoom > 0 ? view.zoom : fitZoom());

function paginate(blocks) {
  const P = state.print;
  const margin = clamp(num(P.margin, 4.5), 0, 20);
  const gap = clamp(num(P.gap, 2.5), 0, 15);
  const z = currentZoom();
  const pagesEl = $('#pages');
  const measure = $('#measure');
  pagesEl.innerHTML = '';
  measure.innerHTML = '';
  measure.style.width = `${210 - 2 * margin}mm`;

  let pageCount = 0;
  let stickerCount = 0;
  let flow = null;
  let content = null;
  let sec = null;

  const newPage = () => {
    const stage = h('div', 'a4-stage');
    stage.style.width = `${A4W * z}px`;
    stage.style.height = `${A4H * z}px`;
    const page = h('div', `a4-page${P.guides !== 'none' ? ` guides-${P.guides}` : ''}`);
    page.style.transform = `scale(${z})`;
    page.style.setProperty('--gap', `${gap}mm`);
    content = h('div', 'a4-content');
    content.style.inset = `${margin}mm`;
    content.style.setProperty('--offx', `${num(P.offX, 0)}mm`);
    content.style.setProperty('--offy', `${num(P.offY, 0)}mm`);
    flow = h('div', 'a4-flow');
    flow.style.gap = `${gap}mm`;
    content.appendChild(flow);
    page.appendChild(content);
    stage.appendChild(page);
    pageCount += 1;
    stage.appendChild(h('div', 'a4-num no-print', `Page ${pageCount}`));
    pagesEl.appendChild(stage);
    sec = null;
  };
  const newSec = (block) => {
    sec = h('div', `a4-sec sec-${block.kind}`);
    sec.style.gap = `${gap}mm`;
    sec.style.justifyContent = block.kind === 'subject' && block.cfg.sheetAlign !== 'center' ? 'flex-start' : 'center';
    flow.appendChild(sec);
  };

  newPage();
  blocks.forEach((block) => {
    if (!block.items || !block.items.length) return;
    const nodes = block.items.map((it, i) => (block.kind === 'name' ? renderNameSticker(block.cfg, it, i) : renderSubjectTag(block.cfg, it, i)));
    nodes.forEach((n) => measure.appendChild(n));
    if (block.kind === 'name') {
      if (block.cfg.autoFit !== false) nodes.forEach(fitName);
    } else {
      nodes.forEach(fitSubject);
      if (block.cfg.widthMode === 'uniform') {
        const mx = Math.max(...nodes.map((n) => n.getBoundingClientRect().width));
        nodes.forEach((n) => { n.style.width = `${Math.ceil(mx)}px`; });
      }
    }
    newSec(block);
    nodes.forEach((n) => {
      sec.appendChild(n);
      if (flow.offsetHeight > content.clientHeight + 0.5) {
        const alone = sec.children.length === 1 && flow.children.length === 1;
        if (!alone) {
          sec.removeChild(n);
          if (!sec.children.length) sec.remove();
          newPage();
          newSec(block);
          sec.appendChild(n);
        }
      }
      stickerCount += 1;
    });
  });
  measure.innerHTML = '';

  if (!stickerCount) {
    const empty = h('div', 'a4-empty no-print');
    empty.innerHTML = view.previewMode === 'sheet'
      ? '<b>🗂️</b>A4 Sheet එක හිස්.<br>Name Tags / Subject Tags වල “➕ Add to A4 Sheet” ඔබන්න.'
      : '<b>📘</b>Subject එකක්වත් තෝරලා නැහැ.<br>විෂයන් අසල ඇති + ඔබන්න.';
    $('.a4-page', pagesEl).appendChild(empty);
  }
  return { pageCount, stickerCount };
}

let renderQueued = false;
function queueRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    renderPreview();
  });
}

function renderPreview() {
  let blocks = [];
  let label = '';
  if (view.previewMode === 'sheet') {
    blocks = state.sheet.map((b) => ({ kind: b.kind, cfg: b.cfg, items: b.items }));
    label = '🗂️ A4 Sheet';
  } else if (ctx() === 'subject') {
    blocks = [{ kind: 'subject', cfg: state.subject, items: subjectItems(state.subject) }];
    label = '📘 Subject Tags · Live';
  } else {
    blocks = [{ kind: 'name', cfg: state.name, items: nameItems(state.name) }];
    label = '🏷️ Name Tags · Live';
  }
  const vp = $('#viewport');
  if (vp) vp.classList.toggle('live-name', view.previewMode === 'live' && ctx() === 'name');
  const r = paginate(blocks);
  $('#previewMeta').textContent = `${label} — ${r.stickerCount} sticker${r.stickerCount === 1 ? '' : 's'} · ${r.pageCount} A4 page${r.pageCount === 1 ? '' : 's'}`;
  $('#zoomVal').textContent = view.zoom > 0 ? `${Math.round(view.zoom * 100)}%` : `Fit ${Math.round(currentZoom() * 100)}%`;

  const warn = $('#previewWarn');
  const nameBlocks = blocks.filter((b) => b.kind === 'name' && b.items.length);
  const bad = nameBlocks.find((b) => capacity(num(b.cfg.w, 3.9), num(b.cfg.h, 1.5)).cols < 2 && num(b.cfg.w, 3.9) <= 4.2);
  if (bad) {
    warn.hidden = false;
    warn.textContent = '⚠ තීරු 2ක් ගැලපෙන්නේ නෑ — Settings වල margin / gap අඩු කරන්න, නැත්නම් width 3.9" කරන්න';
  } else {
    warn.hidden = true;
  }
}

/* ---------------- UI: dynamic syncing ---------------- */
function syncInputs(root = document) {
  const c = ctx();
  $$('[data-bind],[data-cbind]', root).forEach((el) => {
    const p = el.dataset.bind || `${c}.${el.dataset.cbind}`;
    const v = getPath(state, p);
    if (el.type === 'checkbox') {
      el.checked = !!v;
      return;
    }
    if (el === document.activeElement && (el.type === 'text' || el.type === 'number' || el.type === 'search' || el.tagName === 'TEXTAREA')) return;
    const s = v == null ? '' : String(v);
    if (el.value !== s) el.value = s;
  });
  syncPreset();
}

function syncDynamic() {
  const c = ctx();
  $$('[data-out]').forEach((el) => { const v = getPath(state, el.dataset.out); el.textContent = v == null ? '' : v; });
  $$('[data-cset]').forEach((el) => el.classList.toggle('active', String(getPath(state, `${c}.${el.dataset.cset}`)) === el.dataset.val));
  $$('[data-ctoggle]').forEach((el) => el.classList.toggle('active', !!getPath(state, `${c}.${el.dataset.ctoggle}`)));
  $$('[data-set]').forEach((el) => el.classList.toggle('active', String(getPath(state, el.dataset.set) ?? '') === el.dataset.val));
  $$('[data-if]').forEach((el) => {
    const [p, vals] = el.dataset.if.split(':');
    el.classList.toggle('hidden', !vals.split(',').includes(String(getPath(state, p))));
  });
  $$('[data-if-has]').forEach((el) => el.classList.toggle('hidden', !getPath(state, el.dataset.ifHas)));
  $$('[data-ctx]').forEach((el) => el.classList.toggle('hidden', el.dataset.ctx !== c));
  $$('[data-tab].rail-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === view.tab));
  $$('.tab').forEach((p) => p.classList.toggle('active', p.dataset.panel === view.tab));
  $$('[data-act="preview-live"]').forEach((b) => b.classList.toggle('active', view.previewMode === 'live'));
  $$('[data-act="preview-sheet"]').forEach((b) => b.classList.toggle('active', view.previewMode === 'sheet'));
  $('#ribbonCtx').textContent = c === 'subject' ? '📘 Subject Tags' : '🏷️ Name Tags';
  $$('.emoji-grid button').forEach((b) => b.classList.toggle('active', b.dataset.val === state.name.charEmoji));
  $$('.logo-th').forEach((b) => b.classList.toggle('active', state.logos[+b.dataset.idx] === state.name.image));

  const n = state.sheet.length;
  $('#sheetBadge').textContent = n;
  $('#sheetBadge').classList.toggle('hidden', n === 0);
  $('#sheetBadge2').textContent = state.sheet.reduce((s, x) => s + x.items.length, 0);

  const cap = capacity(num(state.name.w, 3.9), num(state.name.h, 1.5));
  $('#capInfo').textContent = `A4 එකට ${cap.cols} × ${cap.rows} = ${cap.total} stickers`;
  const total = subjectItems(state.subject).length;
  $('#subjSummary').textContent = `${total} tags selected`;
  const nbTotal = getNameBankSubjects(state.name.bankGrade).reduce((sum, s) => sum + nameSubjectQty(state.name, s.id), 0);
  $('#nameSubjSummary').textContent = `${nbTotal} selected`;
  const fmBadge = $('#fmModeWrap');
  if (fmBadge) fmBadge.classList.toggle('hidden', !isFMKey(state[c].font));
  syncDriveUI();
  syncUndo();
}

function syncDriveUI() {
  const titleEl = $('#docTitleInput');
  if (titleEl && titleEl !== document.activeElement) titleEl.value = state.docTitle || 'Untitled Document';

  const ghTokEl = $('#ghTokenInput');
  if (ghTokEl && ghTokEl !== document.activeElement && ghTokEl.value !== ghToken) ghTokEl.value = ghToken;

  const ghCfg = getGitHubCfg();
  const ghReady = Boolean(ghToken && ghCfg.owner && ghCfg.repo);
  const ghBtn = $('#ghStatusBtn');
  const ghMeta = $('#ghSyncMeta');
  ghBtn.classList.toggle('connected', ghReady && !ghSyncing);
  ghBtn.classList.toggle('syncing', ghSyncing);
  if (ghSyncing) {
    ghBtn.textContent = '🐙 Saving…';
    ghMeta.textContent = 'Committing to GitHub…';
  } else if (ghReady) {
    const gt = state.github?.lastSync ? new Date(state.github.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Ready';
    ghBtn.textContent = '🐙 GitHub ✓';
    ghMeta.textContent = `Connected (${ghCfg.owner}/${ghCfg.repo}) · ${gt}`;
  } else {
    ghBtn.textContent = '🐙 GitHub';
    ghMeta.textContent = ghCfg.owner ? `${ghCfg.owner}/${ghCfg.repo} (Token needed)` : 'Setup needed';
  }

  const dc = docsCache.length;
  $('#docsBadge').textContent = String(dc);
  $('#docsCountPill').textContent = `${dc} document${dc === 1 ? '' : 's'}`;

  const folderUrl = state.drive?.folderUrl || DEFAULT_DRIVE_URL;
  const fid = extractDriveFolderId(folderUrl);
  $('#driveFolderIdLabel').textContent = fid;
  $('#driveFolderOpenLink').href = folderUrl;

  const hasScript = /^https:\/\/script\.google\.com\//i.test(String(state.drive?.scriptUrl || '').trim());
  const btn = $('#driveStatusBtn');
  const meta = $('#driveSyncMeta');
  btn.classList.toggle('connected', hasScript && !driveSyncing);
  btn.classList.toggle('syncing', driveSyncing);
  if (driveSyncing) {
    btn.textContent = '☁️ Syncing…';
    meta.textContent = 'Syncing to Drive…';
  } else if (hasScript) {
    const t = state.drive?.lastSync ? new Date(state.drive.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Ready';
    btn.textContent = `☁️ Drive ✓`;
    meta.textContent = `Connected · ${t}`;
  } else {
    btn.textContent = '☁️ Drive';
    meta.textContent = 'Setup needed';
  }
}

function syncPreset() {
  const sel = $('#namePreset');
  const key = `${num(state.name.w, 0)}x${num(state.name.h, 0)}`;
  const has = Array.from(sel.options).some((o) => o.value === key);
  sel.value = has ? key : 'custom';
}

/* ---------------- UI: renderers ---------------- */
function renderFontOptions() {
  const sel = $('#ribbonFont');
  const group = (label, entries) => `<optgroup label="${esc(label)}">${entries.map(([k, f]) => `<option value="${esc(k)}">${esc(f.label)}</option>`).join('')}</optgroup>`;
  const all = Object.entries(FONTS);
  sel.innerHTML = group('FM Sinhala Fonts (Bundled 26)', all.filter(([, f]) => f.g === 'fm'))
    + group('සිංහල Google Fonts', all.filter(([, f]) => f.g === 'si'))
    + group('English Google Fonts', all.filter(([, f]) => f.g === 'en'))
    + (Object.keys(customFontMap).length ? group('Uploaded fonts', Object.entries(customFontMap)) : '');

  const list = $('#customFontsList');
  list.innerHTML = customFonts.length ? '' : '<div class="empty">Custom fonts නැහැ.</div>';
  customFonts.forEach((f, i) => {
    const row = h('div', 'l-item');
    row.innerHTML = `<div class="l-main"><span class="l-ic">🔤</span><div><strong>${esc(f.name)}</strong><small>Uploaded font</small></div></div>
      <div class="l-actions"><button type="button" class="icon-sm del" data-act="font-del" data-idx="${i}" title="Remove">✕</button></div>`;
    list.appendChild(row);
  });
}

function renderCatChips() {
  ['name', 'subj'].forEach((t) => {
    const box = $(`#${t}CatChips`);
    const cur = view[`${t}Cat`];
    box.innerHTML = CATS.map(([k, l]) => `<button type="button" class="chip${cur === k ? ' active' : ''}" data-act="cat" data-target="${t}" data-val="${k}">${l}</button>`).join('');
  });
}

function galleryNameCfg(d) {
  const base = clone(state.name);
  return {
    ...base, design: d.id, fieldStyle: d.field || 'plain', ribbon: !!d.ribbon, textColor: d.text, labelColor: d.label,
    useAccent: false, useBg: false, mixColors: false, borderMode: 'auto', shadow: false,
    charMode: 'auto', charPos: 'auto', charSize: d.charSize || 34, deco: true,
    header: d.header || '', blank: false, subjectMode: 'none', w: 3.9, h: 1.5, scale: 100, autoFit: true,
  };
}

function renderGalleries() {
  const sample = { name: fieldVal(state.name, 'name') || 'Kasun Perera', school: fieldVal(state.name, 'school') || 'School', grade: fieldVal(state.name, 'grade') || 'Grade 5', subject: '' };
  const ng = $('#nameGallery');
  ng.innerHTML = '';
  const s = 0.4;
  DESIGNS.filter((d) => view.nameCat === 'all' || d.cat === view.nameCat).forEach((d) => {
    const card = h('button', `g-card${state.name.design === d.id ? ' active' : ''}`);
    card.type = 'button';
    card.dataset.pick = d.id;
    card.dataset.target = 'name';
    const wrap = h('div', 'g-thumb');
    wrap.style.width = `${3.9 * 96 * s}px`;
    wrap.style.height = `${1.5 * 96 * s}px`;
    const st = renderNameSticker(galleryNameCfg(d), sample, 0);
    st.style.transform = `scale(${s})`;
    wrap.appendChild(st);
    card.append(wrap, h('span', 'g-name', d.name));
    ng.appendChild(card);
    fitName(st);
  });

  const sg = $('#subjGallery');
  sg.innerHTML = '';
  DESIGNS.filter((d) => view.subjCat === 'all' || d.cat === view.subjCat).forEach((d) => {
    const card = h('button', `g-card${state.subject.design === d.id ? ' active' : ''}`);
    card.type = 'button';
    card.dataset.pick = d.id;
    card.dataset.target = 'subject';
    const wrap = h('div', 'g-thumb');
    wrap.style.width = '150px';
    wrap.style.height = '46px';
    const cfg = { ...clone(state.subject), design: d.id, textColor: d.text, labelColor: d.label, useAccent: false, useBg: false, mixColors: false, borderMode: 'auto', shadow: false, size: 21, scale: 100, widthMode: 'auto', minW: 0, ribbon: !!d.ribbon, extra: 'none' };
    const tag = renderSubjectTag(cfg, { name: 'ගණිතය', icon: '➗' }, 0);
    tag.style.position = 'static';
    tag.style.transform = 'scale(0.78)';
    tag.style.transformOrigin = 'center';
    wrap.appendChild(tag);
    card.append(wrap, h('span', 'g-name', d.name));
    sg.appendChild(card);
  });
}

function renderFields() {
  const box = $('#fieldsEditor');
  box.innerHTML = '';
  state.name.fields.forEach((f, i) => {
    const row = h('div', 'frow');
    const isSub = f.key === 'subject';
    row.innerHTML = `
      ${isSub ? '<span class="tog-ph" title="Subject mode පහළින් තෝරන්න">📘</span>' : `<label class="tog" title="Show / hide"><input type="checkbox" data-bind="name.fields.${i}.show"><span></span></label>`}
      <span class="frow-lab">${esc(f.si)}<small>${esc(f.en)}</small></span>
      ${isSub
        ? `<span class="sub-cell"><input type="text" data-bind="name.fields.${i}.value" data-if="name.subjectMode:text" placeholder="විෂය / Subject"><span class="frow-note" data-if="name.subjectMode:none,bank">පහළින් Subject mode තෝරන්න ↓</span></span>`
        : `<input type="text" data-bind="name.fields.${i}.value" placeholder="${esc(f.si)} / ${esc(f.en)}">`}
      <input type="number" class="num-sm" min="5" max="80" step="0.5" data-bind="name.fields.${i}.size" title="Font size (px)">
      <button type="button" class="icon-sm" data-act="field-up" data-idx="${i}" title="Move up">↑</button>
      <button type="button" class="icon-sm" data-act="field-down" data-idx="${i}" title="Move down">↓</button>`;
    box.appendChild(row);
  });
  syncInputs(box);
  syncDynamic();
}

function renderLabels() {
  const box = $('#labelsEditor');
  box.innerHTML = '';
  state.name.fields.forEach((f, i) => {
    const row = h('div', 'lrow');
    row.innerHTML = `<b>${i + 1}</b><input type="text" data-bind="name.fields.${i}.si" placeholder="සිංහල label"><input type="text" data-bind="name.fields.${i}.en" placeholder="English label">`;
    box.appendChild(row);
  });
  syncInputs(box);
}

function renderNameBankPick() {
  const box = $('#nameBankPick');
  const q = nameSubjSearchQuery.trim().toLowerCase();
  const bank = getNameBankSubjects(state.name.bankGrade).filter((s) => !q || s.name.toLowerCase().includes(q));
  box.innerHTML = bank.length ? '' : '<div class="empty">මේ ශ්‍රේණියට විෂයන් නැහැ — පහළින් add කරන්න.</div>';
  bank.forEach((s) => {
    const qty = nameSubjectQty(state.name, s.id);
    const row = h('div', `sp-row${qty > 0 ? ' on' : ''}`);
    const tagLbl = state.name.bankGrade === 'all' ? ` (G${s._grade})` : '';
    row.innerHTML = `<span class="sp-icon">${esc(s.icon || '📘')}</span><span class="sp-name" title="${esc(s.name + tagLbl)}">${esc(s.name)}<small class="muted">${esc(tagLbl)}</small></span>
      <span class="stepper"><button type="button" data-act="nb-minus" data-id="${esc(s.id)}">−</button><input type="number" min="0" max="500" value="${qty}" data-nb-qty-id="${esc(s.id)}"><button type="button" data-act="nb-plus" data-id="${esc(s.id)}">+</button></span>`;
    box.appendChild(row);
  });
}

function gradeChipsHtml(active, act, countFn) {
  return GRADES.map((g) => `<button type="button" class="grade-chip${active === g ? ' active' : ''}" data-act="${act}" data-val="${g}">ශ්‍රේණිය ${g}<small>${countFn(g)}</small></button>`).join('');
}

function renderSubjectPicker() {
  const cfg = state.subject;
  $('#subjGradeChips').innerHTML = gradeChipsHtml(cfg.grade, 'subj-grade', (g) => (state.banks[g] || []).length);
  const q = (view.subjSearch || '').trim().toLowerCase();
  const list = $('#subjPicker');
  const bank = (state.banks[cfg.grade] || []).filter((s) => !q || s.name.toLowerCase().includes(q));
  list.innerHTML = bank.length ? '' : '<div class="empty">විෂයන් නැහැ. Subject Bank එකේ add කරන්න.</div>';
  bank.forEach((s) => {
    const qty = clamp(parseInt(cfg.qty[s.id], 10) || 0, 0, 500);
    const row = h('div', `sp-row${qty > 0 ? ' on' : ''}`);
    row.innerHTML = `<span class="sp-icon">${esc(s.icon || '📘')}</span><span class="sp-name" title="${esc(s.name)}">${esc(s.name)}</span>
      <span class="stepper"><button type="button" data-act="qty-minus" data-id="${esc(s.id)}">−</button><input type="number" min="0" max="500" value="${qty}" data-qty-id="${esc(s.id)}"><button type="button" data-act="qty-plus" data-id="${esc(s.id)}">+</button></span>`;
    list.appendChild(row);
  });
}

function renderBank() {
  const g = view.bankGrade;
  const bank = state.banks[g] || (state.banks[g] = []);
  $('#bankGradeChips').innerHTML = gradeChipsHtml(g, 'bank-grade', (x) => (state.banks[x] || []).length);
  $('#bankTitle').textContent = `📚 ශ්‍රේණිය ${g} — විෂයන් ${bank.length}`;
  $('#bankCopyFrom').innerHTML = GRADES.filter((x) => x !== g).map((x) => `<option value="${x}">ශ්‍රේණිය ${x} (${(state.banks[x] || []).length})</option>`).join('');
  const list = $('#bankList');
  list.innerHTML = bank.length ? '' : '<div class="empty">මේ ශ්‍රේණියට විෂයන් නැහැ. උඩින් add කරන්න හෝ “Default subjects” ඔබන්න.</div>';
  bank.forEach((s, i) => {
    const row = h('div', 'b-row');
    row.innerHTML = `<span class="b-idx">${i + 1}</span>
      <input type="text" class="b-icon" maxlength="4" data-bind="banks.${g}.${i}.icon" title="Icon">
      <input type="text" data-bind="banks.${g}.${i}.name">
      <button type="button" class="icon-sm" data-act="bank-up" data-idx="${i}" title="Up">↑</button>
      <button type="button" class="icon-sm" data-act="bank-down" data-idx="${i}" title="Down">↓</button>
      <button type="button" class="icon-sm del" data-act="bank-del" data-idx="${i}" title="Delete">✕</button>`;
    list.appendChild(row);
  });
  syncInputs(list);
}

function renderStudents() {
  const list = $('#studentsList');
  list.innerHTML = state.students.length ? '' : '<div class="empty">Save කරපු ළමයි නැහැ.<br>Name Tags tab එකේ “💾 Save Student” ඔබන්න.</div>';
  state.students.forEach((s, i) => {
    const row = h('div', 'l-item');
    const sub = [fieldVal(s.cfg, 'school'), fieldVal(s.cfg, 'grade')].filter(Boolean).join(' · ');
    row.innerHTML = `<div class="l-main"><span class="l-ic">👤</span><div style="min-width:0"><strong>${esc(fieldVal(s.cfg, 'name') || 'Unnamed')}</strong><small>${esc(sub)} · ${esc(designOf(s.cfg.design).name)}</small></div></div>
      <div class="l-actions">
        <button type="button" class="btn sm" data-act="stu-load" data-idx="${i}">Load</button>
        <button type="button" class="btn sm success" data-act="stu-sheet" data-idx="${i}">➕ Sheet</button>
        <button type="button" class="icon-sm del" data-act="stu-del" data-idx="${i}" title="Delete">✕</button>
      </div>`;
    list.appendChild(row);
  });
}

function renderSheet() {
  const list = $('#sheetList');
  const total = state.sheet.reduce((s, b) => s + b.items.length, 0);
  $('#sheetSummary').textContent = `${state.sheet.length} batches · ${total} stickers`;
  list.innerHTML = state.sheet.length ? '' : '<div class="empty">A4 Sheet එක හිස්.<br>Name Tags හෝ Subject Tags වල “➕ Add to A4 Sheet” ඔබලා batches එකතු කරන්න.</div>';
  state.sheet.forEach((b, i) => {
    const row = h('div', 'l-item');
    row.innerHTML = `<div class="l-main"><span class="l-ic">${b.kind === 'name' ? '🏷️' : '📘'}</span><div style="min-width:0"><strong>${esc(b.label)}</strong><small>${b.kind === 'name' ? 'Name tags' : 'Subject tags'} · ${b.items.length} stickers · ${esc(designOf(b.cfg.design).name)}</small></div></div>
      <div class="l-actions">
        <button type="button" class="btn sm" data-act="sheet-edit" data-idx="${i}" title="Load to editor">✏️ Edit</button>
        <button type="button" class="icon-sm" data-act="sheet-up" data-idx="${i}" title="Move up">↑</button>
        <button type="button" class="icon-sm" data-act="sheet-down" data-idx="${i}" title="Move down">↓</button>
        <button type="button" class="icon-sm" data-act="sheet-dup" data-idx="${i}" title="Duplicate">⧉</button>
        <button type="button" class="icon-sm del" data-act="sheet-del" data-idx="${i}" title="Delete">✕</button>
      </div>`;
    list.appendChild(row);
  });
}

function renderDocs() {
  const list = $('#docsList');
  if (!list) return;
  const q = docsSearchQuery.trim().toLowerCase();
  const filtered = docsCache.filter((d) => !q || String(d.title || '').toLowerCase().includes(q));
  list.innerHTML = filtered.length ? '' : '<div class="empty">Saved documents නැහැ.</div>';
  filtered.forEach((d) => {
    const isCur = d.id === state.docId;
    const row = h('div', `l-item${isCur ? ' doc-active' : ''}`);
    const dt = d.updatedAt ? new Date(d.updatedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
    const synced = d.syncedAt && d.syncedAt >= d.updatedAt ? ' · ☁️ Synced' : '';
    row.innerHTML = `<div class="l-main"><span class="l-ic">${isCur ? '📝' : '📄'}</span><div style="min-width:0"><strong>${esc(d.title || 'Untitled')}${isCur ? ' (Open)' : ''}</strong><small>${dt} · ${d.stickerCount || 0} stickers${d.batchCount ? ` · ${d.batchCount} batches` : ''}${synced}</small></div></div>
      <div class="l-actions">
        ${isCur ? '' : `<button type="button" class="btn sm primary" data-act="doc-open" data-doc-id="${esc(d.id)}">Open</button>`}
        <button type="button" class="icon-sm" data-act="doc-export" data-doc-id="${esc(d.id)}" title="Download JSON">⬇</button>
        <button type="button" class="icon-sm del" data-act="doc-del" data-doc-id="${esc(d.id)}" title="Delete">✕</button>
      </div>`;
    list.appendChild(row);
  });
}

function renderLogos() {
  const bar = $('#logosBar');
  bar.innerHTML = '';
  state.logos.forEach((url, i) => {
    const t = h('div', 'logo-th');
    t.dataset.act = 'logo-use';
    t.dataset.idx = i;
    t.title = 'Use this logo';
    const img = h('img');
    img.src = url;
    img.alt = '';
    const del = h('button', '', '✕');
    del.type = 'button';
    del.dataset.act = 'logo-del';
    del.dataset.idx = i;
    t.append(img, del);
    bar.appendChild(t);
  });
}

function renderEmojiPalette() {
  $('#emojiPalette').innerHTML = EMOJIS.map((e) => `<button type="button" data-act="emoji" data-val="${e}">${e}</button>`).join('');
}

function fillGradeSelects() {
  $$('select[data-grades]').forEach((sel) => {
    sel.innerHTML = GRADES.map((g) => `<option value="${g}">ශ්‍රේණිය ${g}</option>`).join('');
  });
  $$('select[data-grades-all]').forEach((sel) => {
    sel.innerHTML = `<option value="all">සියලු ශ්‍රේණි (All 1–11)</option>` + GRADES.map((g) => `<option value="${g}">ශ්‍රේණිය ${g}</option>`).join('');
  });
}

function applyView() {
  document.body.classList.toggle('dark', !!view.dark);
  $('#main').style.setProperty('--pw', `${clamp(view.previewW, 320, 1100)}px`);
  $('#subjSearch').value = view.subjSearch || '';
}

function fullRefresh() {
  applyView();
  renderFontOptions();
  renderCatChips();
  renderGalleries();
  renderFields();
  renderLabels();
  renderNameBankPick();
  renderSubjectPicker();
  renderBank();
  renderStudents();
  renderSheet();
  renderDocs();
  renderLogos();
  syncInputs();
  syncDynamic();
  queueRender();
}

/* ---------------- Actions ---------------- */
function switchTab(t) {
  view.tab = t;
  if (t === 'name' || t === 'subject') {
    view.lastCtx = t;
    view.previewMode = 'live';
  }
  if (t === 'sheet') view.previewMode = 'sheet';
  if (t === 'bank') renderBank();
  saveView();
  syncInputs($('#ribbon'));
  syncDynamic();
  queueRender();
  $('.workarea').scrollTop = 0;
}

function setPreview(mode) {
  view.previewMode = mode;
  saveView();
  syncDynamic();
  queueRender();
}

function pickDesign(target, id) {
  const d = designOf(id);
  const cfg = state[target];
  cfg.design = id;
  cfg.textColor = d.text;
  cfg.labelColor = d.label;
  cfg.useAccent = false;
  if (target === 'name') {
    cfg.fieldStyle = d.field || 'plain';
    cfg.ribbon = !!d.ribbon;
    if (cfg.charMode !== 'custom') cfg.charMode = 'auto';
    cfg.charPos = 'auto';
    cfg.charSize = d.charSize || 34;
    if (d.header && !cfg.header) cfg.header = d.header;
    if (!d.header && cfg.header === 'This Book Belongs to') cfg.header = '';
  } else {
    cfg.ribbon = false;
  }
  $$(`.g-card[data-target="${target}"]`).forEach((c) => c.classList.toggle('active', c.dataset.pick === id));
  syncInputs();
  commit();
  toast(`🎨 ${d.name}`);
}

function addBatch(kind) {
  const cfg = clone(state[kind]);
  const items = kind === 'name' ? nameItems(cfg) : subjectItems(cfg);
  if (!items.length) {
    toast(kind === 'subject' ? '📘 අවම වශයෙන් විෂයක් (+) තෝරන්න' : 'Nothing to add');
    return;
  }
  const label = kind === 'name'
    ? `${fieldVal(cfg, 'name') || (cfg.blank ? 'Blank tags' : 'Name tags')}${cfg.subjectMode === 'bank' ? ' + subjects' : ''}`
    : `Subjects · ශ්‍රේණිය ${cfg.grade}`;
  if (kind === 'name') delete cfg.bankPick;
  state.sheet.push({ id: uid('b'), kind, label, cfg, items });
  renderSheet();
  commit();
  toast(`✓ ${items.length} ${kind === 'name' ? 'name tags' : 'subject tags'} A4 Sheet එකට එකතු කළා`);
}

function saveStudent() {
  const nm = fieldVal(state.name, 'name');
  if (!nm) {
    toast('නමක් type කරලා save කරන්න');
    return;
  }
  state.students.unshift({ id: uid('st'), cfg: clone(state.name), at: Date.now() });
  renderStudents();
  commit();
  toast(`💾 ${nm} saved`);
}

function bulkRows() {
  return $('#bulkText').value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => l.split(/\t|\|/).map((s) => s.trim()));
}

function convertFM(input) {
  const MAP2 = { wE: 'ඈ', we: 'ඇ', wd: 'ආ', 'W!': 'ඌ', ta: 'ඒ', tA: 'ඒ', Td: 'ඕ', 'T!': 'ඖ', ft: 'ඓ', RD: 'ෲ', DD: 'ෲ' };
  const MAP1 = {
    '\u00B4': 'ඕ',
    '\u00C4': 'ඛ්', '\u00C5': 'ඛි', '\u00C7': 'ඛී',
    '\u00C9': 'ච්', '\u00D1': 'චි', '\u00D6': 'චී',
    '\u00CA': 'ඡ්', '\u00D4': 'ඡි', '\u00C2': 'ඡී',
    '\u00FE': 'ජ්', '\u00FD': 'ජි', '\u00F0': 'ජී',
    '\u00DC': 'ට්', '\u00E1': 'ටි', '\u00E0': 'ටී',
    '\u2039': 'ඨ්', '\u00C0': 'ඨි', '\u00C1': 'ඨී',
    '\u00E2': 'ඩ්', '\u00E4': 'ඩි', '\u00E3': 'ඩී',
    '\u00D9': 'ඪ්', '\u00CE': 'ඪි', '\u00D0': 'ඪී',
    '\u201C': 'ණ්', '\u201A': 'ණි', '\u0152': 'ණී',
    '\u00E5': 'ඬ්', '\u00E7': 'ඬි', '\u00E9': 'ඬී',
    '\u00D3': 'ථි', '\u00D2': 'ථී',
    '\u00C8': 'දි', '\u00A7': 'දී', '\u00FF': 'දු', '\u00A5': 'දූ', '\u00F8': 'ද්‍ර', '\u00B1': 'ද්‍ව',
    '\u00E8': 'ධ්', '\u00EA': 'ධි', '\u00EB': 'ධී',
    '\u00A2': 'ඳි', '\u00A3': 'ඳී', '\u00F7': 'ඳු', '\u00AA': 'ඳූ',
    '\u00DD': 'ඵි', '\u00DA': 'ඵී',
    '\u00ED': 'බ්', '\u00EC': 'බි', '\u00EE': 'බී',
    '\u00EF': 'ම්', '\u00F1': 'මි', '\u00F3': 'මී',
    '\u00F2': 'ඹ්', '\u00F4': 'ඹි', '\u00F6': 'ඹී',
    '\u00BE': 'ර්', '\u00DF': 'රි', '\u00CD': 'රී', '/': 'රැ', '?': 'රෑ',
    '\u00A8': 'ලු', '\u00C6': 'ලූ',
    '\u00F5': 'ව්', '\u00FA': 'වි', '\u00F9': 'වී',
    '\u00FB': 'ඤු', '\u00FC': 'ඤූ',
    '\u203A': 'ශ්‍රී', '\u00CB': 'ක්‍ෂ', '\u00AE': 'ක්‍ව', '\u00AF': 'ක්‍වි', '\u00B0': 'ක්‍වී', '\u02C9': 'ක්‍ව්',
    '\u2026': 'ත්‍ව', '\u2020': 'ත්‍ථ', '\u2021': 'න්‍ද', '\u02C6': 'න්‍ධ',
    '\u00D5': 'ඟ', J: 'ඦ', R: 'ඍ',
    H: '\u0DCA\u200D\u0DBA', '%': '\u0DCA\u200D\u0DBB', _: '\uE001',
    w: 'අ', b: 'ඉ', B: 'ඊ', W: 'උ', t: 'එ', T: 'ඔ',
    l: 'ක', L: 'ඛ', '.': 'ග', '>': 'ඝ', X: 'ඞ', '`': 'ඟ', p: 'ච', P: 'ඡ', c: 'ජ', C: 'ඣ', '[': 'ඤ', '{': 'ඥ',
    g: 'ට', G: 'ඨ', v: 'ඩ', V: 'ඪ', K: 'ණ', '~': 'ඬ', ';': 'ත', ':': 'ථ', o: 'ද', O: 'ධ', '|': 'ඳ', k: 'න',
    m: 'ප', M: 'ඵ', n: 'බ', N: 'භ', u: 'ම', U: 'ඹ', h: 'ය', r: 'ර', ',': 'ල', j: 'ව', Y: 'ශ', I: 'ෂ', i: 'ස',
    y: 'හ', '<': 'ළ', F: 'ෆ',
    d: 'ා', e: 'ැ', E: 'ෑ', s: 'ි', S: 'ී', q: 'ු', Q: 'ූ', '=': 'ු', '+': 'ූ', D: 'ෘ', a: '්', A: '්', '!': 'ෟ', x: 'ං', '#': 'ඃ',
    f: '\uE000',
  };
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const two = input.slice(i, i + 2);
    if (MAP2[two]) { out += MAP2[two]; i++; continue; }
    const ch = input[i];
    out += MAP1[ch] !== undefined ? MAP1[ch] : ch;
  }
  // Convert repaya marker (\uE001) after consonant into ර + ් + ZWJ before consonant
  out = out.replace(/([\u0D9A-\u0DC6](?:\u0DCA\u200D[\u0DBA\u0DBB])?)\uE001/g, '\u0DBB\u0DCA\u200D$1');
  // Convert kombuwa (\uE000) before consonant + trailing sign
  out = out.replace(/\uE000(\uE000)?([\u0D9A-\u0DC6](?:\u0DCA\u200D[\u0DBA\u0DBB])?)(\u0DCF\u0DCA|\u0DCA|\u0DCF|\u0DDF)?/g, (m, dbl, cons, sign) => {
    if (dbl) return `${cons}\u0DDB${sign || ''}`;
    if (!sign) return `${cons}\u0DD9`;
    if (sign === '\u0DCF\u0DCA') return `${cons}\u0DDD`;
    if (sign === '\u0DCA') return `${cons}\u0DDA`;
    if (sign === '\u0DCF') return `${cons}\u0DDC`;
    return `${cons}\u0DDE`;
  });
  return out.replace(/\uE000/g, '\u0DD9').replace(/\uE001/g, '');
}

function readImageFile(file, max = 520) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = reject;
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width || max, img.height || max));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round((img.width || max) * s));
        c.height = Math.max(1, Math.round((img.height || max) * s));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        let url = c.toDataURL('image/webp', 0.92);
        if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/png');
        resolve(url);
      };
      img.onerror = () => resolve(fr.result);
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = reject;
    fr.onload = () => resolve(fr.result);
    fr.readAsDataURL(file);
  });
}

async function registerFont(name, dataUrl) {
  const ff = new FontFace(name, `url(${dataUrl})`);
  await ff.load();
  document.fonts.add(ff);
  const isFm = /\bfm\b|fm[-_\s]/i.test(name.replace(/^CF\s*/i, ''));
  customFontMap[`cf:${name}`] = { label: `⬆ ${name}`, css: `'${name}','Noto Sans Sinhala',sans-serif`, ...(isFm ? { fm: name } : {}) };
}

function doBackup() {
  const payload = { app: 'sticker-studio-pro', version: 4, exported: new Date().toISOString(), state, docs: docsCache, fonts: customFonts };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sticker-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('⬇ Backup downloaded');
}

async function doRestore(file) {
  try {
    const data = JSON.parse(await file.text());
    const docRecord = data.document && data.document.data ? data.document : (data.data && data.data.name ? data : null);
    if (!data.state && !docRecord) throw new Error('bad');
    if (docRecord) {
      const doc = docRecord;
      const def = defaultState();
      state.docId = doc.id || uid('doc');
      state.docTitle = doc.title || 'Restored Document';
      state.name = mergeDeep(def.name, clone(doc.data.name));
      state.subject = mergeDeep(def.subject, clone(doc.data.subject));
      state.sheet = Array.isArray(doc.data.sheet) ? clone(doc.data.sheet) : [];
      state.print = mergeDeep(def.print, clone(doc.data.print));
      if (data.banks) state.banks = mergeDeep(def.banks, data.banks);
      if (Array.isArray(data.students)) state.students = data.students;
    } else {
      state = mergeDeep(defaultState(), data.state);
    }
    if (Array.isArray(data.docs)) {
      for (const d of data.docs) {
        if (d && d.id && !docsCache.some((x) => x.id === d.id)) {
          docsCache.push(d);
          await DocDB.put(d);
        }
      }
      docsCache.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    }
    if (Array.isArray(data.fonts)) {
      for (const f of data.fonts) {
        if (!customFonts.some((x) => x.name === f.name)) {
          try { await registerFont(f.name, f.data); customFonts.push(f); } catch (e) { /* skip */ }
        }
      }
      try { localStorage.setItem(K.FONTS, JSON.stringify(customFonts)); } catch (e) { /* ignore */ }
    }
    fullRefresh();
    pushHistory();
    saveNow();
    toast('⬆ Restored successfully');
  } catch (e) {
    toast('⚠ Invalid backup file');
  }
}

function doPrint() {
  renderPreview();
  setTimeout(() => window.print(), 60);
}

/* ---------------- Document Download Engine (PDF / PNG / JPG / HTML / JSON) ---------------- */
const fontDataUrlCache = new Map();
let exportBusy = false;
let dlModalScope = 'current';
let dlModalScale = 2.5;

function sanitizeFileName(name, fallback = 'sticker-document') {
  const clean = String(name || '').trim().replace(/[<>:"/\\|?*\x00-\x1F]+/g, ' ').replace(/\s+/g, ' ').trim();
  return clean || fallback;
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function fetchUrlAsDataURL(url) {
  if (fontDataUrlCache.has(url)) return fontDataUrlCache.get(url);
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
    fontDataUrlCache.set(url, dataUrl);
    return dataUrl;
  } catch {
    return null;
  }
}

function collectUsedFontFamilies(pages) {
  const fams = new Set();
  const inspect = (str) => {
    if (!str) return;
    Object.keys(FM_FONT_FILES).forEach((fam) => {
      if (str.includes(fam)) fams.add(fam);
    });
    customFonts.forEach((cf) => {
      if (str.includes(cf.name)) fams.add(cf.name);
    });
  };
  pages.forEach((p) => {
    inspect(p.innerHTML);
  });
  return Array.from(fams);
}

async function buildEmbeddedFontCSS(pages) {
  const fams = collectUsedFontFamilies(pages);
  const rules = [];
  for (const fam of fams) {
    if (FM_FONT_FILES[fam]) {
      for (const spec of FM_FONT_FILES[fam]) {
        const dataUrl = await fetchUrlAsDataURL(spec.url);
        if (dataUrl) {
          rules.push(`@font-face{font-family:'${fam}';src:url('${dataUrl}') format('truetype');font-weight:${spec.weight};font-style:normal;}`);
        }
      }
    } else {
      const cf = customFonts.find((x) => x.name === fam);
      if (cf && cf.data) {
        rules.push(`@font-face{font-family:'${fam}';src:url('${cf.data}');font-weight:100 900;font-style:normal;}`);
      }
    }
  }
  return rules.join('\n');
}

function getExportStickerCSS() {
  return `
*{box-sizing:border-box;margin:0;padding:0;}
body{background:#fff;color:#0f172a;font-family:'Inter','Noto Sans Sinhala',system-ui,sans-serif;-webkit-font-smoothing:antialiased;}
.a4-page{position:relative;width:793.7px;height:1122.5px;background:#fff;overflow:hidden;color:#0f172a;}
.a4-content{position:absolute;overflow:hidden;transform:translate(var(--offx,0mm),var(--offy,0mm));}
.a4-flow{display:flex;flex-direction:column;align-items:stretch;}
.a4-sec{display:flex;flex-wrap:wrap;align-content:flex-start;}
.guides-dashed .st,.guides-dashed .sj{outline:0.25mm dashed #94a3b8;outline-offset:calc(var(--gap,0mm) / 2);}
.guides-dotted .st,.guides-dotted .sj{outline:0.3mm dotted #64748b;outline-offset:calc(var(--gap,0mm) / 2);}
.st,.sj,.st *,.sj *{-webkit-print-color-adjust:exact;print-color-adjust:exact;}
.st{position:relative;flex:0 0 auto;overflow:hidden;background:#fff;color:#0f172a;}
.st-panel{position:absolute;inset:0;z-index:1;display:flex;align-items:center;gap:2mm;padding:1.3mm 3mm;overflow:hidden;}
.st-body{position:relative;z-index:1;flex:1 1 auto;min-width:0;height:100%;overflow:hidden;display:flex;flex-direction:column;justify-content:center;}
.st-body.pills{gap:1.1mm;}
.st-body.grid{display:grid;grid-template-columns:max-content max-content minmax(0,1fr);align-content:center;align-items:end;column-gap:1.2mm;row-gap:1mm;}
.st-line{max-width:100%;white-space:nowrap;overflow:hidden;padding:0.06em 0;}
.st-header{grid-column:1 / -1;max-width:100%;white-space:nowrap;overflow:hidden;font-weight:800;margin-bottom:0.5mm;padding:0.04em 0;}
.st-lab{white-space:nowrap;font-weight:700;}
.st-colon{font-weight:700;}
.st-val{min-width:0;white-space:nowrap;overflow:hidden;border-bottom:1.3px dotted var(--line,#94a3b8);padding:0.06em 0.8mm 0.15mm;line-height:1.28;}
.st-body.ls-line .st-val{border-bottom-style:solid;}
.st-pill{display:flex;align-items:baseline;gap:1.4mm;min-height:1.6em;padding:0.35mm 3mm;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px rgba(15,23,42,0.08);white-space:nowrap;overflow:hidden;}
.st-plab{font-size:0.8em;font-weight:600;}
.st-deco{position:absolute;z-index:3;line-height:1;pointer-events:none;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif;font-style:normal;font-weight:400;white-space:nowrap;}
.st-ribbon{position:absolute;top:0;left:0;z-index:2;pointer-events:none;}
.st-img{position:relative;z-index:1;flex:0 0 auto;object-fit:contain;}
.st-img-free{position:absolute;left:50%;top:50%;z-index:4;object-fit:contain;}
.st-watermark{position:absolute;inset:0;margin:auto;z-index:0;object-fit:contain;opacity:0.13;}
.sj{position:relative;display:inline-flex;flex:0 0 auto;width:max-content;max-width:100%;overflow:hidden;background:#fff;color:#0f172a;}
.sj-panel{position:relative;z-index:1;flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:1.6mm;}
.sj-text{display:flex;flex-direction:column;flex:0 1 auto;min-width:0;line-height:1.22;}
.sj-name,.sj-extra{max-width:100%;white-space:nowrap;overflow:hidden;padding:0.06em 0;}
.sj-icon{flex:0 0 auto;line-height:1;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif;font-style:normal;}
.fm-seg{display:inline;}
.latin-seg{display:inline;}
`;
}

async function renderA4PageToCanvas(pageEl, scale, fontCSS) {
  const W = Math.round(A4W);
  const H = Math.round(A4H);
  const clonePage = pageEl.cloneNode(true);
  clonePage.style.transform = 'none';
  clonePage.style.position = 'relative';
  clonePage.style.width = `${A4W}px`;
  clonePage.style.height = `${A4H}px`;
  $$('.no-print,.a4-empty', clonePage).forEach((el) => el.remove());

  // Serialize cloned page as valid XHTML for SVG foreignObject
  const serializer = new XMLSerializer();
  const xhtml = serializer.serializeToString(clonePage);
  const css = `${fontCSS}\n${getExportStickerCSS()}`.replace(/<\/style/gi, '<\\/style');
  const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <foreignObject width="100%" height="100%">
      <div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;height:${H}px;background:#ffffff;overflow:hidden;">
        <style>${css}</style>
        ${xhtml}
      </div>
    </foreignObject>
  </svg>`;

  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
  const img = await new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = (err) => reject(err);
    im.src = svgDataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const c2d = canvas.getContext('2d');
  c2d.fillStyle = '#ffffff';
  c2d.fillRect(0, 0, canvas.width, canvas.height);
  c2d.scale(scale, scale);
  c2d.drawImage(img, 0, 0, W, H);
  return canvas;
}

function buildMultiPageA4PDF(jpegPages) {
  // Pure-JS ISO A4 (595.28 x 841.89 pt) multi-page PDF 1.4 builder (100% offline, zero dependencies)
  const enc = new TextEncoder();
  const chunks = [];
  let offset = 0;
  const pushStr = (s) => { const b = enc.encode(s); chunks.push(b); offset += b.length; };
  const pushBytes = (b) => { chunks.push(b); offset += b.length; };

  const offsets = [0]; // obj 0 unused
  const startObj = (id) => { offsets[id] = offset; pushStr(`${id} 0 obj\n`); };
  const endObj = () => pushStr('\nendobj\n');

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const n = jpegPages.length;
  // Obj 1: Catalog, Obj 2: Pages
  // For page i (0..n-1): Page = 3 + i*3, Content = 4 + i*3, Image = 5 + i*3
  const kids = Array.from({ length: n }, (_, i) => `${3 + i * 3} 0 R`).join(' ');

  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>');
  endObj();

  startObj(2);
  pushStr(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`);
  endObj();

  const pw = '595.28';
  const ph = '841.89';

  for (let i = 0; i < n; i++) {
    const { bytes, width, height } = jpegPages[i];
    const pageId = 3 + i * 3;
    const contentId = 4 + i * 3;
    const imgId = 5 + i * 3;

    startObj(pageId);
    pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    endObj();

    const streamStr = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q\n`;
    startObj(contentId);
    pushStr(`<< /Length ${streamStr.length} >>\nstream\n${streamStr}endstream`);
    endObj();

    startObj(imgId);
    pushStr(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);
    pushBytes(bytes);
    pushStr('\nendstream');
    endObj();
  }

  const xrefOff = offset;
  const totalObjs = 2 + n * 3 + 1;
  pushStr(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
  for (let id = 1; id < totalObjs; id++) {
    pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOff}\n%%EOF`);

  return new Blob(chunks, { type: 'application/pdf' });
}

function setDownloadProgress(pct, label) {
  const wrap = $('#dlProgressWrap');
  const bar = $('#dlProgressBar');
  const txt = $('#dlProgressText');
  if (!wrap) return;
  if (pct == null) {
    wrap.hidden = true;
    return;
  }
  wrap.hidden = false;
  bar.style.width = `${clamp(pct, 0, 100)}%`;
  txt.textContent = label || '';
}

function openDownloadModal(preferredScope) {
  const modal = $('#downloadModal');
  if (!modal) return;
  dlModalScope = preferredScope || (state.sheet.length && view.previewMode === 'sheet' ? 'sheet' : view.previewMode === 'sheet' ? 'sheet' : 'live');
  updateDownloadModalInfo();
  setDownloadProgress(null);
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('open'));
}

function closeDownloadModal() {
  const modal = $('#downloadModal');
  if (!modal) return;
  modal.classList.remove('open');
  setTimeout(() => { modal.hidden = true; }, 160);
}

function updateDownloadModalInfo() {
  const modal = $('#downloadModal');
  if (!modal) return;
  $$('[data-act="dl-scope"]', modal).forEach((b) => b.classList.toggle('active', b.dataset.val === dlModalScope));
  $$('[data-act="dl-dpi"]', modal).forEach((b) => b.classList.toggle('active', parseFloat(b.dataset.val) === dlModalScale));
  const sheetCount = state.sheet.reduce((s, b) => s + b.items.length, 0);
  const liveCount = ctx() === 'subject' ? subjectItems(state.subject).length : nameItems(state.name).length;
  const scopeInfo = $('#dlScopeMeta');
  if (scopeInfo) {
    scopeInfo.textContent = dlModalScope === 'sheet'
      ? `A4 Sheet (${state.sheet.length} batches · ${sheetCount} stickers)`
      : `${ctx() === 'subject' ? 'Subject Tags' : 'Name Tags'} Live (${liveCount} stickers)`;
  }
  const fnEl = $('#dlFileNameInput');
  if (fnEl && !fnEl.matches(':focus')) {
    fnEl.value = sanitizeFileName(state.docTitle || 'Sticker Document');
  }
}

async function exportDocument(format) {
  if (exportBusy) return;
  const customName = $('#dlFileNameInput')?.value?.trim();
  const baseName = sanitizeFileName(customName || state.docTitle || 'Sticker-Document');

  // JSON export doesn't require canvas rendering
  if (format === 'json') {
    const rec = buildDocRecord();
    const payload = { app: 'sticker-studio-pro', version: 4, exported: new Date().toISOString(), document: rec };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    triggerBlobDownload(blob, `${baseName}.json`);
    toast(`⬇ ${baseName}.json downloaded`);
    closeDownloadModal();
    return;
  }

  // Temporarily ensure the requested scope is rendered in #pages
  const prevMode = view.previewMode;
  if (dlModalScope === 'sheet' && !state.sheet.length) {
    toast('⚠ A4 Sheet එක හිස් — පළමුව stickers එකතු කරන්න හෝ Live Preview තෝරන්න');
    return;
  }
  if (view.previewMode !== dlModalScope) {
    view.previewMode = dlModalScope;
    renderPreview();
  } else {
    renderPreview();
  }

  const pageEls = $$('#pages .a4-page').filter((p) => !$('.a4-empty', p));
  if (!pageEls.length) {
    if (view.previewMode !== prevMode) { view.previewMode = prevMode; renderPreview(); }
    toast('⚠ Download කරන්න stickers නැහැ');
    return;
  }

  exportBusy = true;
  try {
    // 1. Electron native vector PDF export
    if (format === 'pdf' && window.stickerAPI && typeof window.stickerAPI.exportPDF === 'function') {
      setDownloadProgress(35, 'Generating vector A4 PDF…');
      await new Promise((r) => setTimeout(r, 80));
      const res = await window.stickerAPI.exportPDF(`${baseName}.pdf`);
      setDownloadProgress(null);
      if (res && res.ok) {
        toast(`📄 Saved PDF: ${baseName}.pdf`);
        closeDownloadModal();
        return;
      }
      if (res && res.canceled) return;
      // If native PDF failed unexpectedly, fall through to JS PDF builder
    }

    setDownloadProgress(15, 'Embedding FM fonts…');
    const fontCSS = await buildEmbeddedFontCSS(pageEls);

    // 2. Standalone Printable HTML
    if (format === 'html') {
      setDownloadProgress(65, 'Building standalone printable HTML…');
      const pagesHtml = pageEls.map((p) => {
        const c = p.cloneNode(true);
        c.style.transform = 'none';
        c.style.position = 'relative';
        $$('.no-print,.a4-empty', c).forEach((x) => x.remove());
        return c.outerHTML;
      }).join('\n');
      const docHtml = `<!DOCTYPE html>
<html lang="si"><head><meta charset="UTF-8"><title>${esc(baseName)}</title>
<style>
${fontCSS}
${getExportStickerCSS()}
@page{size:A4 portrait;margin:0;}
body{background:#e2e8f0;padding:20px;display:flex;flex-direction:column;align-items:center;gap:20px;}
.a4-page{box-shadow:0 10px 30px rgba(0,0,0,0.2);}
@media print{body{background:#fff;padding:0;gap:0;}.a4-page{box-shadow:none;break-after:page;page-break-after:always;}.a4-page:last-child{break-after:auto;page-break-after:auto;}}
</style></head><body>${pagesHtml}</body></html>`;
      triggerBlobDownload(new Blob([docHtml], { type: 'text/html;charset=utf-8' }), `${baseName}.html`);
      setDownloadProgress(100, 'Done!');
      toast(`🌐 ${baseName}.html downloaded`);
      closeDownloadModal();
      return;
    }

    // 3. High-DPI Canvas rendering for PDF / PNG / JPG
    const jpegPages = [];
    for (let i = 0; i < pageEls.length; i++) {
      const pct = Math.round(20 + ((i + 0.5) / pageEls.length) * 65);
      setDownloadProgress(pct, `Rendering Page ${i + 1} of ${pageEls.length}…`);
      const canvas = await renderA4PageToCanvas(pageEls[i], dlModalScale, fontCSS);

      if (format === 'png' || format === 'jpg') {
        const mime = format === 'png' ? 'image/png' : 'image/jpeg';
        const ext = format === 'png' ? 'png' : 'jpg';
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, 0.95));
        if (!blob) throw new Error('Canvas export failed');
        const fname = pageEls.length === 1 ? `${baseName}.${ext}` : `${baseName}-page-${i + 1}.${ext}`;
        triggerBlobDownload(blob, fname);
        if (pageEls.length > 1) await new Promise((r) => setTimeout(r, 220));
      } else if (format === 'pdf') {
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.94));
        if (!blob) throw new Error('Canvas export failed');
        const bytes = new Uint8Array(await blob.arrayBuffer());
        jpegPages.push({ bytes, width: canvas.width, height: canvas.height });
      }
    }

    if (format === 'pdf') {
      setDownloadProgress(92, 'Packaging A4 PDF…');
      const pdfBlob = buildMultiPageA4PDF(jpegPages);
      triggerBlobDownload(pdfBlob, `${baseName}.pdf`);
      toast(`📄 ${baseName}.pdf (${pageEls.length} A4 page${pageEls.length > 1 ? 's' : ''}) downloaded`);
    } else {
      toast(`🖼️ ${pageEls.length} ${format.toUpperCase()} image${pageEls.length > 1 ? 's' : ''} downloaded`);
    }
    setDownloadProgress(100, 'Complete!');
    closeDownloadModal();
  } catch (err) {
    console.error('Export failed:', err);
    toast('⚠ Direct export blocked by browser — opening Print / Save as PDF instead');
    if (format === 'pdf') doPrint();
  } finally {
    exportBusy = false;
    setDownloadProgress(null);
    if (view.previewMode !== prevMode) {
      view.previewMode = prevMode;
      syncDynamic();
      renderPreview();
    }
  }
}

/* ---------------- Event wiring ---------------- */
function readInput(el) {
  if (el.type === 'checkbox') return el.checked;
  let v = el.value;
  if (el.type === 'number' || el.type === 'range' || 'num' in el.dataset) {
    v = parseFloat(v);
    if (!Number.isFinite(v)) return undefined;
  }
  return v;
}

function onBound(e) {
  const el = e.target;
  if (!el.dataset) return;
  const p = el.dataset.bind || (el.dataset.cbind ? `${ctx()}.${el.dataset.cbind}` : null);
  if (!p) return;
  const v = readInput(el);
  if (v === undefined || getPath(state, p) === v) return;
  setPath(state, p, v);

  if (p === 'name.subjectMode' || p === 'name.bankGrade') renderNameBankPick();
  if (p.startsWith('banks.')) { renderSubjectPicker(); renderNameBankPick(); }
  if (/^name\.fields\.\d+\.(si|en)$/.test(p)) renderFields();
  if (p === 'name.w' || p === 'name.h') syncPreset();
  if (p === 'name.imagePos') {
    state.name.imageX = 0;
    state.name.imageY = 0;
    syncInputs();
  }
  if (p === 'name.font' || p === 'subject.font') {
    const entry = fontEntry(v);
    if (entry.fm && document.fonts) {
      document.fonts.load(`20px "${entry.fm}"`).then(() => { renderGalleries(); queueRender(); });
    } else {
      renderGalleries();
    }
  }
  commit();
}
document.addEventListener('input', onBound);
document.addEventListener('change', onBound);

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.qtyId) {
    const q = clamp(parseInt(el.value, 10) || 0, 0, 500);
    state.subject.qty[el.dataset.qtyId] = q;
    el.closest('.sp-row')?.classList.toggle('on', q > 0);
    commit();
  } else if (el.dataset.nbQtyId) {
    if (!state.name.bankQty) state.name.bankQty = {};
    const q = clamp(parseInt(el.value, 10) || 0, 0, 500);
    state.name.bankQty[el.dataset.nbQtyId] = q;
    el.closest('.sp-row')?.classList.toggle('on', q > 0);
    commit();
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.qtyId) {
    state.subject.qty[el.dataset.qtyId] = clamp(parseInt(el.value, 10) || 0, 0, 500);
    renderSubjectPicker();
    commit();
  } else if (el.dataset.nbQtyId) {
    if (!state.name.bankQty) state.name.bankQty = {};
    state.name.bankQty[el.dataset.nbQtyId] = clamp(parseInt(el.value, 10) || 0, 0, 500);
    renderNameBankPick();
    commit();
  } else if (el.id === 'namePreset' && el.value !== 'custom') {
    const [w, hh] = el.value.split('x').map(Number);
    state.name.w = w;
    state.name.h = hh;
    if (w === 4 && num(state.print.margin, 4.5) > 2.5) {
      state.print.margin = 2;
      state.print.gap = 2;
      toast('4" සඳහා page margin 2mm කළා');
    }
    syncInputs();
    commit();
  } else if (el.id === 'nameImgInput' && el.files[0]) {
    readImageFile(el.files[0]).then((url) => {
      state.name.image = url;
      if (state.name.imagePos === 'none') state.name.imagePos = 'left';
      el.value = '';
      syncInputs();
      commit();
      renderGalleries();
      toast('🖼️ Image added');
    });
  } else if (el.id === 'fontUpload' && el.files[0]) {
    const file = el.files[0];
    el.value = '';
    fileToDataURL(file).then(async (dataUrl) => {
      const name = `CF ${file.name.replace(/\.[^.]+$/, '').replace(/[^\w\- ]/g, '').slice(0, 40) || 'Font'}`;
      try {
        await registerFont(name, dataUrl);
      } catch (err) {
        toast('⚠ Font load කරන්න බැරි වුණා');
        return;
      }
      if (!customFonts.some((f) => f.name === name)) customFonts.push({ name, data: dataUrl });
      try { localStorage.setItem(K.FONTS, JSON.stringify(customFonts)); } catch (err) { toast('Font loaded (permanent save කරන්න ලොකු වැඩියි)'); }
      renderFontOptions();
      state[ctx()].font = `cf:${name}`;
      syncInputs();
      commit();
      toast(`🔤 ${name} loaded`);
    });
  } else if ((el.id === 'restoreInput' || el.classList.contains('restore-input')) && el.files[0]) {
    doRestore(el.files[0]);
    el.value = '';
  }
});

$('#subjSearch').addEventListener('input', (e) => {
  view.subjSearch = e.target.value;
  renderSubjectPicker();
});

$('#quickSubjName').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); handleAction('quick-subj-add', e.target, e); }
});

$('#bankNewName').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); handleAction('bank-add', e.target, e); }
});

$('#docTitleInput').addEventListener('input', (e) => {
  state.docTitle = e.target.value;
  saveSoon();
});

$('#docsSearch').addEventListener('input', (e) => {
  docsSearchQuery = e.target.value;
  renderDocs();
});

$('#nameSubjSearch').addEventListener('input', (e) => {
  nameSubjSearchQuery = e.target.value;
  renderNameBankPick();
});

$('#nameQuickSubj').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); handleAction('nb-quick-add', e.target, e); }
});

$('#ghTokenInput').addEventListener('input', (e) => {
  ghToken = e.target.value.trim();
  try { localStorage.setItem(K.GH_TOKEN, ghToken); } catch { /* ignore */ }
  syncDriveUI();
});

document.addEventListener('click', (e) => {
  const tabEl = e.target.closest('[data-tab]');
  if (tabEl) {
    e.preventDefault();
    switchTab(tabEl.dataset.tab);
    return;
  }
  const pick = e.target.closest('[data-pick]');
  if (pick) {
    pickDesign(pick.dataset.target, pick.dataset.pick);
    return;
  }
  const setEl = e.target.closest('[data-set]');
  if (setEl) {
    const v = 'num' in setEl.dataset ? parseFloat(setEl.dataset.val) : setEl.dataset.val;
    setPath(state, setEl.dataset.set, v);
    syncInputs();
    commit();
    return;
  }
  const csetEl = e.target.closest('[data-cset]');
  if (csetEl) {
    setPath(state, `${ctx()}.${csetEl.dataset.cset}`, csetEl.dataset.val);
    commit();
    return;
  }
  const tg = e.target.closest('[data-ctoggle]');
  if (tg) {
    const p = `${ctx()}.${tg.dataset.ctoggle}`;
    setPath(state, p, !getPath(state, p));
    commit();
    return;
  }
  const actEl = e.target.closest('[data-act]');
  if (!actEl) return;
  handleAction(actEl.dataset.act, actEl, e);
});

function moveItem(arr, i, dir) {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return false;
  [arr[i], arr[j]] = [arr[j], arr[i]];
  return true;
}

function handleAction(act, el, e) {
  const idx = parseInt(el.dataset.idx, 10);
  const g = view.bankGrade;
  switch (act) {
    case 'undo': undo(); break;
    case 'redo': redo(); break;
    case 'theme':
      view.dark = !view.dark;
      applyView();
      saveView();
      break;
    case 'backup': doBackup(); break;
    case 'open-download': openDownloadModal(); break;
    case 'open-download-sheet': openDownloadModal('sheet'); break;
    case 'close-download': closeDownloadModal(); break;
    case 'dl-scope':
      dlModalScope = el.dataset.val === 'sheet' ? 'sheet' : 'live';
      updateDownloadModalInfo();
      break;
    case 'dl-dpi':
      dlModalScale = clamp(parseFloat(el.dataset.val) || 2.5, 1.5, 3.5);
      updateDownloadModalInfo();
      break;
    case 'dl-pdf': exportDocument('pdf'); break;
    case 'dl-png': exportDocument('png'); break;
    case 'dl-jpg': exportDocument('jpg'); break;
    case 'dl-html': exportDocument('html'); break;
    case 'dl-json': exportDocument('json'); break;
    case 'print': doPrint(); break;
    case 'sheet-print':
      if (!state.sheet.length) { toast('A4 Sheet එක හිස්'); break; }
      view.previewMode = 'sheet';
      syncDynamic();
      doPrint();
      break;
    case 'reset-all':
      if (!window.confirm('සියලු දත්ත (students, subject banks, sheet) මකා දමන්නද?')) break;
      state = defaultState();
      fullRefresh();
      pushHistory();
      saveNow();
      toast('Reset complete');
      break;

    case 'preview-live': setPreview('live'); break;
    case 'preview-sheet': setPreview('sheet'); break;
    case 'zoom-in': view.zoom = clamp(+(currentZoom() + 0.1).toFixed(2), 0.2, 2); saveView(); queueRender(); break;
    case 'zoom-out': view.zoom = clamp(+(currentZoom() - 0.1).toFixed(2), 0.2, 2); saveView(); queueRender(); break;
    case 'zoom-fit': view.zoom = 0; saveView(); queueRender(); break;

    case 'shrink':
    case 'grow': {
      const c = state[ctx()];
      const steps = [50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 180, 200];
      const cur = steps.findIndex((s) => s >= num(c.scale, 100));
      const ni = clamp((cur < 0 ? 5 : cur) + (act === 'grow' ? 1 : -1), 0, steps.length - 1);
      c.scale = steps[ni];
      syncInputs($('#ribbon'));
      commit();
      break;
    }

    case 'cat':
      view[`${el.dataset.target}Cat`] = el.dataset.val;
      saveView();
      renderCatChips();
      renderGalleries();
      break;

    case 'add-ctx': addBatch(ctx()); break;
    case 'add-name': addBatch('name'); break;
    case 'add-subject': addBatch('subject'); break;
    case 'save-student': saveStudent(); break;

    case 'field-up':
    case 'field-down':
      if (moveItem(state.name.fields, idx, act === 'field-up' ? -1 : 1)) {
        renderFields();
        renderLabels();
        commit();
      }
      break;

    case 'fill-name': {
      const cap = capacity(num(state.name.w, 3.9), num(state.name.h, 1.5));
      state.name.copies = cap.total;
      if (state.name.subjectMode === 'bank') state.name.subjectMode = 'none';
      syncInputs();
      commit();
      toast(`A4 එකට ${cap.total} stickers`);
      break;
    }

    case 'img-remove':
      state.name.image = '';
      state.name.imageX = 0;
      state.name.imageY = 0;
      syncInputs();
      commit();
      renderGalleries();
      break;
    case 'logo-reset':
      state.name.imageX = 0;
      state.name.imageY = 0;
      syncInputs();
      commit();
      renderGalleries();
      toast('↺ Logo position reset');
      break;
    case 'logo-nudge': {
      const mul = e.shiftKey ? 3 : 1;
      const dx = (parseInt(el.dataset.dx, 10) || 0) * mul;
      const dy = (parseInt(el.dataset.dy, 10) || 0) * mul;
      state.name.imageX = clamp(Math.round(num(state.name.imageX, 0) + dx), -220, 220);
      state.name.imageY = clamp(Math.round(num(state.name.imageY, 0) + dy), -140, 140);
      syncInputs();
      commit();
      renderGalleries();
      break;
    }
    case 'logo-snap': {
      const wPx = clamp(num(state.name.w, 3.9), 0.8, 8) * 96;
      const hPx = clamp(num(state.name.h, 1.5), 0.4, 5) * 96;
      const sz = clamp(num(state.name.imageSize, 62), 14, 200);
      const pad = 10;
      const maxX = Math.max(0, Math.round(wPx / 2 - sz / 2 - pad));
      const maxY = Math.max(0, Math.round(hPx / 2 - sz / 2 - pad));
      state.name.imagePos = 'free';
      const v = el.dataset.val;
      state.name.imageX = v.includes('l') ? -maxX : maxX;
      state.name.imageY = v.includes('t') ? -maxY : maxY;
      syncInputs();
      commit();
      renderGalleries();
      break;
    }
    case 'logo-save':
      if (state.name.image && !state.logos.includes(state.name.image)) {
        state.logos.push(state.name.image);
        renderLogos();
        commit();
        toast('★ Logo library එකට save කළා');
      }
      break;
    case 'logo-use':
      if (e.target.closest('button')) break;
      state.name.image = state.logos[idx] || '';
      if (state.name.imagePos === 'none') state.name.imagePos = 'left';
      syncInputs();
      commit();
      renderGalleries();
      break;
    case 'logo-del':
      e.stopPropagation();
      state.logos.splice(idx, 1);
      renderLogos();
      commit();
      break;
    case 'emoji':
      state.name.charEmoji = el.dataset.val;
      state.name.charMode = 'custom';
      syncInputs();
      commit();
      break;

    case 'nb-plus':
    case 'nb-minus': {
      if (!state.name.bankQty) state.name.bankQty = {};
      const id = el.dataset.id;
      const cur = nameSubjectQty(state.name, id);
      state.name.bankQty[id] = clamp(cur + (act === 'nb-plus' ? 1 : -1), 0, 500);
      renderNameBankPick();
      commit();
      break;
    }
    case 'nb-all': {
      if (!state.name.bankQty) state.name.bankQty = {};
      const q = clamp(parseInt(state.name.perSubject, 10) || 1, 1, 500);
      getNameBankSubjects(state.name.bankGrade).forEach((s) => { state.name.bankQty[s.id] = q; });
      renderNameBankPick();
      commit();
      break;
    }
    case 'nb-none':
      if (!state.name.bankQty) state.name.bankQty = {};
      getNameBankSubjects(state.name.bankGrade).forEach((s) => { state.name.bankQty[s.id] = 0; });
      state.name.bankPick = [];
      renderNameBankPick();
      commit();
      break;
    case 'nb-quick-add': {
      const inp = $('#nameQuickSubj');
      const name = inp.value.trim();
      if (!name) { toast('විෂය නම type කරන්න'); break; }
      const item = makeSubject(name);
      const tg = state.name.bankGrade === 'all' ? '5' : state.name.bankGrade;
      state.banks[tg].push(item);
      if (!state.name.bankQty) state.name.bankQty = {};
      state.name.bankQty[item.id] = clamp(parseInt(state.name.perSubject, 10) || 1, 1, 500);
      inp.value = '';
      renderNameBankPick();
      renderSubjectPicker();
      renderBank();
      commit();
      toast(`+ ${name} (ශ්‍රේණිය ${tg})`);
      break;
    }

    case 'fm-convert': {
      const out = convertFM($('#fmInput').value.trim());
      $('#fmOutput').textContent = out;
      $('#fmUseRow').hidden = !out;
      break;
    }
    case 'fm-use': {
      const out = $('#fmOutput').textContent;
      if (out) {
        setField(state.name, el.dataset.key, out);
        syncInputs();
        commit();
        toast('✓ Converted text added');
      }
      break;
    }

    case 'subj-grade':
      state.subject.grade = el.dataset.val;
      renderSubjectPicker();
      commit();
      break;
    case 'qty-plus':
    case 'qty-minus': {
      const id = el.dataset.id;
      const cur = parseInt(state.subject.qty[id], 10) || 0;
      state.subject.qty[id] = clamp(cur + (act === 'qty-plus' ? 1 : -1), 0, 500);
      renderSubjectPicker();
      commit();
      break;
    }
    case 'subj-all': {
      const q = clamp(parseInt(state.subject.defaultQty, 10) || 1, 1, 500);
      (state.banks[state.subject.grade] || []).forEach((s) => { state.subject.qty[s.id] = q; });
      renderSubjectPicker();
      commit();
      break;
    }
    case 'subj-clear':
      (state.banks[state.subject.grade] || []).forEach((s) => { delete state.subject.qty[s.id]; });
      renderSubjectPicker();
      commit();
      break;
    case 'quick-subj-add': {
      const inp = $('#quickSubjName');
      const name = inp.value.trim();
      if (!name) { toast('විෂය නම type කරන්න'); break; }
      const item = makeSubject(name);
      const sg = state.subject.grade;
      state.banks[sg].push(item);
      state.subject.qty[item.id] = clamp(parseInt(state.subject.defaultQty, 10) || 1, 1, 500);
      inp.value = '';
      renderSubjectPicker();
      renderBank();
      renderNameBankPick();
      commit();
      toast(`+ ${name} (ශ්‍රේණිය ${sg})`);
      break;
    }

    case 'bank-grade':
      view.bankGrade = el.dataset.val;
      saveView();
      renderBank();
      break;
    case 'bank-add': {
      const name = $('#bankNewName').value.trim();
      if (!name) { toast('විෂය නම type කරන්න'); break; }
      state.banks[g].push(makeSubject(name, $('#bankNewIcon').value.trim()));
      $('#bankNewName').value = '';
      $('#bankNewIcon').value = '';
      renderBank();
      renderSubjectPicker();
      renderNameBankPick();
      commit();
      toast(`+ ${name}`);
      break;
    }
    case 'bank-bulk': {
      const lines = $('#bankBulk').value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      if (!lines.length) break;
      lines.forEach((n) => state.banks[g].push(makeSubject(n)));
      $('#bankBulk').value = '';
      renderBank();
      renderSubjectPicker();
      renderNameBankPick();
      commit();
      toast(`+ ${lines.length} subjects → ශ්‍රේණිය ${g}`);
      break;
    }
    case 'bank-copy': {
      const from = $('#bankCopyFrom').value;
      const have = new Set(state.banks[g].map((s) => s.name));
      let added = 0;
      (state.banks[from] || []).forEach((s) => {
        if (!have.has(s.name)) { state.banks[g].push(makeSubject(s.name, s.icon)); added++; }
      });
      renderBank();
      renderSubjectPicker();
      renderNameBankPick();
      commit();
      toast(`ශ්‍රේණිය ${from} → ${g}: ${added} subjects copied`);
      break;
    }
    case 'bank-reset':
      if (!window.confirm(`ශ්‍රේණිය ${g} default විෂයන් වලට reset කරන්නද?`)) break;
      state.banks[g] = defaultBank(g);
      renderBank();
      renderSubjectPicker();
      renderNameBankPick();
      commit();
      break;
    case 'bank-clear':
      if (!window.confirm(`ශ්‍රේණිය ${g} විෂයන් සියල්ල මකන්නද?`)) break;
      state.banks[g] = [];
      renderBank();
      renderSubjectPicker();
      renderNameBankPick();
      commit();
      break;
    case 'bank-up':
    case 'bank-down':
      if (moveItem(state.banks[g], idx, act === 'bank-up' ? -1 : 1)) {
        renderBank();
        renderSubjectPicker();
        renderNameBankPick();
        commit();
      }
      break;
    case 'bank-del': {
      const [rm] = state.banks[g].splice(idx, 1);
      if (rm) {
        delete state.subject.qty[rm.id];
        state.name.bankPick = state.name.bankPick.filter((x) => x !== rm.id);
      }
      renderBank();
      renderSubjectPicker();
      renderNameBankPick();
      commit();
      break;
    }

    case 'stu-load': {
      const s = state.students[idx];
      if (!s) break;
      state.name = mergeDeep(defaultState().name, clone(s.cfg));
      switchTab('name');
      fullRefresh();
      commit();
      toast(`👤 ${fieldVal(s.cfg, 'name')} loaded`);
      break;
    }
    case 'stu-sheet': {
      const s = state.students[idx];
      if (!s) break;
      const cfg = mergeDeep(defaultState().name, clone(s.cfg));
      const items = nameItems(cfg);
      state.sheet.push({ id: uid('b'), kind: 'name', label: fieldVal(cfg, 'name') || 'Student', cfg, items });
      renderSheet();
      commit();
      toast(`✓ ${items.length} tags → A4 Sheet`);
      break;
    }
    case 'stu-del':
      state.students.splice(idx, 1);
      renderStudents();
      commit();
      break;

    case 'bulk-sheet':
    case 'bulk-save': {
      const rows = bulkRows();
      if (!rows.length) { toast('ළමයින්ගේ නම් පේළියකට එක බැගින් type කරන්න'); break; }
      const copies = clamp(parseInt($('#bulkCopies').value, 10) || 1, 1, 50);
      rows.forEach(([n, s, gr]) => {
        const cfg = clone(state.name);
        cfg.blank = false;
        setField(cfg, 'name', n || '');
        if (s) setField(cfg, 'school', s);
        if (gr) setField(cfg, 'grade', gr);
        cfg.copies = copies;
        if (act === 'bulk-sheet') {
          state.sheet.push({ id: uid('b'), kind: 'name', label: n || 'Student', cfg, items: nameItems(cfg) });
        } else {
          state.students.unshift({ id: uid('st'), cfg, at: Date.now() });
        }
      });
      if (act === 'bulk-sheet') { renderSheet(); setPreview('sheet'); } else { renderStudents(); }
      commit();
      toast(act === 'bulk-sheet' ? `✓ ළමයින් ${rows.length} දෙනෙකුගේ tags A4 Sheet එකට` : `💾 ළමයින් ${rows.length} save කළා`);
      break;
    }

    case 'sheet-edit': {
      const b = state.sheet[idx];
      if (!b) break;
      if (b.kind === 'name') {
        state.name = mergeDeep(defaultState().name, clone(b.cfg));
        switchTab('name');
      } else {
        state.subject = mergeDeep(defaultState().subject, clone(b.cfg));
        switchTab('subject');
      }
      fullRefresh();
      commit();
      toast(`✏️ Loaded "${b.label}" to editor`);
      break;
    }
    case 'sheet-up':
    case 'sheet-down':
      if (moveItem(state.sheet, idx, act === 'sheet-up' ? -1 : 1)) { renderSheet(); commit(); }
      break;
    case 'sheet-dup':
      state.sheet.splice(idx + 1, 0, { ...clone(state.sheet[idx]), id: uid('b') });
      renderSheet();
      commit();
      break;
    case 'sheet-del':
      state.sheet.splice(idx, 1);
      renderSheet();
      commit();
      break;
    case 'sheet-clear':
      if (!state.sheet.length || !window.confirm('A4 Sheet එකේ batches සියල්ල මකන්නද?')) break;
      state.sheet = [];
      renderSheet();
      commit();
      break;

    case 'font-del': {
      const f = customFonts[idx];
      if (!f) break;
      customFonts.splice(idx, 1);
      delete customFontMap[`cf:${f.name}`];
      try { localStorage.setItem(K.FONTS, JSON.stringify(customFonts)); } catch (err) { /* ignore */ }
      ['name', 'subject'].forEach((k) => { if (state[k].font === `cf:${f.name}`) state[k].font = 'fm_abhaya'; });
      renderFontOptions();
      syncInputs();
      commit();
      break;
    }

    case 'doc-new': {
      saveActiveDoc().then(() => {
        const def = defaultState();
        state.docId = uid('doc');
        state.docTitle = `Document ${docsCache.length + 1}`;
        state.name = def.name;
        state.subject = def.subject;
        state.sheet = [];
        state.print = def.print;
        fullRefresh();
        pushHistory();
        saveNow();
        toast(`📄 New document created`);
      });
      break;
    }
    case 'doc-save-copy': {
      const copyId = uid('doc');
      const copyTitle = `${state.docTitle || 'Document'} (Copy)`;
      const rec = buildDocRecord(copyId, copyTitle);
      docsCache.unshift(rec);
      DocDB.put(rec).then(() => {
        state.docId = copyId;
        state.docTitle = copyTitle;
        renderDocs();
        syncDriveUI();
        saveNow();
        toast(`⧉ Saved as "${copyTitle}"`);
      });
      break;
    }
    case 'doc-open': {
      const did = el.dataset.docId;
      const doc = docsCache.find((d) => d.id === did);
      if (!doc || !doc.data) break;
      saveActiveDoc().then(() => {
        const def = defaultState();
        state.docId = doc.id;
        state.docTitle = doc.title;
        state.name = mergeDeep(def.name, clone(doc.data.name));
        state.subject = mergeDeep(def.subject, clone(doc.data.subject));
        state.sheet = Array.isArray(doc.data.sheet) ? clone(doc.data.sheet) : [];
        state.print = mergeDeep(def.print, clone(doc.data.print));
        fullRefresh();
        pushHistory();
        saveNow();
        toast(`📂 Opened "${doc.title}"`);
      });
      break;
    }
    case 'doc-export': {
      const did = el.dataset.docId;
      const doc = docsCache.find((d) => d.id === did);
      if (!doc) break;
      const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(doc.title || 'document').replace(/[^\w\u0D80-\u0DFF\- ]+/g, '_')}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('⬇ Document downloaded');
      break;
    }
    case 'doc-del': {
      const did = el.dataset.docId;
      if (!window.confirm('මෙම document එක delete කරන්නද?')) break;
      docsCache = docsCache.filter((d) => d.id !== did);
      DocDB.del(did).then(() => {
        if (did === state.docId) {
          if (docsCache.length) {
            const next = docsCache[0];
            const def = defaultState();
            state.docId = next.id;
            state.docTitle = next.title;
            state.name = mergeDeep(def.name, clone(next.data.name));
            state.subject = mergeDeep(def.subject, clone(next.data.subject));
            state.sheet = Array.isArray(next.data.sheet) ? clone(next.data.sheet) : [];
            state.print = mergeDeep(def.print, clone(next.data.print));
          } else {
            state.docId = uid('doc');
            state.docTitle = 'Document 1';
            state.sheet = [];
          }
          fullRefresh();
          saveNow();
        } else {
          renderDocs();
          syncDriveUI();
        }
        toast('🗑 Document deleted');
      });
      break;
    }
    case 'drive-sync-or-setup':
      if (/^https:\/\/script\.google\.com\//i.test(String(state.drive?.scriptUrl || '').trim())) {
        syncAllDocsToDrive();
      } else {
        switchTab('docs');
        toast('☁️ Google Drive auto-backup සඳහා Apps Script setup කරන්න');
      }
      break;
    case 'drive-sync-now':
      syncAllDocsToDrive();
      break;
    case 'drive-copy-script': {
      const fid = extractDriveFolderId(state.drive?.folderUrl);
      const code = buildAppsScriptCode(fid);
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code).then(() => toast('📋 Apps Script copied! script.google.com හි paste කරන්න'));
      } else {
        window.prompt('Copy this Apps Script code:', code);
      }
      break;
    }
    case 'gh-sync-or-setup':
      if (ghToken && getGitHubCfg().owner && getGitHubCfg().repo) {
        pushToGitHub(false);
      } else {
        switchTab('docs');
        toast('🐙 GitHub Live Sync සඳහා Token & Repo setup කරන්න');
      }
      break;
    case 'gh-push':
      pushToGitHub(false);
      break;
    case 'gh-pull':
      fetchGitHubLive(true);
      break;
    case 'gh-export-file': {
      const payload = buildGitHubPayload();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'studio-data.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('💾 data/studio-data.json downloaded');
      break;
    }
    default: break;
  }
}

/* Keyboard shortcuts */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const m = $('#downloadModal');
    if (m && !m.hidden) { closeDownloadModal(); return; }
  }
  const mod = e.ctrlKey || e.metaKey;
  if (!mod) return;
  const k = e.key.toLowerCase();
  const t = e.target;
  const typing = (t.tagName === 'INPUT' && ['text', 'number', 'search'].includes(t.type)) || t.tagName === 'TEXTAREA';
  if (k === 's') { e.preventDefault(); saveStudent(); return; }
  if (k === 'p') { e.preventDefault(); doPrint(); return; }
  if (k === 'd' && e.shiftKey) { e.preventDefault(); openDownloadModal(); return; }
  if (typing) return;
  if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
});

/* Preview resizer */
$('#resizer').addEventListener('mousedown', (e) => {
  e.preventDefault();
  const startX = e.clientX;
  const startW = view.previewW;
  document.body.classList.add('resizing');
  const move = (ev) => {
    view.previewW = clamp(startW - (ev.clientX - startX), 320, Math.max(340, window.innerWidth - 600));
    $('#main').style.setProperty('--pw', `${view.previewW}px`);
  };
  const up = () => {
    document.removeEventListener('mousemove', move);
    document.removeEventListener('mouseup', up);
    document.body.classList.remove('resizing');
    saveView();
    queueRender();
  };
  document.addEventListener('mousemove', move);
  document.addEventListener('mouseup', up);
});

/* Direct Logo Drag-to-Move inside Live A4 Preview */
$('#pages').addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  if (view.previewMode !== 'live' || ctx() !== 'name') return;
  const img = e.target.closest('[data-logo-img="1"]');
  if (!img) return;
  e.preventDefault();

  const startX = e.clientX;
  const startY = e.clientY;
  const origX = num(state.name.imageX, 0);
  const origY = num(state.name.imageY, 0);
  const z = currentZoom() || 1;
  const pos = state.name.imagePos || 'left';
  const allImgs = $$('#pages [data-logo-img="1"]');
  const xSlider = $('[data-bind="name.imageX"]');
  const ySlider = $('[data-bind="name.imageY"]');
  const xOut = $('[data-out="name.imageX"]');
  const yOut = $('[data-out="name.imageY"]');

  document.body.classList.add('dragging-logo');
  allImgs.forEach((el) => el.classList.add('dragging'));

  const badge = h('div', 'drag-coord', `X: ${origX}px · Y: ${origY}px`);
  badge.style.left = `${e.clientX + 14}px`;
  badge.style.top = `${e.clientY - 30}px`;
  document.body.appendChild(badge);

  let moved = false;
  const onMove = (ev) => {
    let nx = Math.round(clamp(origX + (ev.clientX - startX) / z, -220, 220));
    let ny = Math.round(clamp(origY + (ev.clientY - startY) / z, -140, 140));
    // Gentle magnetic snap to center axis (hold Shift to bypass)
    if (!ev.shiftKey) {
      if (Math.abs(nx) <= 3) nx = 0;
      if (Math.abs(ny) <= 3) ny = 0;
    }
    if (nx !== state.name.imageX || ny !== state.name.imageY) moved = true;
    state.name.imageX = nx;
    state.name.imageY = ny;
    const tf = logoTransform(pos, nx, ny);
    allImgs.forEach((el) => { el.style.transform = tf; });
    if (xSlider) xSlider.value = String(nx);
    if (ySlider) ySlider.value = String(ny);
    if (xOut) xOut.textContent = String(nx);
    if (yOut) yOut.textContent = String(ny);
    badge.textContent = `X: ${nx >= 0 ? '+' : ''}${nx}px · Y: ${ny >= 0 ? '+' : ''}${ny}px`;
    badge.style.left = `${ev.clientX + 14}px`;
    badge.style.top = `${ev.clientY - 30}px`;
  };

  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    document.body.classList.remove('dragging-logo');
    allImgs.forEach((el) => el.classList.remove('dragging'));
    badge.remove();
    if (moved) {
      renderGalleries();
      saveSoon();
      pushHistorySoon();
      syncDynamic();
    }
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
});

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (!view.zoom) queueRender(); }, 150);
});

/* ---------------- Init ---------------- */
async function init() {
  try {
    ghToken = localStorage.getItem(K.GH_TOKEN) || '';
  } catch { ghToken = ''; }
  try {
    const raw = localStorage.getItem(K.STATE);
    if (raw) state = mergeDeep(defaultState(), JSON.parse(raw));
  } catch (e) { state = defaultState(); }
  try {
    const rv = localStorage.getItem(K.VIEW);
    if (rv) view = { ...DEFAULT_VIEW, ...JSON.parse(rv) };
  } catch (e) { view = { ...DEFAULT_VIEW }; }
  GRADES.forEach((g) => { if (!Array.isArray(state.banks[g])) state.banks[g] = defaultBank(g); });

  fillGradeSelects();
  renderEmojiPalette();
  docsCache = (await DocDB.getAll()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  if (!docsCache.some((d) => d.id === state.docId)) {
    const rec = buildDocRecord();
    docsCache.unshift(rec);
    await DocDB.put(rec);
  }
  fullRefresh();
  pushHistory();
  fetchGitHubLive(false);

  try {
    const rf = localStorage.getItem(K.FONTS);
    if (rf) {
      customFonts = JSON.parse(rf) || [];
      for (const f of customFonts) {
        try { await registerFont(f.name, f.data); } catch (e) { /* skip broken */ }
      }
      renderFontOptions();
      syncInputs($('#ribbon'));
      queueRender();
    }
  } catch (e) { customFonts = []; }

  if (document.fonts) {
    document.fonts.ready.then(() => { renderGalleries(); queueRender(); });
    let fontTimer = null;
    document.fonts.addEventListener('loadingdone', () => {
      clearTimeout(fontTimer);
      fontTimer = setTimeout(() => { queueRender(); }, 120);
    });
  }
}

init();
