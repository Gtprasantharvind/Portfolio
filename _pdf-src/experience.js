// Experience figures for the CV and portfolio PDFs, worked out from the date — the same rule the
// website uses (index.html, head script): AK Consultant from 1 Nov 2024, plus 12 months at GRJ Builders.
// If either changes, change it here AND in index.html.
const AK_START = new Date(2024, 10, 1);   // 1 Nov 2024 (months are 0-based)
const GRJ_MONTHS = 12;                    // Aug 2022 – Aug 2023

function monthsSince(start, now) {
  let m = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) m -= 1;
  return Math.max(0, m);
}
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const long = (m) => {                     // "3 years 1 month", "2 years", "11 months"
  const y = Math.floor(m / 12), mo = m % 12;
  return [y && plural(y, 'year', 'years'), mo && plural(mo, 'month', 'months')].filter(Boolean).join(' ') || '0 months';
};
const tile = (m) => {                     // "3 yrs <small>1 mo</small>" for the portfolio's number tiles
  const y = Math.floor(m / 12), mo = m % 12;
  if (!y) return plural(mo, 'mo', 'mos');
  return plural(y, 'yr', 'yrs') + (mo ? ' <small>' + plural(mo, 'mo', 'mos') + '</small>' : '');
};

function figures(date) {
  const now = date || (process.env.BUILD_DATE ? new Date(process.env.BUILD_DATE + 'T12:00:00') : new Date());
  const ak = monthsSince(AK_START, now), total = ak + GRJ_MONTHS;
  return {
    date: now.toISOString().slice(0, 10),
    total, ak,
    totalLong: long(total), akLong: long(ak),
    totalTile: tile(total), akTile: tile(ak),
  };
}
module.exports = { figures };

// `node experience.js` prints today's figures; `node experience.js --check` compares them with
// figures.json (the figures the PDFs on the site were last built with) and prints changed=true/false.
if (require.main === module) {
  const f = figures();
  if (process.argv.includes('--check')) {
    let last = {};
    try { last = require('./figures.json'); } catch (e) {}
    const changed = last.total !== f.total || last.ak !== f.ak;
    console.log('changed=' + changed);
    console.error(`built with: ${last.total}/${last.ak} months · today: ${f.total}/${f.ak} months (${f.totalLong}, ${f.akLong} design)`);
  } else console.log(JSON.stringify(f, null, 2));
}
