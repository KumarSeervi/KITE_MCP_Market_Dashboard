const fs = require('fs');

const W1 = 38; // Currency column width
const W2 = 42; // Bullion column width
const W3 = 42; // Benchmarks / Energy column width
const GAP = "     ";

function padRight(str, len) {
  str = String(str ?? "");
  return str.length >= len ? str.slice(0, len) : str + " ".repeat(len - str.length);
}

function centerText(str, len) {
  str = String(str ?? "");
  if (str.length >= len) return str.slice(0, len);
  const left = Math.floor((len - str.length) / 2);
  return " ".repeat(left) + str + " ".repeat(len - str.length - left);
}

function fmtRow(idx, inst, price, chg, instWidth, priceWidth) {
  const num = String(idx).padStart(2, "0");
  const iCol = padRight(inst, instWidth);
  const pCol = String(price).padStart(priceWidth, " ");
  const cCol = String(chg).padStart(7, " ");
  return `${num} ${iCol} ${pCol} ${cCol}`;
}

function renderThreeCols(leftLines, midLines, rightLines) {
  const maxLen = Math.max(leftLines.length, midLines.length, rightLines.length);
  const out = [];
  for (let i = 0; i < maxLen; i++) {
    const l = padRight(leftLines[i] || "", W1);
    const m = padRight(midLines[i] || "", W2);
    const r = (rightLines[i] || "").trimEnd();
    out.push((l + GAP + m + GAP + r).trimEnd());
  }
  return out.join("\n");
}

