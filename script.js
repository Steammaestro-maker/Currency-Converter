'use strict';

/* ====== Настройки ====== */
const API_URL = 'https://open.er-api.com/v6/latest/USD';
const CACHE_KEY = 'cc.rates';
const CACHE_TTL = 60 * 60 * 1000; // 1 час
const DEFAULT_FAVORITES = ['USD', 'EUR', 'KGS', 'RUB'];
const SHORT_NAMES = { KGS: 'Сом' }; // короткое имя, как в макете Figma

/* ====== Состояние ====== */
const state = {
  rates: null,          // { USD: 1, EUR: 0.85, ... }
  updated: null,        // Date
  from: 'USD',
  to: 'KGS',
  amount: 100,
  favorites: load('cc.favorites', DEFAULT_FAVORITES),
};

const $ = id => document.getElementById(id);
const el = {
  amount: $('amount'), amountHint: $('amountHint'),
  fromSelect: $('fromSelect'), toSelect: $('toSelect'),
  fromCode: $('fromCode'), fromName: $('fromName'), fromStar: $('fromStar'),
  toCode: $('toCode'), toName: $('toName'), toStar: $('toStar'),
  swap: $('swapBtn'),
  resultLabel: $('resultLabel'), resultValue: $('resultValue'),
  rateLine: $('rateLine'), updatedLine: $('updatedLine'),
  chips: $('chips'), favList: $('favList'), favEmpty: $('favEmpty'), listCaption: $('listCaption'),
  banner: $('banner'), bannerText: $('bannerText'), retry: $('retryBtn'),
  theme: $('themeToggle'),
};

const names = new Intl.DisplayNames(['ru'], { type: 'currency' });

/* ====== localStorage ====== */
function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* приватный режим */ }
}

/* ====== API ====== */
async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function loadRates(force = false) {
  const cached = load(CACHE_KEY, null);
  if (!force && cached && Date.now() - cached.savedAt < CACHE_TTL) {
    applyRates(cached.data);
    return;
  }
  try {
    const data = await getJSON(API_URL);
    if (data.result !== 'success') throw new Error(data['error-type'] || 'API error');
    save(CACHE_KEY, { savedAt: Date.now(), data });
    applyRates(data);
    showError(null);
  } catch (err) {
    if (cached) {                       // офлайн: показываем последние сохранённые курсы
      applyRates(cached.data);
      showError('Нет связи с сервером. Показаны сохранённые курсы.');
    } else {
      showError('Не удалось загрузить курсы. Проверьте интернет.');
      el.resultValue.textContent = '—';
      el.updatedLine.textContent = 'Курсы недоступны';
    }
  }
}

function applyRates(data) {
  state.rates = data.rates;
  state.updated = new Date(data.time_last_update_unix * 1000);
  fillSelects();
  render();
}

