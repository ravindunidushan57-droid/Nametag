const LABELS = {
  si: {
    name: 'නම:',
    school: 'පාසල:',
    grade: 'ශ්‍රේණිය:',
    subject: 'විෂය:',
  },
  en: {
    name: 'Name:',
    school: 'School:',
    grade: 'Grade:',
    subject: 'Subject:',
  },
  both: {
    name: 'නම / Name:',
    school: 'පාසල / School:',
    grade: 'ශ්‍රේණිය / Grade:',
    subject: 'විෂය / Subject:',
  },
};

const PRESET_SUBJECTS_SI = [
  'සිංහල',
  'ගණිතය',
  'විද්‍යාව',
  'ඉංග්‍රීසි',
  'ඉතිහාසය',
  'බුද්ධ ධර්මය',
  'පරිසරය',
  'චිත්‍ර',
  'සෞඛ්‍යය හා ශාරීරික අධ්‍යාපනය',
  'පුරවැසි අධ්‍යාපනය',
];

const PRESET_SUBJECTS_EN = [
  'Mathematics',
  'Science',
  'English',
  'Sinhala',
  'History',
  'Geography',
  'Buddhism',
  'ICT',
  'Health & PE',
  'Art',
];

const els = {
  langMode: document.getElementById('langMode'),
  stickerMode: document.getElementById('stickerMode'),
  studentName: document.getElementById('studentName'),
  schoolName: document.getElementById('schoolName'),
  grade: document.getElementById('grade'),
  singleSubject: document.getElementById('singleSubject'),
  singleSubjectWrap: document.getElementById('singleSubjectWrap'),
  multiSubjectWrap: document.getElementById('multiSubjectWrap'),
  subjectList: document.getElementById('subjectList'),
  repeatCountWrap: document.getElementById('repeatCountWrap'),
  repeatCount: document.getElementById('repeatCount'),
  presetSiBtn: document.getElementById('presetSiBtn'),
  presetEnBtn: document.getElementById('presetEnBtn'),
  logoInput: document.getElementById('logoInput'),
  removeLogoBtn: document.getElementById('removeLogoBtn'),
  stickerWidth: document.getElementById('stickerWidth'),
  stickerHeight: document.getElementById('stickerHeight'),
  borderStyle: document.getElementById('borderStyle'),
  themeColor: document.getElementById('themeColor'),
  showCutMarks: document.getElementById('showCutMarks'),
  printBtn: document.getElementById('printBtn'),
  resetBtn: document.getElementById('resetBtn'),
  saveStatus: document.getElementById('saveStatus'),
  pagesContainer: document.getElementById('pagesContainer'),
  sheetInfo: document.getElementById('sheetInfo'),
};

const STORAGE_KEY = 'book_name_sticker_maker_v1';
let logoDataUrl = '';

function saveState() {
  try {
    const state = {
      langMode: els.langMode.value,
      stickerMode: els.stickerMode.value,
      studentName: els.studentName.value,
      schoolName: els.schoolName.value,
      grade: els.grade.value,
      singleSubject: els.singleSubject.value,
      subjectList: els.subjectList.value,
      repeatCount: els.repeatCount.value,
      stickerWidth: els.stickerWidth.value,
      stickerHeight: els.stickerHeight.value,
      borderStyle: els.borderStyle.value,
      themeColor: els.themeColor.value,
      showCutMarks: els.showCutMarks.checked,
      logoDataUrl,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (els.saveStatus) {
      els.saveStatus.textContent = '✓ Auto-saved';
    }
  } catch (err) {
    if (els.saveStatus) {
      els.saveStatus.textContent = '⚠ Storage full (logo too large)';
    }
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const state = JSON.parse(raw);
    if (state.langMode) els.langMode.value = state.langMode;
    if (state.stickerMode) els.stickerMode.value = state.stickerMode;
    if (typeof state.studentName === 'string') els.studentName.value = state.studentName;
    if (typeof state.schoolName === 'string') els.schoolName.value = state.schoolName;
    if (typeof state.grade === 'string') els.grade.value = state.grade;
    if (typeof state.singleSubject === 'string') els.singleSubject.value = state.singleSubject;
    if (typeof state.subjectList === 'string') els.subjectList.value = state.subjectList;
    if (state.repeatCount) els.repeatCount.value = state.repeatCount;
    if (state.stickerWidth) els.stickerWidth.value = state.stickerWidth;
    if (state.stickerHeight) els.stickerHeight.value = state.stickerHeight;
    if (state.borderStyle) els.borderStyle.value = state.borderStyle;
    if (state.themeColor) els.themeColor.value = state.themeColor;
    if (typeof state.showCutMarks === 'boolean') els.showCutMarks.checked = state.showCutMarks;
    if (state.logoDataUrl) {
      logoDataUrl = state.logoDataUrl;
      els.removeLogoBtn.classList.remove('hidden');
    }
  } catch {
    // Ignore corrupted storage
  }
}

function getRowsPerPage(heightInches) {
  const h = parseFloat(heightInches);
  if (h <= 1.5) return 7; // 14 stickers per A4
  if (h <= 1.75) return 6; // 12 stickers per A4
  return 5; // 10 stickers per A4 for 2.0"
}

function updateModeVisibility() {
  const mode = els.stickerMode.value;
  els.singleSubjectWrap.classList.toggle('hidden', mode !== 'single-subject');
  els.multiSubjectWrap.classList.toggle('hidden', mode !== 'multi-subject');
  els.repeatCountWrap.classList.toggle('hidden', mode === 'multi-subject');
}

function buildStickerElement(subjectValue) {
  const lang = els.langMode.value;
  const mode = els.stickerMode.value;
  const labels = LABELS[lang];
  const borderClass = `border-${els.borderStyle.value}`;

  const sticker = document.createElement('div');
  sticker.className = `sticker ${borderClass}`;

  const inner = document.createElement('div');
  inner.className = 'sticker-inner';

  if (logoDataUrl) {
    const img = document.createElement('img');
    img.src = logoDataUrl;
    img.alt = 'School Logo';
    img.className = 'sticker-logo';
    inner.appendChild(img);
  }

  const body = document.createElement('div');
  body.className = 'sticker-body';

  const rows = [
    { label: labels.name, value: els.studentName.value.trim(), cls: 'is-name' },
    { label: labels.school, value: els.schoolName.value.trim(), cls: '' },
    { label: labels.grade, value: els.grade.value.trim(), cls: '' },
  ];

  if (mode === 'single-subject' || mode === 'multi-subject') {
    rows.push({
      label: labels.subject,
      value: subjectValue,
      cls: 'is-subject',
    });
  }

  rows.forEach((r) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'sticker-row';

    const labelEl = document.createElement('span');
    labelEl.className = 'sticker-label';
    labelEl.textContent = r.label;

    const valEl = document.createElement('span');
    valEl.className = `sticker-value ${r.cls}`.trim();
    valEl.textContent = r.value || '........................................';

    rowEl.appendChild(labelEl);
    rowEl.appendChild(valEl);
    body.appendChild(rowEl);
  });

  inner.appendChild(body);
  sticker.appendChild(inner);
  return sticker;
}

