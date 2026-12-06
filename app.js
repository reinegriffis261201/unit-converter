'use strict';

/* Unit definitions: factor = how many base units one unit equals.
   Base units: metre, kilogram, litre, square metre, m/s, second, byte.
   Temperature is special-cased (offset scales), not a factor. */
const CATEGORIES = {
  length: {
    label: 'Length',
    base: 'm',
    units: [
      ['mm', 'Millimetre', 0.001], ['cm', 'Centimetre', 0.01],
      ['m', 'Metre', 1], ['km', 'Kilometre', 1000],
      ['in', 'Inch', 0.0254], ['ft', 'Foot', 0.3048],
      ['yd', 'Yard', 0.9144], ['mi', 'Mile', 1609.344],
      ['nmi', 'Nautical mile', 1852]
    ]
  },
  weight: {
    label: 'Weight',
    base: 'kg',
    units: [
      ['mg', 'Milligram', 0.000001], ['g', 'Gram', 0.001],
      ['kg', 'Kilogram', 1], ['t', 'Tonne', 1000],
      ['oz', 'Ounce', 0.028349523125], ['lb', 'Pound', 0.45359237],
      ['st', 'Stone', 6.35029318]
    ]
  },
  temperature: {
    label: 'Temperature',
    base: '°C',
    units: [
      ['c', 'Celsius (°C)'], ['f', 'Fahrenheit (°F)'], ['k', 'Kelvin (K)']
    ]
  },
  volume: {
    label: 'Volume',
    base: 'L',
    units: [
      ['ml', 'Millilitre', 0.001], ['L', 'Litre', 1],
      ['m3', 'Cubic metre', 1000], ['tsp', 'Teaspoon (US)', 0.00492892159375],
      ['tbsp', 'Tablespoon (US)', 0.01478676478125],
      ['cup', 'Cup (US)', 0.2365882365], ['pt', 'Pint (US)', 0.473176473],
      ['qt', 'Quart (US)', 0.946352946], ['gal', 'Gallon (US)', 3.785411784]
    ]
  },
  area: {
    label: 'Area',
    base: 'm²',
    units: [
      ['cm2', 'Square centimetre', 0.0001], ['m2', 'Square metre', 1],
      ['ha', 'Hectare', 10000], ['km2', 'Square kilometre', 1000000],
      ['in2', 'Square inch', 0.00064516], ['ft2', 'Square foot', 0.09290304],
      ['ac', 'Acre', 4046.8564224], ['mi2', 'Square mile', 2589988.110336]
    ]
  },
  speed: {
    label: 'Speed',
    base: 'm/s',
    units: [
      ['ms', 'Metres / second', 1], ['kmh', 'Kilometres / hour', 1 / 3.6],
      ['mph', 'Miles / hour', 0.44704], ['kn', 'Knots', 0.514444444444],
      ['fts', 'Feet / second', 0.3048]
    ]
  },
  time: {
    label: 'Time',
    base: 's',
    units: [
      ['ms', 'Millisecond', 0.001], ['s', 'Second', 1],
      ['min', 'Minute', 60], ['h', 'Hour', 3600],
      ['d', 'Day', 86400], ['wk', 'Week', 604800]
    ]
  },
  data: {
    label: 'Data',
    base: 'B',
    units: [
      ['B', 'Byte', 1], ['KB', 'Kilobyte', 1000],
      ['MB', 'Megabyte', 1000000], ['GB', 'Gigabyte', 1000000000],
      ['TB', 'Terabyte', 1000000000000]
    ]
  }
};

const PRESETS = [
  { cat: 'length', amount: 1, from: 'km', to: 'mi', label: '1 km → miles' },
  { cat: 'length', amount: 6, from: 'ft', to: 'm', label: '6 ft → metres' },
  { cat: 'weight', amount: 70, from: 'kg', to: 'lb', label: '70 kg → pounds' },
  { cat: 'temperature', amount: 25, from: 'c', to: 'f', label: '25 °C → °F' },
  { cat: 'temperature', amount: 100, from: 'c', to: 'f', label: '100 °C → °F' },
  { cat: 'volume', amount: 1, from: 'gal', to: 'L', label: '1 gallon → litres' },
  { cat: 'speed', amount: 100, from: 'kmh', to: 'mph', label: '100 km/h → mph' },
  { cat: 'data', amount: 1, from: 'GB', to: 'MB', label: '1 GB → MB' }
];

const HISTORY_KEY = 'unit-converter-history-v1';
const $ = (id) => document.getElementById(id);

let category = 'length';
let conversionsDone = 0;
let history = loadHistory();

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch (e) { return []; }
}

function saveHistory() {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch (e) { /* private mode */ }
}

function toBase(value, unit, cat) {
  if (cat === 'temperature') {
    if (unit === 'c') return value;
    if (unit === 'f') return (value - 32) * 5 / 9;
    return value - 273.15; /* Kelvin */
  }
  const def = CATEGORIES[cat].units.find((u) => u[0] === unit);
  return value * def[2];
}

function fromBase(value, unit, cat) {
  if (cat === 'temperature') {
    if (unit === 'c') return value;
    if (unit === 'f') return value * 9 / 5 + 32;
    return value + 273.15; /* Kelvin */
  }
  const def = CATEGORIES[cat].units.find((u) => u[0] === unit);
  return value / def[2];
}

function convert(value, from, to, cat) {
  return fromBase(toBase(value, from, cat), to, cat);
}