if (require.main === module && process.argv[2]) {
  const raw = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const d = raw.data || raw;

  const fmt = (sym, dec) => {
    const q = d[sym];
    if (!q) return { ltp: "N/A", chg: "N/A" };
    const ltp = q.last_price;
    const prev = q.ohlc && q.ohlc.close ? q.ohlc.close : ltp;
    const chg = prev ? ((ltp - prev) / prev) * 100 : 0;
    return { ltp: ltp.toFixed(dec), chg: (chg >= 0 ? "+" : "") + chg.toFixed(2) + "%" };
  };

  const makeLines = (items, instW, priceW, dec) =>
    items.map((it) => {
      if (!it) return "";
      const [idx, label, sym] = it;
      const { ltp, chg } = fmt(sym, dec);
      return fmtRow(idx, label, ltp, chg, instW, priceW);
    });

  const leftLines = [
    "=".repeat(W1),
    centerText("CURRENCY (NSE CDS)", W1),
    "=".repeat(W1),
    `${padRight("#", 2)} ${padRight("INSTRUMENT", 16)} ${"PRICE".padStart(9)} ${"%CHG".padStart(7)}`,
    `-- ${"-".repeat(16)} ${"-".repeat(9)} ${"-".repeat(7)}`,
    ...makeLines([
      [1, "USDINR DEC", "CDS:USDINR26DECFUT"],
      [2, "USDINR JAN", "CDS:USDINR27JANFUT"],
      [3, "USDINR FEB", "CDS:USDINR27FEBFUT"],
      null,
      [4, "EURINR DEC", "CDS:EURINR26DECFUT"],
      [5, "EURINR JAN", "CDS:EURINR27JANFUT"],
      [6, "EURINR FEB", "CDS:EURINR27FEBFUT"],
      null,
      [7, "GBPINR DEC", "CDS:GBPINR26DECFUT"],
      [8, "GBPINR JAN", "CDS:GBPINR27JANFUT"],
      [9, "GBPINR FEB", "CDS:GBPINR27FEBFUT"],
      null,
      [10, "JPYINR DEC", "CDS:JPYINR26DECFUT"],
      [11, "JPYINR JAN", "CDS:JPYINR27JANFUT"],
      [12, "JPYINR FEB", "CDS:JPYINR27FEBFUT"],
    ], 16, 9, 4),
  ];

  const midLines = [
    "=".repeat(W2),
    centerText("MCX BULLION", W2),
    "=".repeat(W2),
    `${padRight("#", 2)} ${padRight("INSTRUMENT", 20)} ${"PRICE".padStart(9)} ${"%CHG".padStart(7)}`,
    `-- ${"-".repeat(20)} ${"-".repeat(9)} ${"-".repeat(7)}`,
    ...makeLines([
      [1, "GOLD 1KG DEC", "MCX:GOLD26DECFUT"],
      [2, "GOLD 1KG FEB", "MCX:GOLD27FEBFUT"],
      [3, "GOLD 1KG APR", "MCX:GOLD27APRFUT"],
      null,
      [4, "GOLDPETAL 1G NOV", "MCX:GOLDPETAL26NOVFUT"],
      [5, "GOLDPETAL 1G DEC", "MCX:GOLDPETAL26DECFUT"],
      [6, "GOLDPETAL 1G JAN", "MCX:GOLDPETAL27JANFUT"],
      null,
      [7, "SILVER 30KG DEC", "MCX:SILVER26DECFUT"],
      [8, "SILVER 30KG MAR", "MCX:SILVER27MARFUT"],
      [9, "SILVER 30KG MAY", "MCX:SILVER27MAYFUT"],
      null,
      [10, "SILVERMIC 1KG FEB", "MCX:SILVERMIC27FEBFUT"],
      [11, "SILVERMIC 1KG APR", "MCX:SILVERMIC27APRFUT"],
    ], 20, 9, 2),
  ];

  const rightLines = [
    "=".repeat(W3),
    centerText("MCX BENCHMARKS", W3),
    "=".repeat(W3),
    `${padRight("#", 2)} ${padRight("INSTRUMENT", 20)} ${"PRICE".padStart(9)} ${"%CHG".padStart(7)}`,
    `-- ${"-".repeat(20)} ${"-".repeat(9)} ${"-".repeat(7)}`,
    ...makeLines([
      [1, "MCXCOMPDEX", "MCX:MCXCOMPDEX"],
      [2, "MCXBULLDEX", "MCX:MCXBULLDEX"],
      [3, "MCXMETLDEX", "MCX:MCXMETLDEX"],
    ], 20, 9, 2),
    "",
    "=".repeat(W3),
    centerText("ENERGY FUTURES", W3),
    "=".repeat(W3),
    `${padRight("#", 2)} ${padRight("INSTRUMENT", 20)} ${"PRICE".padStart(9)} ${"%CHG".padStart(7)}`,
    `-- ${"-".repeat(20)} ${"-".repeat(9)} ${"-".repeat(7)}`,
    ...makeLines([
      [1, "CRUDEOIL 1BBL DEC", "MCX:CRUDEOIL26DECFUT"],
      [2, "CRUDEOIL 1BBL JAN", "MCX:CRUDEOIL27JANFUT"],
      [3, "CRUDEOIL 1BBL FEB", "MCX:CRUDEOIL27FEBFUT"],
      null,
      [4, "BRCRUDEOIL 1BBL DEC", "NCO:BRCRUDEOIL26DECFUT"],
      [5, "BRCRUDEOIL 1BBL JAN", "NCO:BRCRUDEOIL27JANFUT"],
      [6, "BRCRUDEOIL 1BBL FEB", "NCO:BRCRUDEOIL27FEBFUT"],
      null,
      [7, "NATURALGAS 1MMBTU D", "MCX:NATURALGAS26DECFUT"],
      [8, "NATURALGAS 1MMBTU J", "MCX:NATURALGAS27JANFUT"],
      [9, "NATURALGAS 1MMBTU F", "MCX:NATURALGAS27FEBFUT"],
    ], 20, 9, 2),
  ];

  console.log(renderThreeCols(leftLines, midLines, rightLines));
}

module.exports = { padRight, centerText, fmtRow, renderThreeCols };