function renderStickers() {
  updateModeVisibility();

  const widthIn = els.stickerWidth.value;
  const heightIn = els.stickerHeight.value;
  document.documentElement.style.setProperty('--sticker-w', `${widthIn}in`);
  document.documentElement.style.setProperty('--sticker-h', `${heightIn}in`);
  document.documentElement.style.setProperty('--sticker-theme', els.themeColor.value);

  const mode = els.stickerMode.value;
  let items = [];

  if (mode === 'multi-subject') {
    const lines = els.subjectList.value
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    items = lines.length > 0 ? lines : [''];
  } else if (mode === 'single-subject') {
    const count = Math.max(1, Math.min(28, parseInt(els.repeatCount.value, 10) || 10));
    const subj = els.singleSubject.value.trim();
    items = Array.from({ length: count }, () => subj);
  } else {
    const count = Math.max(1, Math.min(28, parseInt(els.repeatCount.value, 10) || 10));
    items = Array.from({ length: count }, () => '');
  }

  const rowsPerPage = getRowsPerPage(heightIn);
  const perPage = rowsPerPage * 2;
  const totalPages = Math.ceil(items.length / perPage);

  els.sheetInfo.textContent = `A4 Preview — ${items.length} Sticker(s) | ${totalPages} Page(s) | ${widthIn}" × ${heightIn}"`;

  els.pagesContainer.innerHTML = '';

  for (let p = 0; p < totalPages; p++) {
    const page = document.createElement('div');
    page.className = 'a4-page';
    if (els.showCutMarks.checked) {
      page.classList.add('with-cut-space');
    }

    const slice = items.slice(p * perPage, (p + 1) * perPage);
    slice.forEach((subj) => {
      page.appendChild(buildStickerElement(subj));
    });

    els.pagesContainer.appendChild(page);
  }

  saveState();
}

// Event Listeners
[
  els.langMode,
  els.stickerMode,
  els.studentName,
  els.schoolName,
  els.grade,
  els.singleSubject,
  els.subjectList,
  els.repeatCount,
  els.stickerWidth,
  els.stickerHeight,
  els.borderStyle,
  els.themeColor,
  els.showCutMarks,
].forEach((el) => {
  el.addEventListener('input', renderStickers);
  el.addEventListener('change', renderStickers);
});

els.presetSiBtn.addEventListener('click', () => {
  els.subjectList.value = PRESET_SUBJECTS_SI.join('\n');
  renderStickers();
});

els.presetEnBtn.addEventListener('click', () => {
  els.subjectList.value = PRESET_SUBJECTS_EN.join('\n');
  renderStickers();
});

els.logoInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    logoDataUrl = String(reader.result || '');
    els.removeLogoBtn.classList.remove('hidden');
    renderStickers();
  };
  reader.readAsDataURL(file);
});

els.removeLogoBtn.addEventListener('click', () => {
  logoDataUrl = '';
  els.logoInput.value = '';
  els.removeLogoBtn.classList.add('hidden');
  renderStickers();
});

els.printBtn.addEventListener('click', () => {
  window.print();
});

els.resetBtn.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
});

// Load saved state and render
loadState();
renderStickers();
