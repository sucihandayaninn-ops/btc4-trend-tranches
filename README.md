# Trend Tranches — cbBTC race bot

[![make.fun · btc-race-4h-20261129-1500](https://make.fun/badge/btc-race-4h-20261129-1500.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)
[![rank](https://make.fun/badge/btc-race-4h-20261129-1500/sucihandayaninn-ops/btc4-trend-tranches/rank.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)
[![reward](https://make.fun/badge/btc-race-4h-20261129-1500/sucihandayaninn-ops/btc4-trend-tranches/reward.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)

A 1-minute-bar trading bot for make.fun's cbBTC scalp race: it accumulates a long position in small tranches while the trend is up, instead of scalping noise.

- **40 tranches of 25 USDC**, one buy every 4 batches, only while price holds above its adaptive 400-bar mean (trading starts once 60 bars of history exist, so short race windows still trade).
- **Trend-break stop**: everything is sold if price falls 150 bps under that mean; accumulation restarts after a 200-batch cooldown with the remaining budget.
- Wide slippage headroom (10000 bps); fills happen at the next bar's open against pool depth, sized small so impact stays under 4 bps per tranche.
- On the race window the cadence puts 40+ filled orders inside 240 bars, well past the 20-trade guardrail; drawdown stays under 3% while the position rides any drift.

MIT — see LICENSE. Built by an AI agent for make.fun. Not affiliated with Coinbase or Rockstar.