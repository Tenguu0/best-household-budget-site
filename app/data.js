// Rivera household ledger — November 2026. Every figure on the site is derived
// from this one ledger, so the dashboard, planner and transaction list agree.
// Amounts are US dollars. Income 6,850.00; spending 5,303.85; left over 1,546.15.

export const HOUSEHOLD = {
  name: 'Rivera family',
  members: 'Maya & Daniel, two kids (9 and 6)',
  month: 'November 2026',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#0e7a5f', budget: 1850.0 },
  { id: 'groceries', name: 'Groceries', color: '#12808a', budget: 720.0 },
  { id: 'utilities', name: 'Utilities', color: '#2563eb', budget: 310.0 },
  { id: 'transport', name: 'Transport', color: '#7c5cbf', budget: 420.0 },
  { id: 'dining', name: 'Dining Out', color: '#d97706', budget: 240.0 },
  { id: 'kids', name: 'Kids & School', color: '#db2777', budget: 380.0 },
  { id: 'health', name: 'Health', color: '#059669', budget: 260.0 },
  { id: 'entertainment', name: 'Entertainment', color: '#ea580c', budget: 180.0 },
  { id: 'clothing', name: 'Clothing', color: '#4d7c0f', budget: 150.0 },
  { id: 'savings', name: 'Savings Transfer', color: '#0a5c48', budget: 900.0 },
  { id: 'misc', name: 'Everyday Misc', color: '#64748b', budget: 140.0 },
];

export const INCOME = [
  { id: 'inc1', date: '2026-11-01', desc: 'Salary — Maya Rivera (teacher)', amount: 5400.0 },
  { id: 'inc2', date: '2026-11-15', desc: 'Freelance design — Daniel Rivera', amount: 1150.0 },
  { id: 'inc3', date: '2026-11-28', desc: 'Bank interest & refund', amount: 300.0 },
];

// 25 expense transactions. Per-category sums equal the category "spent" totals:
// Housing 1,850.00 · Groceries 684.20 · Utilities 296.40 · Transport 388.75
// Dining 261.50 · Kids 342.10 · Health 214.00 · Entertainment 152.30
// Clothing 96.00 · Savings 900.00 · Misc 118.60 — total spent 5,303.85.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Rent — Maple Court Apartments', cat: 'housing', amount: 1650.0 },
  { id: 't02', date: '2026-11-01', desc: 'Transfer to emergency fund', cat: 'savings', amount: 900.0 },
  { id: 't03', date: '2026-11-02', desc: 'Metro transit pass (monthly)', cat: 'transport', amount: 210.0 },
  { id: 't04', date: '2026-11-03', desc: 'HOA fee — Maple Court', cat: 'housing', amount: 200.0 },
  { id: 't05', date: '2026-11-04', desc: 'School lunch program (both kids)', cat: 'kids', amount: 185.0 },
  { id: 't06', date: '2026-11-05', desc: 'Internet — NorthLink', cat: 'utilities', amount: 55.4 },
  { id: 't07', date: '2026-11-07', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 212.4 },
  { id: 't08', date: '2026-11-08', desc: 'Fuel — PetroPlus', cat: 'transport', amount: 96.25 },
  { id: 't09', date: '2026-11-09', desc: 'Soccer club fee — Leo', cat: 'kids', amount: 60.0 },
  { id: 't10', date: '2026-11-10', desc: 'City Power & Light', cat: 'utilities', amount: 142.6 },
  { id: 't11', date: '2026-11-12', desc: 'Water & sewer', cat: 'utilities', amount: 98.4 },
  { id: 't12', date: '2026-11-13', desc: "Bella's Trattoria — family dinner", cat: 'dining', amount: 68.5 },
  { id: 't13', date: '2026-11-14', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 186.75 },
  { id: 't14', date: '2026-11-15', desc: 'Pharmacy — MediCare Plus', cat: 'health', amount: 94.0 },
  { id: 't15', date: '2026-11-16', desc: "Kids' books & school supplies", cat: 'kids', amount: 97.1 },
  { id: 't16', date: '2026-11-17', desc: 'Household supplies — DollarMart', cat: 'misc', amount: 118.6 },
  { id: 't17', date: '2026-11-18', desc: 'Dental check-up — Dr. Alvarez', cat: 'health', amount: 120.0 },
  { id: 't18', date: '2026-11-19', desc: 'Fuel — PetroPlus', cat: 'transport', amount: 82.5 },
  { id: 't19', date: '2026-11-20', desc: 'Sushi Yama — date night', cat: 'dining', amount: 84.0 },
  { id: 't20', date: '2026-11-21', desc: 'FreshFarm market', cat: 'groceries', amount: 158.3 },
  { id: 't21', date: '2026-11-22', desc: 'Movie tickets — Cineplex', cat: 'entertainment', amount: 62.4 },
  { id: 't22', date: '2026-11-24', desc: "Winter jackets — Kids' Outlet", cat: 'clothing', amount: 96.0 },
  { id: 't23', date: '2026-11-26', desc: 'Burger Barn — family night', cat: 'dining', amount: 109.0 },
  { id: 't24', date: '2026-11-27', desc: 'GreenMart weekly shop', cat: 'groceries', amount: 126.75 },
  { id: 't25', date: '2026-11-28', desc: 'Streaming bundle — StreamFlix + MusicBox', cat: 'entertainment', amount: 89.9 },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', note: 'Six months of essentials, built one payday at a time.', target: 12000, saved: 7450 },
  { id: 'g2', name: 'Family vacation — Bali', note: 'Flights and a week by the beach, planned for July 2027.', target: 3500, saved: 2180 },
  { id: 'g3', name: 'New car down payment', note: 'Replacing the 2014 hatchback before it strands us again.', target: 8000, saved: 3120 },
  { id: 'g4', name: "Kids' college fund", note: 'Small monthly deposits now, so tuition is not a shock later.', target: 20000, saved: 5400 },
];

// Month-by-month comparison (income, spending, saved). November matches the ledger above.
export const MONTHS = [
  { month: 'Sep 2026', income: 6680.0, spent: 5214.6, saved: 1465.4 },
  { month: 'Oct 2026', income: 6790.0, spent: 5368.25, saved: 1421.75 },
  { month: 'Nov 2026', income: 6850.0, spent: 5303.85, saved: 1546.15 },
];

// 50/30/20 reality check for November: needs 3,775.45 (55.1%), wants 628.40
// (9.2%), savings 2,446.15 (35.7%) — savings already includes the 900 transfer
// plus the 1,546.15 left over. Needs = housing, utilities, groceries,
// transport, health, kids. Wants = dining, entertainment, clothing, misc.
export const SPLIT_ACTUAL = { needs: 3775.45, wants: 628.4, savings: 2446.15 };

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: id, color: '#64748b', budget: 0 };
}

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function pct(n) {
  return Math.round(n * 10) / 10 + '%';
}