function formatNumber(n) {
  if (!isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e12 || (abs < 0.000001 && abs > 0)) return n.toExponential(4);
  const rounded = Math.round(n * 1000000) / 1000000;
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

function unitLabel(cat, code) {
  const def = CATEGORIES[cat].units.find((u) => u[0] === code);
  return def ? def[1] : code;
}

function buildTabs() {
  const tabs = $('categoryTabs');
  tabs.innerHTML = '';
  Object.keys(CATEGORIES).forEach((key) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab' + (key === category ? ' active' : '');
    btn.textContent = CATEGORIES[key].label;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', key === category ? 'true' : 'false');
    btn.addEventListener('click', () => selectCategory(key));
    tabs.appendChild(btn);
  });
}

function fillSelects() {
  const units = CATEGORIES[category].units;
  const from = $('fromSelect');
  const to = $('toSelect');
  from.innerHTML = '';
  to.innerHTML = '';
  units.forEach(([code, label]) => {
    from.add(new Option(label, code));
    to.add(new Option(label, code));
  });
  from.value = units[0][0];
  to.value = units.length > 1 ? units[1][0] : units[0][0];
}

function selectCategory(key) {
  category = key;
  buildTabs();
  fillSelects();
  doConvert(true);
}

function doConvert(isNewCategory) {
  const amount = parseFloat($('amountInput').value);
  const from = $('fromSelect').value;
  const to = $('toSelect').value;
  const out = $('resultOutput');
  const note = $('formulaNote');
  const reverse = $('reverseNote');
  const copyBtn = $('copyBtn');

  if (isNaN(amount)) {
    out.textContent = '—';
    note.textContent = 'Type a number to convert.';
    reverse.textContent = '';
    copyBtn.disabled = true;
    return;
  }
  if (from === to) {
    out.textContent = formatNumber(amount) + ' ' + from;
    note.textContent = 'Same unit — pick two different units to convert.';
    reverse.textContent = '';
    copyBtn.disabled = false;
    copyBtn.dataset.copyText = out.textContent;
    return;
  }

  const result = convert(amount, from, to, category);
  const text = formatNumber(amount) + ' ' + from + ' = ' + formatNumber(result) + ' ' + to;
  out.textContent = formatNumber(result) + ' ' + to;
  note.textContent = text;
  const back = convert(1, to, from, category);
  reverse.textContent = '1 ' + to + ' = ' + formatNumber(back) + ' ' + from +
    '  ·  ' + unitLabel(category, from) + ' → ' + unitLabel(category, to);
  copyBtn.disabled = false;
  copyBtn.dataset.copyText = text;

  if (!isNewCategory) {
    conversionsDone += 1;
    $('statDone').textContent = conversionsDone;
    $('statLast').textContent = from + ' → ' + to;
    pushHistory(text);
  }
}

function pushHistory(text) {
  history = [text].concat(history.filter((h) => h !== text)).slice(0, 5);
  saveHistory();
  renderHistory();
}

function renderHistory() {
  const list = $('historyList');
  list.innerHTML = '';
  if (history.length === 0) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = 'Nothing converted yet — your last 5 conversions will show up here.';
    list.appendChild(li);
    return;
  }
  history.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    li.addEventListener('click', () => {
      const m = item.match(/^([\d,.]+)\s+(\S+)\s+=\s+([\d,.]+)\s+(\S+)$/);
      if (m) {
        $('amountInput').value = m[1].replace(/,/g, '');
        $('fromSelect').value = m[2];
        $('toSelect').value = m[4];
        doConvert(false);
      }
    });
    list.appendChild(li);
  });
}

function buildPresets() {
  const wrap = $('presetList');
  PRESETS.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset';
    btn.textContent = p.label;
    btn.addEventListener('click', () => {
      selectCategory(p.cat);
      $('amountInput').value = p.amount;
      $('fromSelect').value = p.from;
      $('toSelect').value = p.to;
      doConvert(false);
      document.querySelector('.convert-grid').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    wrap.appendChild(btn);
  });
}

function init() {
  const totalUnits = Object.values(CATEGORIES)
    .reduce((sum, c) => sum + c.units.length, 0);
  $('statUnits').textContent = totalUnits;

  buildTabs();
  fillSelects();
  buildPresets();
  renderHistory();

  $('amountInput').addEventListener('input', () => doConvert(false));
  $('fromSelect').addEventListener('change', () => doConvert(false));
  $('toSelect').addEventListener('change', () => doConvert(false));
  $('swapBtn').addEventListener('click', () => {
    const f = $('fromSelect');
    const t = $('toSelect');
    const tmp = f.value;
    f.value = t.value;
    t.value = tmp;
    doConvert(false);
  });
  document.querySelectorAll('.chips button').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('amountInput').value = btn.dataset.amount;
      doConvert(false);
    });
  });
  $('copyBtn').addEventListener('click', async () => {
    const text = $('copyBtn').dataset.copyText || '';
    try {
      await navigator.clipboard.writeText(text);
      $('copyBtn').textContent = '✓ Copied';
    } catch (e) {
      $('copyBtn').textContent = 'Copy failed';
    }
    setTimeout(() => { $('copyBtn').textContent = '📋 Copy'; }, 1500);
  });
  $('clearHistoryBtn').addEventListener('click', () => {
    history = [];
    saveHistory();
    renderHistory();
  });

  doConvert(true);
}

document.addEventListener('DOMContentLoaded', init);
