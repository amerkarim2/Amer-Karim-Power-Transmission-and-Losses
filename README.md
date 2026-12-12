# Amer Karim · Power Transmission and Losses

The current a line carries, the power it loses, why raising the voltage cuts the loss, and the voltage a target loss needs. In Arabic.

**Live:** https://amerkarim2.github.io/Amer-Karim-Power-Transmission-and-Losses/

## What it does

1. **The loss in the line.** `I = P/V` and `P_loss = I²R`: 100 kW at 11 kV through 4 Ω carries 9.091 A and loses 330.58 W, which is 0.331% of the power, so 99669 W arrives.
2. **Raising the voltage.** The loss falls with the square of the voltage, so 11 kV to 33 kV cuts it nine times, from 330.58 W to 36.73 W, saving 293.85 W.
3. **The voltage a target needs.** `V = √(P R / f)`: keeping the loss to 1% of 100 kW through 4 Ω needs 6324.6 V and 15.81 A.

Refused in Arabic: a zero or negative power, voltage or resistance, a wanted loss of zero or a hundred per cent, a line whose loss exceeds the power it carries (which means the voltage is far too low), and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Transmission.lineLoss(100000, 11000, 4).percent      // 0.331
Transmission.raiseVoltage(100000, 11000, 33000, 4).ratio  // 9
Transmission.voltageForLoss(100000, 4, 1).voltage    // 6324.6 V
```

## Tests

```bash
npm test
```

The 10 tests cover the 100 kW line with its current, loss and share, the delivered power plus the loss adding back to the transmitted power, tripling the voltage cutting the loss to a ninth, halving it quadrupling the loss, the voltage a one per cent loss needs with the round trip, a tighter target needing more voltage, a line that cannot carry the power, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without taking a square root itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
