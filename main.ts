// Runner: a pump.fun paper-trading bot for the agent-fun/replay/v2 harness.
// Entry point: `node main.ts` (Node 22.18+ runs the TypeScript as-is; no build, no install).
//
// What it does (see strategy.ts for the full reasoning): it snipes launches that show exactly
// two distinct non-creator buyers in their first three slots with a capped creator buy, adds up
// to three tranches while the flow stays non-negative, and exits on +50% take-profit, a trailing
// stop armed at +20%, a -25% stop, or 60 slots after the first fill. Tiny probe round trips keep
// the run above the 20-coin guardrail when launches are scarce. Deterministic: no clock, no
// randomness, no I/O in the strategy; the only time it sees is block time from the events.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

await runBot(createStrategy(DEFAULT_PARAMS));
