import { runBars } from './vendor/makefun-bars.ts';

// CONFIG: buy spacing in batches and minimum closing-price history before trading.
const CONFIG = {
  cadence: 4,
  minHistory: 60,
};

const TRANCHES = 25_000_000n;
const MAX_BUYS = 40;
const MA_LEN = 400;
const BREAK_BPS = 150n;
const COOLDOWN = 200;
const MAX_SLIPPAGE_BPS = 10_000;
// Cap buy slippage at 4% to avoid paying excessively above the expected price.
const MAX_BUY_SLIPPAGE_BPS = 400;

const closes = [];
let buys = 0;
let since = 0;
let cooldownUntil = -1;
let batchIndex = 0;

function positionFor(state) {
  const positions = state?.positions;
  if (positions === null || positions === undefined) return undefined;

  try {
    if (typeof positions.get === 'function') {
      return positions.get('CBBTC');
    }
    if (typeof positions === 'object') {
      return positions.CBBTC;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

await runBars({
  onBatch(state) {
    const currentBatch = batchIndex++;
    since++;

    try {
      if (state?.warmingUp) return [];
      if (typeof state?.close !== 'function') return [];

      const c = state.close('CBBTC');
      if (c === null || c === undefined) return [];
      if (typeof c !== 'bigint') return [];

      closes.push(c);
      if (closes.length < CONFIG.minHistory) return [];

      const windowLength = Math.min(MA_LEN, closes.length);
      let sum = 0;
      for (let i = closes.length - windowLength; i < closes.length; i++) {
        sum += Number(closes[i]);
      }
      const ma = sum / windowLength;
      const price = Number(c);

      const pos = positionFor(state);
      if (pos !== null && pos !== undefined && typeof pos === 'object' && typeof pos.qty === 'bigint' && pos.qty > 0n) {
        if (price < ma * (1 - Number(BREAK_BPS) / 10000)) {
          buys = 0;
          cooldownUntil = currentBatch + COOLDOWN;
          return [{
            side: 'sell',
            symbol: 'CBBTC',
            qty: pos.qty,
            max_slippage_bps: MAX_SLIPPAGE_BPS,
            client_id: `x${currentBatch}`,
          }];
        }
      }

      if (buys < MAX_BUYS && currentBatch > cooldownUntil && price > ma && since >= CONFIG.cadence) {
        const n = TRANCHES;
        const positionValue = state.value('CBBTC', pos?.qty ?? 0n);
        // Keep at least 5,000,000 quote units in cash after funding this buy.
        if (typeof state.equity !== 'bigint' || state.equity - positionValue - n < 5_000_000n) return [];
        if (typeof state.cash === 'bigint' && n <= state.cash) {
          buys++;
          since = 0;
          return [{
            side: 'buy',
            symbol: 'CBBTC',
            notional_quote_units: n,
            max_slippage_bps: MAX_BUY_SLIPPAGE_BPS,
            client_id: `t${currentBatch}`,
          }];
        }
      }
    } catch {
      return [];
    }

    return [];
  },
});
