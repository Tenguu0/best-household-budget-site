// Inline SVG charts, drawn by hand from the ledger — no library, no network.
// donutChart: spending share by category. barChart: income vs spending by month.

export function donutChart(slices, size) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, ir = r * 0.58;
  let a0 = -Math.PI / 2;
  const paths = slices.map((s) => {
    const frac = s.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
    const xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${ir} ${ir} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z`;
    a0 = a1;
    return `<path d="${d}" fill="${s.color}"><title>${s.label}: $${s.value.toFixed(2)}</title></path>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${size} ${size}" role="img" aria-label="Donut chart of spending by category">${paths}
  <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="21" font-weight="700" fill="#1d2b26" font-family="system-ui,sans-serif">$${Math.round(total).toLocaleString('en-US')}</text>
  <text x="${cx}" y="${cy + 17}" text-anchor="middle" font-size="11" fill="#5b6b64" font-family="system-ui,sans-serif">spent in November</text></svg>`;
}

export function barChart(months, width, height) {
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent])) * 1.08;
  const padL = 52, padB = 26, padT = 12, plotW = width - padL - 12, plotH = height - padT - padB;
  const groupW = plotW / months.length, barW = Math.min(30, groupW / 3.4);
  let out = `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart of income versus spending, September to November">`;
  for (let i = 0; i <= 4; i++) {
    const v = (max / 1.08 / 4) * i;
    const y = padT + plotH - (v / max) * plotH;
    out += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - 12}" y2="${y.toFixed(1)}" stroke="#e8efeb"/><text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#5b6b64" font-family="system-ui,sans-serif">$${Math.round(v).toLocaleString('en-US')}</text>`;
  }
  months.forEach((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const hI = (m.income / max) * plotH, hS = (m.spent / max) * plotH;
    out += `<rect x="${(gx - barW - 3).toFixed(1)}" y="${(padT + plotH - hI).toFixed(1)}" width="${barW}" height="${hI.toFixed(1)}" rx="3" fill="#0e7a5f"><title>${m.month} income $${m.income.toFixed(2)}</title></rect>`;
    out += `<rect x="${(gx + 3).toFixed(1)}" y="${(padT + plotH - hS).toFixed(1)}" width="${barW}" height="${hS.toFixed(1)}" rx="3" fill="#f0b429"><title>${m.month} spent $${m.spent.toFixed(2)}</title></rect>`;
    out += `<text x="${gx.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#1d2b26" font-family="system-ui,sans-serif">${m.month}</text>`;
  });
  out += '</svg>';
  return out;
}
