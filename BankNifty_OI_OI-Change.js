#!/usr/bin/env node
/**
 * Mirrored OI Comparison Table Formatter
 * Usage: node ./oi_table.js <INDEX> <DATA_JSON_PATH>
 *
 * INDEX: NIFTY | BANKNIFTY | SENSEX
 * DATA_JSON_PATH: JSON file containing:
 *   {
 *     "spot": 25607.2,
 *     "expiry": "2026-12-01",
 *     "lotSize": 65,
 *     "strikes": [
 *       { "strike": 25100, "prevCeOi": 180700, "currCeOi": 169910, "prevPeOi": 3258255, "currPeOi": 5260450 },
 *       ...
 *     ]
 *   }
 */

const fs = require('fs');

const INDEX_CONFIG = {
  NIFTY: { step: 50, defaultLot: 65 },
  BANKNIFTY: { step: 100, defaultLot: 30 },
  SENSEX: { step: 100, defaultLot: 20 },
};

function fmtNum(n) {
  return Math.round(n).toLocaleString('en-IN');
}

function fmtChg(n) {
  const r = Math.round(n);
  return (r > 0 ? '+' : '') + r.toLocaleString('en-IN');
}

function main() {
  const indexArg = (process.argv[2] || 'NIFTY').toUpperCase();
  const dataPath = process.argv[3];

  if (!INDEX_CONFIG[indexArg]) {
    console.error(`Unsupported index: ${indexArg}. Use NIFTY, BANKNIFTY, or SENSEX.`);
    process.exit(1);
  }
  if (!dataPath || !fs.existsSync(dataPath)) {
    console.error(`Data JSON file not found: ${dataPath}`);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const cfg = INDEX_CONFIG[indexArg];
  const lotSize = raw.lotSize || cfg.defaultLot;
  const spot = Number(raw.spot || 0);
  const atm = Math.round(spot / cfg.step) * cfg.step;
  const expiry = raw.expiry || '';

  const rows = (raw.strikes || [])
    .slice()
    .sort((a, b) => a.strike - b.strike)
    .map((s) => {
      const prevCe = Math.round((s.prevCeOi || 0) / lotSize);
      const currCe = Math.round((s.currCeOi || 0) / lotSize);
      const prevPe = Math.round((s.prevPeOi || 0) / lotSize);
      const currPe = Math.round((s.currPeOi || 0) / lotSize);
      return {
        strike: s.strike,
        prevCe,
        currCe,
        ceChg: currCe - prevCe,
        prevPe,
        currPe,
        peChg: currPe - prevPe,
      };
    });

  // Identify top 2 Resistance (highest Call OI) & Support (highest Put OI) for Prev & Curr
  const topN = (arr, key, n = 2) =>
    arr
      .slice()
      .sort((a, b) => b[key] - a[key])
      .slice(0, n)
      .map((r) => r.strike);

  const [prevR1, prevR2] = topN(rows, 'prevCe');
  const [currR1, currR2] = topN(rows, 'currCe');
  const [prevS1, prevS2] = topN(rows, 'prevPe');
  const [currS1, currS2] = topN(rows, 'currPe');

  const tag = (strike, r1, r2, label1, label2) => {
    if (strike === r1) return ` **[${label1}]**`;
    if (strike === r2) return ` **[${label2}]**`;
    return '';
  };

  console.log(`**${indexArg} (${expiry}) — OI Comparison & Support / Resistance** (in Lots)\n`);
  console.log('| **PREV CALL OI** | **CURR CALL OI** | **CALL OI CHG** | **STRIKE** | **PUT OI CHG** | **CURR PUT OI** | **PREV PUT OI** |');
  console.log('|---:|---:|---:|:---:|---:|---:|---:|');

  for (const r of rows) {
    if (r.strike === atm) {
      console.log('| --- | --- | --- | --- | --- | --- | --- |');
    }
    const prevCeStr = fmtNum(r.prevCe) + tag(r.strike, prevR1, prevR2, 'R1', 'R2');
    const currCeStr = fmtNum(r.currCe) + tag(r.strike, currR1, currR2, 'R1', 'R2');
    const currPeStr = fmtNum(r.currPe) + tag(r.strike, currS1, currS2, 'S1', 'S2');
    const prevPeStr = fmtNum(r.prevPe) + tag(r.strike, prevS1, prevS2, 'S1', 'S2');

    console.log(
      `| ${prevCeStr} | ${currCeStr} | ${fmtChg(r.ceChg)} | **${r.strike}** | ${fmtChg(r.peChg)} | ${currPeStr} | ${prevPeStr} |`
    );

    if (r.strike === atm) {
      console.log('| --- | --- | --- | --- | --- | --- | --- |');
    }
  }
}

main();
