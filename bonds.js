const fs = require('fs');
const quotesPath = process.argv[2];
if (!quotesPath) {
  console.error('Usage: node bonds.js <quotes_output.json>');
  process.exit(1);
}
const q = JSON.parse(fs.readFileSync(quotesPath, 'utf8')).data || {};

function getPriceAndChg(k) {
  const x = q[k];
  if (!x) return null;
  const ltp = x.last_price > 0 ? x.last_price : (x.ohlc ? x.ohlc.close : 0);
  const prev = x.ohlc ? x.ohlc.close : 0;
  const pct = prev > 0 ? ((ltp - prev) / prev) * 100 : 0;
  return { ltp, pct };
}

function parseTbillDays(sym) {
  const m = sym.match(/(\d+D)(\d{2})(\d{2})(\d{2})-TB$/);
  if (!m) return { tenor: sym, days: 999 };
  const d = new Date(`20${m[4]}-${m[3]}-${m[2]}T15:30:00+05:30`);
  const now = new Date();
  const days = Math.max(1, Math.round((d - now) / (24 * 3600 * 1000)));
  return { tenor: m[1], days };
}

function approxYtm10Y(price, coupon = 6.94, years = 9.8) {
  return ((coupon + (100 - price) / years) / ((100 + price) / 2)) * 100;
}

const tbills = Object.keys(q)
  .filter(k => k.endsWith('-TB'))
  .map(k => {
    const info = getPriceAndChg(k);
    const { tenor, days } = parseTbillDays(k);
    const yld = info && info.ltp > 0 ? ((100 - info.ltp) / info.ltp) * (365 / days) * 100 : null;
    return { label: `${tenor} T-BILL (${days}d)`, days, info, yld };
  })
  .sort((a, b) => a.days - b.days);

const in10 = getPriceAndChg('NSE:694GS2036-GS') || getPriceAndChg('NSE:694GS2036');
const in10Yld = in10 && in10.ltp > 0 ? approxYtm10Y(in10.ltp) : null;
const us10 = getPriceAndChg('GLOBAL:US10YRYIELD');
const us10Yld = us10 && us10.ltp > 0 ? us10.ltp : null;
const spreadPct = in10Yld !== null && us10Yld !== null ? in10Yld - us10Yld : null;
const spreadBps = spreadPct !== null ? Math.round(spreadPct * 100) : null;

const rateKey = Object.keys(q).find(k => /1D\s*RATE/i.test(k)) || 'NSE:NIFTY 1D RATE INDEX';
const gsKeys = Object.keys(q)
  .filter(k => k.startsWith('NSE:NIFTY GS '))
  .sort();
const gsecIndices = [rateKey, ...gsKeys];

const fmtPct = p => (p >= 0 ? '+' : '') + p.toFixed(2) + '%';
const banner = (title) => {
  const line = '='.repeat(72);
  const pad = Math.max(0, Math.floor((72 - title.length) / 2));
  return `${line}\n${' '.repeat(pad)}${title}\n${line}`;
};

console.log('```');
console.log(banner('  T R E A S U R Y   B I L L S  '));
console.log('#   INSTRUMENT                              PRICE       %CHG     YIELD%');
console.log('--  ------------------------------------  -------  ---------  ---------');
tbills.forEach((t, i) => {
  const p = t.info ? t.info.ltp.toFixed(2).padStart(7) : '      —';
  const c = t.info ? fmtPct(t.info.pct).padStart(9) : '        —';
  const y = t.yld !== null ? (t.yld.toFixed(2) + '%').padStart(9) : '        —';
  console.log(`${String(i + 1).padStart(2, '0')}  ${t.label.padEnd(36)}  ${p}  ${c}  ${y}`);
});

console.log('');
console.log('');
console.log(banner('  1 0 Y   B E N C H M A R K  '));
console.log('#   INSTRUMENT                              PRICE       %CHG     YIELD%');
console.log('--  ------------------------------------  -------  ---------  ---------');
const inP = in10 ? in10.ltp.toFixed(2).padStart(7) : '      —';
const inC = in10 ? fmtPct(in10.pct).padStart(9) : '        —';
const inY = in10Yld !== null ? (in10Yld.toFixed(2) + '%').padStart(9) : '        —';
console.log(`01  ${'INDIA 10Y GSEC'.padEnd(36)}  ${inP}  ${inC}  ${inY}`);

const usP = us10 ? us10.ltp.toFixed(2).padStart(7) : '      —';
const usC = us10 ? fmtPct(us10.pct).padStart(9) : '        —';
const usY = us10Yld !== null ? (us10Yld.toFixed(2) + '%').padStart(9) : '        —';
console.log(`02  ${'US 10Y TREASURY'.padEnd(36)}  ${usP}  ${usC}  ${usY}`);

console.log('');
if (spreadPct !== null) {
  const spSign = spreadPct >= 0 ? '+' : '';
  const bpSign = spreadBps >= 0 ? '+' : '';
  console.log(`IN–US 10Y Spread: ${spSign}${spreadPct.toFixed(2)}% (${bpSign}${spreadBps} bps)`);
} else {
  console.log('IN–US 10Y Spread: —');
}
console.log('');

console.log('');
console.log('');
console.log(banner('  N S E   G - S E C   I N D I C E S  '));
console.log('#   NAME                                                PRICE       %CHG');
console.log('--  ------------------------------------------------  -------  ---------');
gsecIndices.forEach((k, i) => {
  const name = k.replace('NSE:', '').slice(0, 48).padEnd(48);
  const info = getPriceAndChg(k);
  const p = info ? info.ltp.toFixed(2).padStart(7) : '      —';
  const c = info ? fmtPct(info.pct).padStart(9) : '        —';
  console.log(`${String(i + 1).padStart(2, '0')}  ${name}  ${p}  ${c}`);
});
console.log('```');