/* ====== Вычисления и форматирование ====== */
function rateOf(from, to) {
  return state.rates[to] / state.rates[from];   // кросс-курс через USD
}
function fmt(n, min = 2, max = 2) {
  return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: min, maximumFractionDigits: max }).format(n);
}
function fmtResult(n) {
  return fmt(n, 2, Math.abs(n) < 1 ? 6 : 2);
}
function nameOf(code) {
  if (SHORT_NAMES[code]) return SHORT_NAMES[code];
  let n;
  try { n = names.of(code); } catch { n = code; }
  return n.charAt(0).toUpperCase() + n.slice(1);
}
function fullNameOf(code) {
  let n;
  try { n = names.of(code); } catch { n = code; }
  return n.charAt(0).toUpperCase() + n.slice(1);
}
function parseAmount(str) {
  const n = parseFloat(str.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/* ====== Отрисовка ====== */
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';

function fillSelects() {
  const codes = Object.keys(state.rates).sort();
  const opts = codes.map(c => `<option value="${c}">${c} — ${fullNameOf(c)}</option>`).join('');
  el.fromSelect.innerHTML = opts;
  el.toSelect.innerHTML = opts;
  el.fromSelect.value = state.from;
  el.toSelect.value = state.to;
}

function setStar(btn, code) {
  const on = state.favorites.includes(code);
  btn.classList.toggle('on', on);
  btn.innerHTML = STAR;
  btn.setAttribute('aria-pressed', on);
  btn.setAttribute('aria-label', on ? `Убрать ${code} из избранного` : `Добавить ${code} в избранное`);
}

function render() {
  const { from, to } = state;
  el.fromCode.textContent = from; el.fromName.textContent = nameOf(from);
  el.toCode.textContent = to;     el.toName.textContent = nameOf(to);
  setStar(el.fromStar, from);
  setStar(el.toStar, to);
  if (el.fromSelect.options.length) { el.fromSelect.value = from; el.toSelect.value = to; }

  renderChips();
  renderList();

  if (!state.rates) return;

  const rate = rateOf(from, to);
  el.rateLine.textContent = `1 ${from} = ${fmt(rate, 2, 4)} ${to}`;
  el.updatedLine.textContent = `Обновлено: ${state.updated.toLocaleDateString('ru-RU')}`;

  if (state.amount === null) {
    el.resultLabel.textContent = '';
    el.resultValue.textContent = '—';
  } else {
    el.resultLabel.textContent = `${fmt(state.amount, 0, 6)} ${from} =`;
    el.resultValue.textContent = `${fmtResult(state.amount * rate)} ${to}`;
  }
}

function renderChips() {
  el.chips.innerHTML = '';
  state.favorites.forEach(code => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (code === state.from ? ' active' : '');
    b.textContent = code;
    b.setAttribute('aria-pressed', code === state.from);
    b.addEventListener('click', () => { state.from = code; render(); });
    el.chips.appendChild(b);
  });
}

function renderList() {
  el.listCaption.textContent = `Курс к ${state.from}`;
  el.favList.innerHTML = '';
  const items = state.favorites.filter(c => c !== state.from);
  el.favEmpty.hidden = state.favorites.length > 0;
  el.listCaption.parentElement.querySelector('.rows').hidden = items.length === 0;

  items.forEach(code => {
    const li = document.createElement('li');
    const row = document.createElement('div');
    row.className = 'fav-row';

    const main = document.createElement('button');
    main.type = 'button';
    main.className = 'fav-main';
    main.setAttribute('aria-label', `Конвертировать в ${code}`);
    const rate = state.rates ? fmt(rateOf(state.from, code), 2, 4) : '…';
    main.innerHTML = `<span class="cur-text"><span class="code">${code}</span><span class="name">${fullNameOf(code)}</span></span><span class="fav-rate">${rate}</span>`;
    main.addEventListener('click', () => { state.to = code; render(); });

    const star = document.createElement('button');
    star.type = 'button';
    star.className = 'star';
    setStar(star, code);
    star.addEventListener('click', () => toggleFavorite(code));

    row.append(main, star);
    li.appendChild(row);
    el.favList.appendChild(li);
  });
}

function showError(msg) {
  el.banner.hidden = !msg;
  el.bannerText.textContent = msg || '';
}

/* ====== Избранное ====== */
function toggleFavorite(code) {
  const i = state.favorites.indexOf(code);
  if (i >= 0) state.favorites.splice(i, 1);
  else state.favorites.push(code);
  save('cc.favorites', state.favorites);
  render();
}

/* ====== Тема ====== */
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  el.theme.setAttribute('aria-checked', theme === 'dark');
  save('cc.theme', theme);
}
const savedTheme = load('cc.theme', null);
setTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
el.theme.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

/* ====== События ====== */
el.amount.addEventListener('input', () => {
  state.amount = parseAmount(el.amount.value);
  const bad = state.amount === null;
  el.amount.setAttribute('aria-invalid', bad);
  el.amountHint.hidden = !bad;
  render();
});
el.fromSelect.addEventListener('change', () => { state.from = el.fromSelect.value; render(); });
el.toSelect.addEventListener('change', () => { state.to = el.toSelect.value; render(); });
el.fromStar.addEventListener('click', () => toggleFavorite(state.from));
el.toStar.addEventListener('click', () => toggleFavorite(state.to));
el.swap.addEventListener('click', () => {
  [state.from, state.to] = [state.to, state.from];
  el.swap.classList.toggle('spin');
  render();
});
el.retry.addEventListener('click', () => loadRates(true));

/* ====== Старт ====== */
render();
loadRates();
