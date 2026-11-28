# Option Chain Layout & Analytics Rules
Whenever I ask for an option chain:
1. Strike Selection Logic:
   - Default to ±8 strikes around ATM unless I specify another number (e.g., ±5 or ±10).
   - Find the ATM strike by rounding the current Spot price to the nearest valid strike interval (50 for NIFTY, 100 for SENSEX) and matching available strikes for the active expiry.
2. Strict Single-Line Rule: Keep every column compact so NO row wraps onto a second line.
3. Plain Words Only: Do NOT use Greek symbols (Δ, Θ, Γ) anywhere—write `DELTA` instead. Do NOT show LTP Change, Bid-Ask, IV, Gamma, or Fair Price.
4. Highlight Column Headings & Strikes:
   - Bold every column heading (`**OI**`, `**OI CHANGE**`, `**VOL**`, `**DELTA**`, `**LTP**`, `**STRIKE**`) so the header row stands out clearly.
   - Bold every strike value from top to bottom.
5. ATM Separator Lines: Draw a horizontal divider line directly above and directly below the ATM strike row.
6. Blank Spacer Columns Around Strike: Include a narrow blank spacer column (` `) immediately before and after `STRIKE` to separate Calls and Puts cleanly.
7. Compact Number Formatting:
   - OI & OI CHANGE: In Lots, no decimals.
   - VOL: Abbreviate raw share volume in Lakhs/Crores with 1 decimal.
   - DELTA: 2 decimals.
   - LTP: 2 decimals.
8. Track Intraday OI CHANGE against `~/oi_baseline.json` (save baseline on first fetch of the day).
9. Format the table columns as:
| **OI** | **OI CHANGE** | **VOL** | **DELTA** | **LTP** |  | **STRIKE** |  | **LTP** | **DELTA** | **VOL** | **OI CHANGE** | **OI** |

Below the table, list ONLY these summary items cleanly ONE BELOW THE OTHER (no Call/Put OI resistance or support wall lines):
- **Spot:** [Spot Price]
- **Future:** [Live Future Price] (Synthetic: [Synthetic Price])
- **ATM Straddle:** [Combined Price] ([CE LTP] + [PE LTP])
- **Total Expiry Range:** [Lower Band] – [Upper Band] (±[Straddle] pts)
- **Single-Day Expected Move:** ±[Straddle / sqrt(trading_days_left)] pts ([trading_days_left] sessions left)
- **Overall PCR:** [PCR] ([Total PE Lots] PE / [Total CE Lots] CE)
- **Max Pain Strike:** **[Strike]**


## Heatmap Command
When the user types "heatmap":
Fetch live NSE/BSE/NFO/BFO quotes (LTP and % change from previous close) via Kite MCP for ALL 50 NIFTY 50 equity constituents (`NSE:<SYMBOL>`), 20 indices (01 INDIA VIX, 02 NIFTY 50, 03 SENSEX, 04 BANK NIFTY, 05 NIFTY NEXT50, 06 MIDCAP 100, 07 SMLCAP 100, 08 NIFTY 500, plus 12 sorted sector indices: NIFTY IT, FINNIFTY, NIFTY REALTY, NIFTY METAL, NIFTY ENERGY, PVT BANK, PSU BANK, NIFTY PHARMA, NIFTY INFRA, NIFTY AUTO, NIFTY FMCG, OIL & GAS via `NSE:NIFTY OIL AND GAS`), and 3 current-month index futures (NIFTY FUT, BANKNIFTY FUT, SENSEX FUT; do NOT search or fetch GIFT NIFTY).
Format and print the exact 25-row 3-panel fixed-width layout using ./nifty50_heatmap.js (which filters out any futures or non-Nifty contracts so only the 50 NIFTY 50 stocks appear in columns 1-2, and ensures Advances + Declines = 50) inside a single code block with the bottom Advances/Declines & Top/Lagging Sector summary line. Output ONLY the heatmap block and summary line with zero extra text.


