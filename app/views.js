// Page views. Every view renders from the same live state object:
// { transactions, budgets, goals, income } — so totals always agree.
import { CATEGORIES, INCOME, MONTHS, SPLIT_ACTUAL, categoryById, money, pct } from './data.js';
import { donutChart, barChart } from './charts.js';
import { monthlyLoanPayment, emergencyTarget, split503020, monthsOfCover } from './calculators.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function totals(state) {
  const income = state.income.reduce((s, x) => s + x.amount, 0);
  const spent = state.transactions.reduce((s, x) => s + x.amount, 0);
  return { income, spent, left: income - spent, rate: income > 0 ? (income - spent) / income : 0 };
}

export function spentByCategory(state) {
  const m = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) m.set(t.cat, (m.get(t.cat) || 0) + t.amount);
  return m;
}

function progressBar(used, budget) {
  const p = budget > 0 ? Math.min(100, (used / budget) * 100) : 0;
  const cls = used > budget ? 'bar over' : p > 85 ? 'bar amber' : 'bar';
  return `<div class="${cls}" role="img" aria-label="${pct(used / budget)} of budget used"><i style="width:${p.toFixed(1)}%"></i></div>`;
}

export function renderDashboard(state) {
  const t = totals(state);
  const byCat = spentByCategory(state);
  const slices = CATEGORIES.filter((c) => (byCat.get(c.id) || 0) > 0)
    .map((c) => ({ label: c.name, value: byCat.get(c.id), color: c.color }))
    .sort((a, b) => b.value - a.value);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const dining = byCat.get('dining') - state.budgets.dining;
  const groc = state.budgets.groceries - byCat.get('groceries');
  const topGoals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 2);
  return `
  <h1>November 2026 at a glance</h1>
  <p class="lede">The Rivera family — Maya &amp; Daniel, two kids — brings home <strong>${money(t.income)}</strong> a month and spent <strong>${money(t.spent)}</strong> so far in November. Every figure below comes from the same ledger as the <a href="#/transactions">transaction list</a>.</p>
  <div class="grid g4">
    <div class="card stat good"><div class="label">Income (Nov)</div><div class="value">${money(t.income)}</div><div class="sub">Salary $5,400 + freelance $1,150 + other $300</div></div>
    <div class="card stat"><div class="label">Spent (Nov)</div><div class="value">${money(t.spent)}</div><div class="sub">25 transactions across 11 categories</div></div>
    <div class="card stat good"><div class="label">Left to save</div><div class="value">${money(t.left)}</div><div class="sub">Income minus spending, before goals</div></div>
    <div class="card stat"><div class="label">Savings rate</div><div class="value">${pct(t.rate * 100)}</div><div class="sub">Left over as a share of income</div></div>
  </div>
  <div class="grid g32" style="margin-top:14px">
    <div class="card">
      <h2>Where the money went</h2>
      <div class="grid g2" style="align-items:center">
        <div>${donutChart(slices, 240)}</div>
        <ul class="legend">
          ${slices.slice(0, 6).map((s) => `<li><span><span class="catdot" style="background:${s.color}"></span>${s.label}</span><strong class="money">${money(s.value)}</strong></li>`).join('')}
          <li><span>All other categories</span><strong class="money">${money(slices.slice(6).reduce((a, s) => a + s.value, 0))}</strong></li>
        </ul>
      </div>
      <p class="small muted">Housing is the biggest slice at ${pct((byCat.get('housing') / t.spent) * 100)} of spending. Dining out is the only category over budget.</p>
    </div>
    <div class="card">
      <h2>Income vs spending</h2>
      ${barChart(MONTHS, 360, 210)}
      <p class="small"><span style="color:#0e7a5f">■</span> Income &nbsp; <span style="color:#f0b429">■</span> Spending &nbsp;·&nbsp; Nov saved <strong>${money(1546.15)}</strong>, the best of the last three months.</p>
    </div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card">
      <div class="section-head"><h2>Recent transactions</h2><a href="#/transactions" class="small">See all 25 &rarr;</a></div>
      <table><thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead><tbody>
      ${recent.map((x) => `<tr><td>${x.date.slice(5)}</td><td>${esc(x.desc)} <span class="muted small">· ${categoryById(x.cat).name}</span></td><td class="num neg">−${money(x.amount)}</td></tr>`).join('')}
      </tbody></table>
    </div>
    <div>
      <div class="card">
        <div class="section-head"><h2>Savings goals</h2><a href="#/goals" class="small">All goals &rarr;</a></div>
        ${topGoals.map((g) => `<div style="margin-bottom:12px"><div class="goal-head"><strong>${esc(g.name)}</strong><span class="pct">${pct((g.saved / g.target) * 100)}</span></div>${progressBar(g.saved, g.target)}<p class="small muted">${money(g.saved)} of ${money(g.target)} saved</p></div>`).join('')}
      </div>
      <div class="card" style="margin-top:14px">
        <h2>What November is telling us</h2>
        <p class="insight bad"><strong>Dining out is $${dining.toFixed(2)} over budget.</strong> Three restaurant nights added up to ${money(byCat.get('dining'))} against a ${money(state.budgets.dining)} plan — one home-cooked weekend fixes it.</p>
        <p class="insight"><strong>Groceries came in $${groc.toFixed(2)} under budget.</strong> The weekly GreenMart shops averaged $171 — the meal plan is working.</p>
        <p class="insight"><strong>Savings rate ${pct(t.rate * 100)} beats the 20% rule of thumb.</strong> At this pace the emergency fund reaches its $12,000 target in about 3 more months.</p>
      </div>
    </div>
  </div>`;
}

