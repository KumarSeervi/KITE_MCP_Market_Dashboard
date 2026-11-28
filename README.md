# Kite MCP Terminal Market Dashboard

A lightweight, terminal-native Indian market analytics dashboard built on **Zerodha Kite MCP**. Designed for discretionary index options traders and market participants who want fast, zero-bloat terminal views of index breadth, fixed-income yields, commodities, and live option chain Open Interest (OI) shifts without switching browser tabs.

---

## Quick Menu Commands (`mkt`)

Defined in `PROMPTS.md` for MCP-compatible AI CLI agents:

| Command | Shortcut | View / Output | Script |
| :--- | :--- | :--- | :--- |
| `[1]` | `nifty heatmap` | 25-row, 3-panel NIFTY 50 stock heatmap + sector indices & A/D breadth | `nifty50_heatmap.js` |
| `[2]` | `banknifty heatmap` | Bank Nifty & 14 banking constituents breadth heatmap | `banknifty_heatmap.js` |
| `[3]` | `sensex heatmap` | BSE Sensex & 30 constituent stocks breadth heatmap | `sensex_heatmap.js` |
| `[4]` | `bonds` | Indian T-Bills, 10Y G-Sec yields, and Nifty 1D Rate money market view | `bonds.js` |
| `[5]` | `commodities` | Multi-column NSE currency futures & MCX bullion/energy dashboard | `commodities.js` |
| `[6]` | `nifty oi` | NIFTY 50 mirrored option chain OI, intraday OI change, & `[R1]/[R2]` `[S1]/[S2]` levels | `Nifty50_OI_OI-Change.js` |
| `[7]` | `banknifty oi` | Bank Nifty mirrored option chain OI, intraday OI change, & key levels | `BankNifty_OI_OI-Change.js` |
| `[8]` | `sensex oi` | Sensex mirrored option chain OI, intraday OI change, & key levels | `Sensex_OI_OI-Change.js` |

---

## Repository Structure

* **`PROMPTS.md`** — Master agent rules, `mkt` quick-menu triggers, intraday OI snapshot tracking logic, and formatting rules for live Kite MCP quote fetches.
* **`nifty50_heatmap.js` / `banknifty_heatmap.js` / `sensex_heatmap.js`** — Node.js formatters that render multi-column ANSI terminal heatmaps and Advances/Declines breadth summaries.
* **`bonds.js`** — Node.js formatter for Indian money market rates, Treasury Bills, and government bond yields.
* **`commodities.js`** — Node.js formatter for NSE currency derivatives (`USDINR`, `EURINR`, `GBPINR`, `JPYINR`) and MCX commodities (`GOLD`, `SILVER`, `CRUDEOIL`, `NATURALGAS`).
* **`Nifty50_OI_OI-Change.js` / `BankNifty_OI_OI-Change.js` / `Sensex_OI_OI-Change.js`** — Node.js option chain table builders displaying Calls vs. Puts around ATM strikes in lots, intraday OI delta, and automatic resistance/support tags.

---

## Prerequisites & Setup

1. **Node.js** (v18+ recommended) installed locally to execute the terminal table formatters.
2. **Zerodha Kite MCP** configured in your MCP-compatible CLI client.
3. Place `PROMPTS.md` as your workspace/agent instruction file and keep the `.js` formatter scripts in the same directory (`./`).
4. Type `mkt` in your CLI session to launch the interactive menu.

---

## Disclaimer

This repository contains formatting scripts and prompt workflows for personal market research and educational purposes only. No API keys, tokens, or brokerage credentials are stored in this codebase.
