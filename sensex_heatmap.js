const fs = require("fs");

function padRight(str, len) {
  str = String(str ?? "");
  return str.length >= len ? str.slice(0, len) : str + " ".repeat(len - str.length);
}

function fmtPrice(v) {
  const n = Number(v || 0);
  if (n >= 10000) return n.toFixed(0).padStart(6);
  if (n >= 1000) return n.toFixed(1).padStart(6);
  return n.toFixed(1).padStart(6);
}

function fmtPct(pct) {
  return ((pct >= 0 ? "+" : "") + pct.toFixed(2) + "%").padStart(7);
}

function bar(pct, maxAbs) {
  const half = 5;
  const scale = maxAbs > 0 ? maxAbs : 1;
  const n = Math.min(half, Math.round((Math.abs(pct) / scale) * half));
  if (pct >= 0) {
    return " ".repeat(half) + "|" + "█".repeat(n) + " ".repeat(half - n);
  }
  return " ".repeat(half - n) + "▓".repeat(n) + "|" + " ".repeat(half);
}

function getQuote(d, sym) {
  const q = d[sym];
  if (!q) return { ltp: 0, pct: 0 };
  const ltp = q.last_price || 0;
  const prev = q.ohlc && q.ohlc.close ? q.ohlc.close : ltp;
  const pct = prev ? ((ltp - prev) / prev) * 100 : 0;
  return { ltp, pct };
}

function formatRow(idx, sym, ltp, pct, maxAbs) {
  const num = String(idx).padStart(2, "0");
  const name = padRight(sym.replace(/^(NSE:|BSE:|NFO:|BFO:)/, ""), 12);
  return `${num} ${name} ${fmtPrice(ltp)} ${fmtPct(pct)} ${bar(pct, maxAbs)}`;
}

function renderBankNifty(d) {
  const spot = getQuote(d, "NSE:NIFTY BANK");
  const MONTHS = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
  const futList = Object.keys(d)
    .filter((k) => /^NFO:BANKNIFTY\d{2}[A-Z]{3}FUT$/.test(k))
    .sort((a, b) => {
      const ma = a.match(/(\d{2})([A-Z]{3})FUT$/);
      const mb = b.match(/(\d{2})([A-Z]{3})FUT$/);
      const ya = parseInt(ma[1], 10), yb = parseInt(mb[1], 10);
      if (ya !== yb) return ya - yb;
      return (MONTHS[ma[2]] || 0) - (MONTHS[mb[2]] || 0);
    });
  const futLabel = (sym) => {
    const m = sym.match(/(\d{2})([A-Z]{3})FUT$/);
    if (!m) return sym;
    const mon = m[2][0] + m[2].slice(1).toLowerCase();
    return `BANKNIFTY ${mon} ${m[1]} Fut`;
  };
  const curFutSym = futList[0] || "NFO:BANKNIFTY26DECFUT";
  const nearFutSym = futList[1] || "NFO:BANKNIFTY27JANFUT";
  const nextFutSym = futList[2] || "NFO:BANKNIFTY27FEBFUT";

  const curFut = getQuote(d, curFutSym);
  const nearFut = getQuote(d, nearFutSym);
  const nextFut = getQuote(d, nextFutSym);

  const constituents = [
    "NSE:HDFCBANK", "NSE:ICICIBANK", "NSE:SBIN", "NSE:AXISBANK",
    "NSE:KOTAKBANK", "NSE:INDUSINDBK", "NSE:FEDERALBNK", "NSE:IDFCFIRSTB",
    "NSE:AUBANK", "NSE:BANDHANBNK", "NSE:PNB", "NSE:BANKBARODA",
    "NSE:CANBK", "NSE:UNIONBANK",
  ];

  const rows = constituents.map((s) => ({ sym: s, ...getQuote(d, s) })).sort((a, b) => b.pct - a.pct);
  const maxAbs = Math.max(1, ...rows.map((r) => Math.abs(r.pct)));
  const adv = rows.filter((r) => r.pct >= 0).length;
  const dec = rows.length - adv;

  const W = 64;
  const bannerLine = "_".repeat(W);
  const spotPts = spot.ltp - (d["NSE:NIFTY BANK"]?.ohlc?.close || spot.ltp);
  const curPts = curFut.ltp - (d[curFutSym]?.ohlc?.close || curFut.ltp);
  const nearPts = nearFut.ltp - (d[nearFutSym]?.ohlc?.close || nearFut.ltp);
  const nextPts = nextFut.ltp - (d[nextFutSym]?.ohlc?.close || nextFut.ltp);
  const fmtPts = (p) => (p >= 0 ? "+" : "") + p.toFixed(2);

  const summaryLines = [
    `BANKNIFTY = ${spot.ltp.toFixed(2)} (${fmtPts(spotPts)})`,
    "",
    `${futLabel(curFutSym)} = ${curFut.ltp.toFixed(2)} (${fmtPts(curPts)})`,
    `${futLabel(nearFutSym)} = ${nearFut.ltp.toFixed(2)} (${fmtPts(nearPts)})`,
    `${futLabel(nextFutSym)} = ${nextFut.ltp.toFixed(2)} (${fmtPts(nextPts)})`,
    "",
    `Advance = ${adv}`,
    `Decline = ${dec}`,
  ];

  const out = [];
  out.push(bannerLine);
  out.push("  B A N K N I F T Y   H E A T M A P");
  out.push(bannerLine);
  out.push("#   BANK            PRICE     %CHG      BEAR◄|►BULL");
  out.push("--  --------------  ------   -------   -----------");
  rows.forEach((r, i) => {
    const num = String(i + 1).padStart(2, "0");
    const name = padRight(r.sym.replace(/^(NSE:|BSE:|NFO:|BFO:)/, ""), 14);
    const leftRow = `${num}  ${name}  ${fmtPrice(r.ltp)}   ${fmtPct(r.pct)}   ${bar(r.pct, maxAbs)}`;
    const rightText = summaryLines[i] ? `     ${summaryLines[i]}` : "";
    out.push(leftRow + rightText);
  });
  return out.join("\n");
}