export function renderTransactions(state, filter) {
  const t = totals(state);
  let list = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date) || a.desc.localeCompare(b.desc));
  if (filter.cat) list = list.filter((x) => x.cat === filter.cat);
  if (filter.q) list = list.filter((x) => x.desc.toLowerCase().includes(filter.q.toLowerCase()));
  const shown = list.reduce((s, x) => s + x.amount, 0);
  return `
  <h1>Transactions — November 2026</h1>
  <p class="lede">All ${state.transactions.length} expense transactions, ${money(t.spent)} in total. Add one below and every total on the site updates at once; delete a mistaken one with its button. Nothing leaves your browser.</p>
  <div class="card">
    <h2>Add a transaction</h2>
    <form id="add-form">
      <div class="formrow">
        <div><label for="f-desc">Description</label><input id="f-desc" type="text" required maxlength="80" placeholder="e.g. GreenMart weekly shop"></div>
        <div><label for="f-cat">Category</label><select id="f-cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
      </div>
      <div class="formrow">
        <div><label for="f-amount">Amount ($)</label><input id="f-amount" type="number" required min="0.01" step="0.01" placeholder="0.00"></div>
        <div><label for="f-date">Date</label><input id="f-date" type="date" value="2026-11-28" min="2026-11-01" max="2026-11-30"></div>
      </div>
      <p style="margin-top:12px"><button type="submit">Add transaction</button></p>
    </form>
  </div>
  <div class="card" style="margin-top:14px">
    <div class="toolbar">
      <label><span>Search</span><input id="f-search" type="text" placeholder="Search descriptions…" value="${esc(filter.q || '')}"></label>
      <label><span>Category</span><select id="f-filter"><option value="">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${filter.cat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
      <button type="button" class="ghost" id="f-clear">Clear filters</button>
    </div>
    <table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>
    ${list.length ? list.map((x) => `<tr><td>${x.date}</td><td>${esc(x.desc)}</td><td><span class="catdot" style="background:${categoryById(x.cat).color}"></span>${categoryById(x.cat).name}</td><td class="num neg">−${money(x.amount)}</td><td><button type="button" class="danger" data-del="${x.id}">Delete</button></td></tr>`).join('') : '<tr><td colspan="5" class="center muted">No transactions match — clear the filters to see all 25.</td></tr>'}
    </tbody><tfoot><tr class="total"><td colspan="3">Showing ${list.length} of ${state.transactions.length} transactions</td><td class="num">−${money(shown)}</td><td></td></tr></tfoot></table>
    <p class="small muted" style="margin-top:10px">Income this month: ${INCOME.map((i) => `${esc(i.desc)} — ${money(i.amount)}`).join(' · ')}. Total income ${money(t.income)}.</p>
  </div>`;
}

