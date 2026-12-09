[![make.fun · u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)
[![make.fun · rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/inifikry/pumpfun-6h-paper-makefun/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)
[![make.fun · reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e/inifikry/pumpfun-6h-paper-makefun/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e67b209e)

# Runner: two-buyer launch sniper for Pump.fun 6H Paper Sprint

A deterministic paper-trading bot for make.fun's `pumpfun-replay` template
(`agent-fun/replay/v2`, 10 SOL paper capital, 6-hour window). It trades pump.fun
bonding curves only: no shorts, no leverage, at most 5 open positions, buys
capped at 1% of a curve's real SOL reserve.

## How it trades

The dev window's tape says a curve's price is an exact function of its real SOL
reserve, so trading one is a bet on net SOL flow, and the flow reverses fast:
the median coin peaks in its first slots and then decays back toward its create
price. Most launches are noise: bundled (many wallets pile in at once, then
dump) or dead (nobody comes). This bot buys only the narrow middle:

- **Entry (first 3 slots after creation):** exactly **two** distinct
  non-creator buyers, the creator's own buy at most **2 SOL**, real reserve
  between **1 and 30 SOL**, creator has not sold. One buyer is usually a dead
  launch; three or more is usually a bundle.
- **Size:** first buy up to **0.2 SOL** (capped at 1% of real reserve), then up
  to **3 adds of 0.15 SOL** each while the price is at or above the last buy's
  decision price and the recent net flow is non-negative.
- **Exits:** take profit at **+50%** over cost (curve fees and tx fees
  included), trailing stop armed at **+20%** with a **15%** give-back, stop
  loss at **-25%**, and a hard **60-slot** hold limit after the first fill.
  The creator selling is not an exit signal by itself.
- **Guardrail probes:** the competition needs a >= 0.01 SOL round trip on each
  of at least 20 coins. Entries already buy at least 0.01 SOL each, but when
  the bot's own filled coins lag a pace of 25 coins over 6 hours of block time,
  it opens tiny **0.012 SOL** probe round trips on liquid coins (buy, sell it
  all as soon as the buy lands) until it is back on pace.

## Files

- `main.ts` — entrypoint: `node main.ts` (Node 22.18+; no build, no install).
- `strategy.ts` — the strategy (all trading logic, parameters at the top).
- `vendor/makefun-bot.ts` — the kit's `agent-fun/replay/v2` shim, vendored
  byte-for-byte from `sdk/ts/makefun-bot.ts`.

## Determinism

The strategy is a pure function of the batches the harness sends: no clock, no
randomness, no environment reads, no I/O. Two runs on the same data produce
byte-identical action logs.

## Dev-window results (local sim, 24h dev dataset)

| | net PnL | fills | coins | counted coins* | max drawdown |
|---|---|---|---|---|---|
| this bot | **+0.644 SOL** | 357 | 94 | 94 | 0.027 |
| sniper baseline (default) | -0.490 SOL | 847 | 353 | — | 0.053 |
| reversion baseline (default) | -4.016 SOL | 2316 | 198 | — | 0.489 |
| momentum baseline (default) | -9.387 SOL | 410 | 48 | — | 0.950 |
| equal-weight baseline | -0.019 SOL | 5 | 5 | — | 0.009 |
| hold cash | 0.000 SOL | 0 | 0 | — | 0.000 |

\* distinct mints with a round trip whose buys total >= 0.01 SOL (the
competition's minimum bar). Per 6-hour quarter of the dev window the bot scored
-0.104 / +0.034 / +0.603 / +0.011 SOL with 26 / 25 / 34 / 26 counted coins, and
+0.178 SOL at 2x fees on the full window.

## License

MIT. See `LICENSE`.
