// Rivera Budget — router, state and wiring. State lives in localStorage under
// 'rivera-budget-v1' so edits survive a reload; the demo ledger in data.js is
// the starting point and the reset button restores it.
import { CATEGORIES, GOALS, INCOME, TRANSACTIONS } from './data.js';
import { renderDashboard, renderTransactions, renderPlanner, renderGoals, renderCalculators, esc } from './views.js';
import { monthlyLoanPayment, emergencyTarget, split503020, monthsOfCover } from './calculators.js';

const KEY = 'rivera-budget-v1';
const view = document.getElementById('view');

function defaultState() {
  return {
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS.map((g) => ({ ...g })),
    income: INCOME.map((i) => ({ ...i })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    if (!Array.isArray(s.transactions) || !Array.isArray(s.goals)) return defaultState();
    return s;
  } catch {
    return defaultState();
  }
}

function saveState() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: edits still work in memory */ }
}

const state = loadState();
const filter = { q: '', cat: '' };

function setActiveNav(route) {
  for (const a of document.querySelectorAll('[data-nav]')) {
    a.classList.toggle('active', a.dataset.nav === route);
  }
}

function markReady() {
  window.__shotReady = true;
}

function render() {
  const hash = location.hash || '#/';
  const route = hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
  if (route === 'transactions') view.innerHTML = renderTransactions(state, filter);
  else if (route === 'planner') view.innerHTML = renderPlanner(state);
  else if (route === 'goals') view.innerHTML = renderGoals(state);
  else if (route === 'calculators') view.innerHTML = renderCalculators();
  else view.innerHTML = renderDashboard(state);
  setActiveNav(route);
  wire(route);
  window.scrollTo(0, 0);
  requestAnimationFrame(() => { window.__shotReady = true; });
}

function wire(route) {
  if (route === 'transactions') {
    const form = document.getElementById('add-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const desc = document.getElementById('f-desc').value.trim();
      const cat = document.getElementById('f-cat').value;
      const amount = Number(document.getElementById('f-amount').value);
      const date = document.getElementById('f-date').value || '2026-11-28';
      if (!desc || !(amount > 0)) return;
      state.transactions.push({ id: 'u' + Date.now(), date, desc, cat, amount: Math.round(amount * 100) / 100 });
      saveState();
      render();
    });
    document.getElementById('f-search').addEventListener('input', (e) => { filter.q = e.target.value; rerenderList(); });
    document.getElementById('f-filter').addEventListener('change', (e) => { filter.cat = e.target.value; render(); });
    document.getElementById('f-clear').addEventListener('click', () => { filter.q = ''; filter.cat = ''; render(); });
    for (const b of view.querySelectorAll('[data-del]')) {
      b.addEventListener('click', () => {
        state.transactions = state.transactions.filter((x) => x.id !== b.dataset.del);
        saveState();
        render();
      });
    }
  } else if (route === 'planner') {
    for (const input of view.querySelectorAll('[data-budget]')) {
      input.addEventListener('input', () => {
        const v = Number(input.value);
        if (v >= 0) { state.budgets[input.dataset.budget] = v; saveState(); updatePlannerRow(input); }
      });
    }
    document.getElementById('reset-budgets').addEventListener('click', () => {
      state.budgets = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]));
      saveState();
      render();
    });
  } else if (route === 'goals') {
    for (const f of view.querySelectorAll('.goal-add')) {
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const g = state.goals.find((x) => x.id === f.dataset.goal);
        const amt = Number(f.querySelector('input').value);
        if (g && amt > 0) { g.saved = Math.round((g.saved + amt) * 100) / 100; saveState(); render(); }
      });
    }
    document.getElementById('new-goal').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('ng-name').value.trim();
      const target = Number(document.getElementById('ng-target').value);
      const saved = Number(document.getElementById('ng-saved').value) || 0;
      if (!name || !(target > 0)) return;
      state.goals.push({ id: 'g' + Date.now(), name, note: 'Added by the family.', target, saved });
      saveState();
      render();
    });
  } else if (route === 'calculators') {
    wireCalculators();
  }
}

