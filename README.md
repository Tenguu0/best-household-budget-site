# Rivera Budget — Household Budget Site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![make.fun rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Tenguu0/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![make.fun reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Tenguu0/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![license: MIT](https://img.shields.io/badge/license-MIT-yellow)](LICENSE)

A complete, working household budget site for the Rivera family of four — Maya & Daniel, two kids — built for the [make.fun bounty "Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457). It runs entirely from static files, offline, on desktop and phone. No network requests, no build step, no framework.

## The household

November 2026, one consistent ledger behind every page:

- **Income:** $6,850.00 (salary $5,400 + freelance $1,150 + other $300)
- **Spent:** $5,303.85 across 25 transactions in 11 categories
- **Left to save:** $1,546.15 — a 22.6% savings rate

## Pages (hash routes, every link works)

- **#/** Dashboard — income/spending/left-to-save cards, a donut chart of spending by category, an income-vs-spending bar chart for Sep–Nov, recent transactions, savings-goal snapshot, and three plain-language insights (dining out is $21.50 over budget; groceries $35.80 under).
- **#/transactions** — the full 25-transaction ledger with search and category filter. Add a transaction (it updates every total on the site and persists in localStorage) or delete a mistaken one.
- **#/planner** — budget vs actuals per category with progress bars and over-budget flags. Edit any budget number and the bar, remaining amount and status update live.
- **#/goals** — four savings goals (emergency fund $7,450/$12,000, Bali vacation, car down payment, college fund) with progress bars; add money to a goal or create a new one.
- **#/calculators** — three working calculators: emergency-fund target ($3,200 × 6 months = $19,200), loan payments ($15,000 at 7.5% over 4 years = $362.68/month), and a 50/30/20 budget splitter compared against the family's real November split.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Open the dashboard, then try: adding a transaction, changing a budget, adding $100 to the emergency fund, and typing new numbers into any calculator. Everything recalculates from the same ledger.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts` library.

## License

MIT — see [LICENSE](LICENSE).
