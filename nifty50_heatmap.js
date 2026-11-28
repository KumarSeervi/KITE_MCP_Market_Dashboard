const fs = require('fs');
const quotesPath = process.argv[2];
if (!quotesPath) {
  console.error('Usage: node heatmap.js <quotes_output.json>');
  process.exit(1);
}
const q = JSON.parse(fs.readFileSync(quotesPath, 'utf8')).data;

const findFutKey = (prefix) => Object.keys(q).find(k => k.startsWith(prefix) && k.endsWith('FUT'));
const niftyFutKey = findFutKey('NFO:NIFTY');
const bnfFutKey = findFutKey('NFO:BANKNIFTY');
const sensexFutKey = findFutKey('BFO:SENSEX');

const fixedIndices = [
  { key: 'NSE:INDIA VIX', label: 'INDIA VIX' },
  { key: 'NSE:NIFTY 50', label: 'NIFTY 50' },
  { key: 'BSE:SENSEX', label: 'SENSEX' },
  { key: 'NSE:NIFTY BANK', label: 'BANK NIFTY' },
  { key: 'NSE:NIFTY NEXT 50', label: 'NIFTY NEXT50' },
  { key: 'NSE:NIFTY MIDCAP 100', label: 'MIDCAP 100' },
  { key: 'NSE:NIFTY SMLCAP 100', label: 'SMLCAP 100' },
  { key: 'NSE:NIFTY 500', label: 'NIFTY 500' }
];

const sectorList = [
  { key: 'NSE:NIFTY IT', label: 'NIFTY IT' },
  { key: 'NSE:NIFTY FIN SERVICE', label: 'FINNIFTY' },
  { key: 'NSE:NIFTY REALTY', label: 'NIFTY REALTY' },
  { key: 'NSE:NIFTY METAL', label: 'NIFTY METAL' },
  { key: 'NSE:NIFTY ENERGY', label: 'NIFTY ENERGY' },
  { key: 'NSE:NIFTY PVT BANK', label: 'PVT BANK' },
  { key: 'NSE:NIFTY PSU BANK', label: 'PSU BANK' },
  { key: 'NSE:NIFTY PHARMA', label: 'NIFTY PHARMA' },
  { key: 'NSE:NIFTY INFRA', label: 'NIFTY INFRA' },
  { key: 'NSE:NIFTY AUTO', label: 'NIFTY AUTO' },
  { key: 'NSE:NIFTY FMCG', label: 'NIFTY FMCG' },
  { key: 'NSE:NIFTY OIL AND GAS', label: 'OIL & GAS' }
];

const futList = [
  { key: niftyFutKey, label: 'NIFTY FUT' },
  { key: bnfFutKey, label: 'BANKNIFTY FUT' },
  { key: sensexFutKey, label: 'SENSEX FUT' }
];

const nonStockKeys = new Set([
  ...fixedIndices.map(x => x.key),
  ...sectorList.map(x => x.key),
  ...futList.map(x => x.key).filter(Boolean)
]);

const stocks = Object.keys(q)
  .filter(k => k.startsWith('NSE:') && !nonStockKeys.has(k))
  .map(k => {
    const x = q[k];
    const prev = x.ohlc.close;
    const pct = prev ? ((x.last_price - prev) / prev) * 100 : 0;
    return { sym: k.replace('NSE:', ''), ltp: x.last_price, pct };
  })
  .sort((a, b) => b.pct - a.pct)
  .slice(0, 50);

const getInfo = k => {
  const x = q[k];
  if (!x) return { ltp: 0, pct: 0 };
  const prev = x.ohlc.close;
  const pct = prev ? ((x.last_price - prev) / prev) * 100 : 0;
  return { ltp: x.last_price, pct };
};

const fixedRows = fixedIndices.map((x, idx) => ({
  rank: String(idx + 1).padStart(2, '0'),
  label: x.label,
  ...getInfo(x.key)
}));

const sectorRows = sectorList
  .map(x => ({ label: x.label, ...getInfo(x.key) }))
  .sort((a, b) => b.pct - a.pct)
  .map((x, idx) => ({ rank: String(idx + 10).padStart(2, '0'), ...x }));

const futRows = futList.map((x, idx) => ({
  rank: String(idx + 23).padStart(2, '0'),
  label: x.label,
  ...getInfo(x.key)
}));

const allIdx = [...fixedRows, ...sectorRows, ...futRows];
const maxStockAbs = Math.max(...stocks.map(s => Math.abs(s.pct)), 1);
const maxIdxAbs = Math.max(...allIdx.map(s => Math.abs(s.pct)), 1);

function bar(pct, maxAbs) {
  const n = Math.min(5, Math.max(pct === 0 ? 0 : 1, Math.round((Math.abs(pct) / maxAbs) * 5)));
  if (pct >= 0) return '     |' + '█'.repeat(n) + ' '.repeat(5 - n);
  return ' '.repeat(5 - n) + '▓'.repeat(n) + '|     ';
}

function fmtPrice(p) {
  if (p >= 10000) return Math.round(p).toString().padStart(6);
  if (p >= 1000) return p.toFixed(0).padStart(6);
  return p.toFixed(1).padStart(6);
}

const panel3 = [
  ...fixedRows,
  { divider: true },
  ...sectorRows,
  { divider: true },
  ...futRows
];

console.log('```');
console.log('#  NIFTY 50 STOCK PRICE  %CHG   BEAR◄|►BULL || #  NIFTY 50 STOCK PRICE  %CHG   BEAR◄|►BULL || #  SECTOR & INDEX PRICE  %CHG   BEAR◄|►BULL');
console.log('-- -------------- ------ ------ ----------- || -- -------------- ------ ------ ----------- || -- -------------- ------ ------ -----------');
for (let i = 0; i < 25; i++) {
  const L = stocks[i];
  const M = stocks[i + 25];
  const lStr = `${String(i + 1).padStart(2, '0')} ${L.sym.slice(0, 14).padEnd(14)} ${fmtPrice(L.ltp)} ${((L.pct >= 0 ? '+' : '') + L.pct.toFixed(2) + '%').padStart(6)} ${bar(L.pct, maxStockAbs)}`;
  const mStr = `${String(i + 26).padStart(2, '0')} ${M.sym.slice(0, 14).padEnd(14)} ${fmtPrice(M.ltp)} ${((M.pct >= 0 ? '+' : '') + M.pct.toFixed(2) + '%').padStart(6)} ${bar(M.pct, maxStockAbs)}`;
  const R = panel3[i];
  const rStr = R.divider
    ? '-- -------------- ------ ------ -----------'
    : `${R.rank} ${R.label.slice(0, 14).padEnd(14)} ${fmtPrice(R.ltp)} ${((R.pct >= 0 ? '+' : '') + R.pct.toFixed(2) + '%').padStart(6)} ${bar(R.pct, maxIdxAbs)}`;
  console.log(`${lStr} || ${mStr} || ${rStr}`);
}
console.log('```');

const adv = stocks.filter(s => s.pct >= 0).length;
const dec = stocks.length - adv;
const topSec = sectorRows[0];
const botSec = sectorRows[sectorRows.length - 1];
console.log(`**Advances:** ${adv} vs **Declines:** ${dec} (out of ${stocks.length}) | **Top Sector:** ${topSec.label} (+${topSec.pct.toFixed(2)}%) | **Lagging Sector:** ${botSec.label} (${botSec.pct.toFixed(2)}%)`);