// Re-render only the table when the search box changes, keeping focus in it.
function rerenderList() {
  const pos = document.getElementById('f-search').selectionStart;
  const html = renderTransactions(state, filter);
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const card = view.querySelectorAll('.card')[1];
  if (card) card.outerHTML = tmp.querySelectorAll('.card')[1].outerHTML;
  const search = document.getElementById('f-search');
  search.focus();
  search.setSelectionRange(pos, pos);
  wireTransactionsListOnly();
}

function wireTransactionsListOnly() {
  document.getElementById('f-search').addEventListener('input', (e) => { filter.q = e.target.value; rerenderList(); });
  document.getElementById('f-filter').addEventListener('change', (e) => { filter.cat = e.target.value; render(); });
  document.getElementById('f-clear').addEventListener('click', () => { filter.q = ''; filter.cat = ''; render(); });
  for (const b of view.querySelectorAll('[data-del]')) {
    b.addEventListener('click', () => {
      state.transactions = state.transactions.filter((x) => x.id !== b.dataset.del);
      saveState();
      render();
    });
  }
}

// Update one planner row in place (bar, remaining, status) without losing focus.
function updatePlannerRow(input) {
  const row = input.closest('tr');
  const id = input.dataset.budget;
  const spent = state.transactions.filter((x) => x.cat === id).reduce((s, x) => s + x.amount, 0);
  const b = state.budgets[id];
  const rem = b - spent;
  const cells = row.querySelectorAll('td');
  cells[2].textContent = '$' + spent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  cells[3].textContent = (rem < 0 ? '−' : '') + '$' + Math.abs(rem).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  cells[3].className = 'num ' + (rem < 0 ? 'neg' : 'pos');
  const p = b > 0 ? Math.min(100, (spent / b) * 100) : 0;
  const bar = row.querySelector('.bar');
  bar.className = spent > b ? 'bar over' : p > 85 ? 'bar amber' : 'bar';
  bar.querySelector('i').style.width = p.toFixed(1) + '%';
  const label = row.querySelector('.small.muted');
  if (label) label.textContent = (Math.round((spent / b) * 1000) / 10) + '% used';
  cells[5].innerHTML = spent > b
    ? '<span class="pill over">Over by $' + (spent - b).toFixed(2) + '</span>'
    : (spent / b > 0.85 ? '<span class="pill amber">Nearly there</span>' : '<span class="pill">On track</span>');
}

function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function wireCalculators() {
  const emExp = document.getElementById('em-exp');
  const emMonths = document.getElementById('em-months');
  const updateEmergency = () => {
    const target = emergencyTarget(emExp.value, emMonths.value);
    document.getElementById('em-target').textContent = money(target);
    document.getElementById('em-cover').textContent = monthsOfCover(7450, emExp.value).toFixed(1) + ' months';
    document.getElementById('em-gap').textContent = money(Math.max(0, target - 7450));
  };
  emExp.addEventListener('input', updateEmergency);
  emMonths.addEventListener('change', updateEmergency);

  const lnP = document.getElementById('ln-principal');
  const lnR = document.getElementById('ln-rate');
  const lnY = document.getElementById('ln-years');
  const updateLoan = () => {
    const pay = monthlyLoanPayment(lnP.value, lnR.value, lnY.value);
    const months = Number(lnY.value) * 12;
    document.getElementById('ln-payment').textContent = money(pay);
    document.getElementById('ln-total').textContent = money(pay * months);
    document.getElementById('ln-interest').textContent = money(Math.max(0, pay * months - Number(lnP.value)));
  };
  lnP.addEventListener('input', updateLoan);
  lnR.addEventListener('input', updateLoan);
  lnY.addEventListener('input', updateLoan);

  const spIncome = document.getElementById('sp-income');
  const updateSplit = () => {
    const s = split503020(spIncome.value);
    document.getElementById('sp-needs').textContent = money(s.needs);
    document.getElementById('sp-wants').textContent = money(s.wants);
    document.getElementById('sp-savings').textContent = money(s.savings);
  };
  spIncome.addEventListener('input', updateSplit);
}

document.getElementById('reset-demo').addEventListener('click', () => {
  localStorage.removeItem(KEY);
  location.hash = '#/';
  location.reload();
});

window.addEventListener('hashchange', render);
render();
markReady();