## Bonds Command
When the user types "bonds":
Fetch live quotes via Kite MCP for the 3 most active on-the-run NSE T-Bills (one 91D, one 182D, one 364D `-TB`), `NSE:694GS2036-GS`, `GLOBAL:US10YRYIELD`, and the 8 NSE G-Sec indices (`NSE:NIFTY 1D RATE INDEX`, `NSE:NIFTY GS 4 8YR`, `NSE:NIFTY GS 8 13YR`, `NSE:NIFTY GS 10YR`, `NSE:NIFTY GS 10YR CLN`, `NSE:NIFTY GS 11 15YR`, `NSE:NIFTY GS 15YRPLUS`, `NSE:NIFTY GS COMPSITE`).
Format and print using `./bonds.js` inside a single code block with zero extra text outside the code block.

## Currency & Commodities View
When the user commands `currency`, `bullion`, `energy`, `commodity`, or `currency and commodities`:
- Always fetch live quotes via Kite MCP and build/print the **full three-column side-by-side layout** using `./commodities.js` (`padRight`, `centerText`, `fmtRow`, `renderThreeCols`) inside a single code block with zero extra commentary:
  - **Column 1 — Left (`CURRENCY (NSE CDS)`):** 3 active futures each for `USDINR`, `EURINR`, `GBPINR`, `JPYINR` (skipping expired contracts), with **1 blank line** after every 3 rows.
  - **Column 2 — Middle (`MCX BULLION`):** 3 active futures each for `GOLD 1KG`, `GOLDPETAL 1G`, `SILVER 30KG`, `SILVERMIC 1KG` (skipping expired contracts and non-existent months), with **1 blank line** after every 3 rows.
  - **Column 3 — Right:** Top block `MCX BENCHMARKS` (`MCXCOMPDEX`, `MCXBULLDEX`, `MCXMETLDEX`), **1 blank line**, then `ENERGY FUTURES` with 3 active futures for `CRUDEOIL 1BBL`, **1 blank line**, 3 active futures for `BRCRUDEOIL 1BBL` (from NSE commodity contracts on Kite), **1 blank line**, and 3 active futures for `NATURALGAS 1MMBTU`.

Layout reference:
====================================     ========================================     ========================================
         CURRENCY (NSE CDS)                             MCX BULLION                                  MCX BENCHMARKS
====================================     ========================================     ========================================
#  INSTRUMENT       PRICE    %CHG        #  INSTRUMENT          PRICE     %CHG        #  INSTRUMENT          PRICE     %CHG
-- -------------- -------- ------        -- ------------------- --------- ------        -- ------------------- --------- ------
01 USDINR DEC      92.9350  +0.24%        01 GOLD 1KG DEC      122150.00  +0.84%        01 MCXCOMPDEX        19184.95  +1.11%
02 USDINR JAN      93.4200  +0.32%        02 GOLD 1KG FEB      124517.00  +0.88%        02 MCXBULLDEX        26181.42  +1.24%
03 USDINR FEB      97.1000  +0.00%        03 GOLD 1KG APR      126900.00  +1.07%        03 MCXMETLDEX        22867.64  +0.44%

04 EURINR DEC     102.2400  +0.54%        04 GOLDPETAL 1G NOV    12292.00  +0.90%     ========================================
05 EURINR JAN     114.4025  +0.00%        05 GOLDPETAL 1G DEC    12433.00  +0.83%                  ENERGY FUTURES
06 EURINR FEB     112.0550  +0.00%        06 GOLDPETAL 1G JAN    12580.00  +0.96%     ========================================
                                                                                      #  INSTRUMENT          PRICE     %CHG
07 GBPINR DEC     121.9000  +0.73%        07 SILVER 30KG DEC    146900.00  +3.08%        -- ------------------- --------- ------
08 GBPINR JAN     129.5325  +0.00%        08 SILVER 30KG MAR    150350.00  +2.96%        01 CRUDEOIL 1BBL DEC  7787.00  +0.36%
09 GBPINR FEB     126.0425  +0.00%        09 SILVER 30KG MAY    153121.00  +2.99%        02 CRUDEOIL 1BBL JAN  7689.00  +0.23%
                                                                                      03 CRUDEOIL 1BBL FEB  7601.00  +0.44%