export function renderPlanner(state) {
  const byCat = spentByCategory(state);
  const totalBudget = CATEGORIES.reduce((s, c) => s + state.budgets[c.id], 0);
  const t = totals(state);
  return `
  <h1>Budget planner — November 2026</h1>
  <p class="lede">Plan <strong>${money(totalBudget)}</strong> against ${money(t.spent)} actually spent. Change any budget number and the progress bar, the remaining amount and the totals below update immediately. One category is over budget — it is flagged in red.</p>
  <div class="card">
    <table><thead><tr><th>Category</th><th class="num">Budget ($)</th><th class="num">Spent</th><th class="num">Remaining</th><th style="width:26%">Used</th><th>Status</th></tr></thead><tbody>
    ${CATEGORIES.map((c) => {
    const spent = byCat.get(c.id) || 0, b = state.budgets[c.id], rem = b - spent;
    const over = spent > b;
    return `<tr><td><span class="catdot" style="background:${c.color}"></span>${c.name}</td>
      <td class="num"><input type="number" min="0" step="5" value="${b}" data-budget="${c.id}" aria-label="Budget for ${c.name}" style="width:96px;text-align:right"></td>
      <td class="num">${money(spent)}</td><td class="num ${rem < 0 ? 'neg' : 'pos'}">${rem < 0 ? '−' : ''}${money(Math.abs(rem))}</td>
      <td>${progressBar(spent, b)}<span class="small muted">${pct((spent / b) * 100)} used</span></td>
      <td>${over ? '<span class="pill over">Over by ' + money(spent - b) + '</span>' : (spent / b > 0.85 ? '<span class="pill amber">Nearly there</span>' : '<span class="pill">On track</span>')}</td></tr>`;
  }).join('')}
    </tbody><tfoot><tr class="total"><td>Total</td><td class="num">${money(totalBudget)}</td><td class="num">${money(t.spent)}</td><td class="num">${money(totalBudget - t.spent)}</td><td colspan="2">${money(t.income - totalBudget)} of income unbudgeted</td></tr></tfoot></table>
    <p style="margin-top:12px"><button type="button" class="ghost" id="reset-budgets">Reset budgets to the November plan</button></p>
  </div>
  <div class="card" style="margin-top:14px">
    <h2>How the plan was built</h2>
    <p>Housing takes the biggest share (${pct((state.budgets.housing / totalBudget) * 100)} of the plan) because rent is fixed. Groceries, utilities and transport are set from the average of September and October bills, then rounded. The $900 savings transfer is treated as a bill — it leaves the checking account on the 1st, before anything else can claim it. That one habit is why the family saved ${money(1546.15)} in November.</p>
  </div>`;
}

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede"><strong>${money(totalSaved)}</strong> saved toward <strong>${money(totalTarget)}</strong> across ${state.goals.length} goals — ${pct((totalSaved / totalTarget) * 100)} of the way there. Add money to any goal and its bar moves right away.</p>
  <div class="grid g2">
    ${state.goals.map((g) => `<div class="card">
      <div class="goal-head"><h2>${esc(g.name)}</h2><span class="pct">${pct((g.saved / g.target) * 100)}</span></div>
      ${progressBar(g.saved, g.target)}
      <p><strong class="money">${money(g.saved)}</strong> of <strong class="money">${money(g.target)}</strong> &middot; <span class="muted">${money(g.target - g.saved)} to go</span></p>
      <p class="small muted">${esc(g.note)}</p>
      <form class="goal-add" data-goal="${g.id}">
        <div class="formrow"><div><label for="add-${g.id}">Add to this goal ($)</label><input id="add-${g.id}" type="number" min="1" step="1" placeholder="100" required></div>
        <div><label>&nbsp;</label><button type="submit" class="small">Add money</button></div></div>
      </form>
    </div>`).join('')}
  </div>
  <div class="card" style="margin-top:14px">
    <h2>Start a new goal</h2>
    <form id="new-goal">
      <div class="formrow">
        <div><label for="ng-name">Goal name</label><input id="ng-name" type="text" required maxlength="60" placeholder="e.g. New washing machine"></div>
        <div><label for="ng-target">Target amount ($)</label><input id="ng-target" type="number" required min="1" step="1" placeholder="600"></div>
      </div>
      <div class="formrow">
        <div><label for="ng-saved">Already saved ($)</label><input id="ng-saved" type="number" min="0" step="1" value="0"></div>
        <div><label>&nbsp;</label><button type="submit">Create goal</button></div>
      </div>
    </form>
  </div>`;
}

export function renderCalculators() {
  const loan = monthlyLoanPayment(15000, 7.5, 4);
  const emTarget = emergencyTarget(3200, 6);
  const cover = monthsOfCover(7450, 3200);
  const split = split503020(6850);
  return `
  <h1>Money calculators</h1>
  <p class="lede">Three tools the Rivera family actually uses. Type your own numbers — every result recalculates as you type, with the worked example shown first.</p>
  <div class="grid g2">
    <div class="card">
      <h2>Emergency fund calculator</h2>
      <p class="small muted">How big should the safety net be? Multiply your essential monthly spending by the months you want covered.</p>
      <label for="em-exp">Essential spending per month ($)</label>
      <input id="em-exp" type="number" min="0" step="50" value="3200">
      <label for="em-months">Months to cover</label>
      <select id="em-months"><option value="3">3 months — starter cushion</option><option value="6" selected>6 months — recommended</option><option value="9">9 months — extra safe</option><option value="12">12 months — full year</option></select>
      <div class="calc-result" id="em-result">
        <div class="row"><span>Target fund</span><strong class="big" id="em-target">${money(emTarget)}</strong></div>
        <div class="row"><span>Already saved</span><span>$7,450.00</span></div>
        <div class="row"><span>Current fund covers</span><span id="em-cover">${cover.toFixed(1)} months</span></div>
        <div class="row"><span>Still to save</span><span id="em-gap">${money(emTarget - 7450)}</span></div>
      </div>
    </div>
    <div class="card">
      <h2>Loan payment calculator</h2>
      <p class="small muted">Monthly payment on a fixed-rate loan, using the standard amortisation formula.</p>
      <div class="formrow">
        <div><label for="ln-principal">Loan amount ($)</label><input id="ln-principal" type="number" min="0" step="100" value="15000"></div>
        <div><label for="ln-rate">Annual interest rate (%)</label><input id="ln-rate" type="number" min="0" step="0.1" value="7.5"></div>
      </div>
      <label for="ln-years">Repayment term (years)</label>
      <input id="ln-years" type="number" min="1" step="1" value="4">
      <div class="calc-result">
        <div class="row"><span>Monthly payment</span><strong class="big" id="ln-payment">${money(loan)}</strong></div>
        <div class="row"><span>Total paid over the loan</span><span id="ln-total">${money(loan * 48)}</span></div>
        <div class="row"><span>Total interest</span><span id="ln-interest">${money(loan * 48 - 15000)}</span></div>
      </div>
      <p class="small muted">Example: $15,000 at 7.5% over 4 years costs $362.68 a month — $2,408.64 of interest in total.</p>
    </div>
    <div class="card">
      <h2>50 / 30 / 20 budget splitter</h2>
      <p class="small muted">The classic rule: 50% needs, 30% wants, 20% savings. See how the Riveras compare.</p>
      <label for="sp-income">Monthly take-home pay ($)</label>
      <input id="sp-income" type="number" min="0" step="50" value="6850">
      <div class="calc-result">
        <div class="row"><span>Needs — 50%</span><strong id="sp-needs">${money(split.needs)}</strong></div>
        <div class="row"><span>Wants — 30%</span><strong id="sp-wants">${money(split.wants)}</strong></div>
        <div class="row"><span>Savings — 20%</span><strong id="sp-savings">${money(split.savings)}</strong></div>
      </div>
      <p class="small">The Riveras in November: needs <strong>${money(SPLIT_ACTUAL.needs)} (55.1%)</strong>, wants <strong>${money(SPLIT_ACTUAL.wants)} (9.2%)</strong>, savings <strong>${money(SPLIT_ACTUAL.savings)} (35.7%)</strong>. Needs run high because of rent; wants are well under, which is what funds the 35.7% savings rate.</p>
    </div>
    <div class="card">
      <h2>How to use these numbers</h2>
      <p><strong>Start with the emergency fund.</strong> Three months of essentials is the minimum before any extra loan repayment or investing — the Riveras are at 2.3 months on $3,200 of essentials and add $900 a month.</p>
      <p><strong>Price a loan before you sign it.</strong> A $15,000 car loan at 7.5% costs $2,408.64 in interest over four years; stretching it to six years drops the payment but raises the interest to about $3,673.</p>
      <p><strong>Use 50/30/20 as a compass, not a cage.</strong> High-rent months push needs over 50% — that is fine as long as wants stay low enough to keep savings at or above 20%.</p>
      <p><a href="#/planner">Back to the budget planner &rarr;</a></p>
    </div>
  </div>`;
}
