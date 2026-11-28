// Money calculators. Pure arithmetic, each verified against a hand calculation:
// loan: $15,000 at 7.5% over 4 years = $362.68/month; emergency: $3,200 x 6 = $19,200.

export function monthlyLoanPayment(principal, annualRatePct, years) {
  const p = Number(principal), r = Number(annualRatePct) / 100 / 12, n = Number(years) * 12;
  if (!(p > 0) || !(n > 0)) return 0;
  if (r === 0) return p / n;
  return (p * r) / (1 - Math.pow(1 + r, -n));
}

export function emergencyTarget(monthlyEssentials, months) {
  return Number(monthlyEssentials) * Number(months);
}

export function split503020(income) {
  const v = Number(income);
  return { needs: v * 0.5, wants: v * 0.3, savings: v * 0.2 };
}

export function monthsOfCover(saved, monthlyEssentials) {
  const e = Number(monthlyEssentials);
  return e > 0 ? Number(saved) / e : 0;
}