10 JPYINR DEC      58.0000  +0.00%        10 SILVERMIC 1KG FEB  152252.00  +2.97%
11 JPYINR JAN      63.3825  +0.00%        11 SILVERMIC 1KG APR  156323.00  +3.15%        04 BRCRUDEOIL 1BBL D  9021.00  +5.77%
12 JPYINR FEB      61.8150  +0.00%                                                      05 BRCRUDEOIL 1BBL J 12241.00  +0.00%
                                                                                      06 BRCRUDEOIL 1BBL F 12296.00  +0.00%

                                                                                      07 NATURALGAS 1MMBTU   336.40  -2.15%
                                                                                      08 NATURALGAS 1MMBTU   297.90  -1.91%
                                                                                      09 NATURALGAS 1MMBTU   232.00  -1.69%


## BankNifty & Sensex Heatmap Commands
- When the user types `banknifty` or `bnf heatmap`:
  Fetch live quotes via Kite MCP for `NSE:NIFTY BANK`, current-month `NFO:BANKNIFTY*FUT`, and all 14 Nifty Bank constituents (`HDFCBANK`, `ICICIBANK`, `SBIN`, `AXISBANK`, `KOTAKBANK`, `INDUSINDBK`, `FEDERALBNK`, `IDFCFIRSTB`, `AUBANK`, `BANDHANBNK`, `PNB`, `BANKBARODA`, `CANBK`, `UNIONBANK`). Format and print using `node ./banknifty_heatmap.js (or ./sensex_heatmap.js) banknifty <quotes.json>` inside a single code block with zero extra text.
- When the user types `sensex` or `sensex heatmap`:
  Fetch live quotes via Kite MCP for `BSE:SENSEX`, the 3 active `BFO:SENSEX*FUT` contracts, and all 30 Sensex constituents. Format and print using `node ./banknifty_heatmap.js (or ./sensex_heatmap.js) sensex <quotes.json>` inside a single code block with zero extra text.

## Quick-Number Shortcut Menu
- When the user types `menu` or `mkt`, display this compact pinned menu:
  `[1] Nifty 50 Heatmap` (`heatmap`)
  `[2] Bank Nifty Heatmap` (`banknifty`)
  `[3] Sensex Heatmap` (`sensex`)
  `[4] Bonds / Money Market` (`bonds`)
  `[5] Currency & Commodities` (`currency and commodities`)
  `[6] Nifty 50 OI Table` (`nifty oi`) — Run `node ./Nifty50_OI_OI-Change.js NIFTY`
  `[7] Bank Nifty OI Table` (`banknifty oi`) — Run `node ./bankNifty50_OI_OI-Change.js BANKNIFTY`
  `[8] Sensex OI Table` (`sensex oi`) — Run `node ./Sensex_OI_OI-Change.js SENSEX`
- When the user types `1`, run the Nifty 50 Heatmap (`heatmap`).
- When the user types `2`, run the Bank Nifty Heatmap (`banknifty`).
- When the user types `3`, run the Sensex Heatmap (`sensex`).
- When the user types `4`, run Bonds / Money Market (`bonds`).
- When the user types `5`, run Currency & Commodities (`currency and commodities`).
- When the user types `6`, run Nifty 50 OI Table (`nifty oi`).
- When the user types `7`, run Bank Nifty OI Table (`banknifty oi`).
- When the user types `8`, run Sensex OI Table (`sensex oi`).


## Mirrored OI Table & OI Change Command
- When the user asks for `OI table` or `OI change` for `NIFTY`, `BANKNIFTY`, or `SENSEX`:
  1. Dynamically pull the current spot, nearest active expiry, and ATM ±10 strikes from NFO/BFO instruments via Kite MCP (`mode="option_chain"`).
  2. Fetch previous session's EOD OI via `kite/market` (`mode="historical"`, `interval="day"`, `oi=true`) and current OI via `kite/market` (`mode="quote"`).
  3. Format and print the mirrored OI table (PREV OI, CURR OI, OI CHG, and `[R1]`/`[R2]` & `[S1]`/`[S2]` tags in lots) using `node ./oi_table.js <INDEX> <data.json>`.