function renderSensex(d) {
  const spot = getQuote(d, "BSE:SENSEX");
  const MONTHS = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
  const futList = Object.keys(d)
    .filter((k) => /^BFO:SENSEX\d{2}[A-Z]{3}FUT$/.test(k))
    .sort((a, b) => {
      const ma = a.match(/(\d{2})([A-Z]{3})FUT$/);
      const mb = b.match(/(\d{2})([A-Z]{3})FUT$/);
      const ya = parseInt(ma[1], 10), yb = parseInt(mb[1], 10);
      if (ya !== yb) return ya - yb;
      return (MONTHS[ma[2]] || 0) - (MONTHS[mb[2]] || 0);
    });
  const futLabel = (sym) => {
    const m = sym.match(/(\d{2})([A-Z]{3})FUT$/);
    if (!m) return sym;
    const mon = m[2][0] + m[2].slice(1).toLowerCase();
    return `SENSEX ${mon} ${m[1]} Fut`;
  };
  const curFutSym = futList[0] || "BFO:SENSEX26DECFUT";
  const nearFutSym = futList[1] || "BFO:SENSEX27JANFUT";
  const nextFutSym = futList[2] || "BFO:SENSEX27FEBFUT";

  const curFut = getQuote(d, curFutSym);
  const nearFut = getQuote(d, nearFutSym);
  const nextFut = getQuote(d, nextFutSym);

  const constituents = [
    "NSE:ADANIPORTS", "NSE:ASIANPAINT", "NSE:AXISBANK", "NSE:BAJAJ-AUTO",
    "NSE:BAJFINANCE", "NSE:BAJAJFINSV", "NSE:BHARTIARTL", "NSE:ETERNAL",
    "NSE:HCLTECH", "NSE:HDFCBANK", "NSE:HINDUNILVR", "NSE:ICICIBANK",
    "NSE:INDUSINDBK", "NSE:INFY", "NSE:ITC", "NSE:JSWSTEEL",
    "NSE:KOTAKBANK", "NSE:LT", "NSE:M&M", "NSE:MARUTI",
    "NSE:NESTLEIND", "NSE:NTPC", "NSE:POWERGRID", "NSE:RELIANCE",
    "NSE:SBIN", "NSE:SUNPHARMA", "NSE:TMPV", "NSE:TATASTEEL",
    "NSE:TCS", "NSE:TECHM", "NSE:TITAN", "NSE:ULTRACEMCO",
  ];

  const available = constituents.filter((s) => d[s]).slice(0, 30);
  const rows = available.map((s) => ({ sym: s, ...getQuote(d, s) })).sort((a, b) => b.pct - a.pct);
  const maxAbs = Math.max(1, ...rows.map((r) => Math.abs(r.pct)));
  const adv = rows.filter((r) => r.pct >= 0).length;
  const dec = rows.length - adv;

  const W = 88;
  const bannerLine = "_".repeat(W);
  const spotPts = spot.ltp - (d["BSE:SENSEX"]?.ohlc?.close || spot.ltp);
  const curPts = curFut.ltp - (d[curFutSym]?.ohlc?.close || curFut.ltp);
  const nearPts = nearFut.ltp - (d[nearFutSym]?.ohlc?.close || nearFut.ltp);
  const nextPts = nextFut.ltp - (d[nextFutSym]?.ohlc?.close || nextFut.ltp);
  const fmtPts = (p) => (p >= 0 ? "+" : "") + p.toFixed(2);

  const summaryLines = [
    `SENSEX = ${spot.ltp.toFixed(2)} (${fmtPts(spotPts)})`,
    "",
    `${futLabel(curFutSym)} = ${curFut.ltp.toFixed(2)} (${fmtPts(curPts)})`,
    `${futLabel(nearFutSym)} = ${nearFut.ltp.toFixed(2)} (${fmtPts(nearPts)})`,
    `${futLabel(nextFutSym)} = ${nextFut.ltp.toFixed(2)} (${fmtPts(nextPts)})`,
    "",
    `Advance = ${adv}`,
    `Decline = ${dec}`,
  ];

  const out = [];
  out.push(bannerLine);
  out.push("  S E N S E X   H E A T M A P");
  out.push(bannerLine);
  const hdr = "#  STOCK        PRICE   %CHG    BEAR◄|►BULL";
  const sep = "-- ------------ ------ ------- -----------";
  out.push(`${hdr}   ${hdr}`);
  out.push(`${sep}   ${sep}`);
  const half = Math.ceil(rows.length / 2);
  for (let i = 0; i < half; i++) {
    const fmtSide = (idx, r) => {
      const num = String(idx).padStart(2, "0");
      const name = padRight(r.sym.replace(/^(NSE:|BSE:|NFO:|BFO:)/, ""), 12);
      return `${num} ${name} ${fmtPrice(r.ltp)} ${fmtPct(r.pct)} ${bar(r.pct, maxAbs)}`;
    };
    const l = rows[i] ? fmtSide(i + 1, rows[i]) : "".padEnd(43);
    const m = rows[i + half] ? fmtSide(i + 1 + half, rows[i + half]) : "".padEnd(43);
    const r = summaryLines[i] ? `   ${summaryLines[i]}` : "";
    out.push((l + "   " + m + r).trimEnd());
  }
  return out.join("\n");
}

if (require.main === module) {
  const mode = (process.argv[2] || "").toLowerCase();
  const file = process.argv[3];
  if (!mode || !file) {
    console.error("Usage: node index_heatmaps.js <banknifty|sensex> <quotes.json>");
    process.exit(1);
  }
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const d = raw.data || raw;
  if (mode === "banknifty") console.log(renderBankNifty(d));
  else if (mode === "sensex") console.log(renderSensex(d));
  else {
    console.error("Unknown mode:", mode);
    process.exit(1);
  }
}

module.exports = { padRight, fmtPrice, fmtPct, bar, renderBankNifty, renderSensex };
