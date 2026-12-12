import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const T = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('100 kW at 11 kV through 4 ohms', () => {
  const r = T.lineLoss(100000, 11000, 4);
  near(r.current, 100000 / 11000);
  near(r.loss, Math.pow(100000 / 11000, 2) * 4);
  near(r.percent, 0.330578512, 1e-6);
  near(r.delivered, 100000 - r.loss);
});

test('the delivered power plus the loss is the transmitted power', () => {
  const r = T.lineLoss(50000, 20000, 10);
  near(r.delivered + r.loss, 50000, 1e-9);
});

test('tripling the voltage cuts the loss to a ninth', () => {
  const r = T.raiseVoltage(100000, 11000, 33000, 4);
  near(r.ratio, 9);
  near(r.voltageRatio, 3);
  near(r.highLoss, r.lowLoss / 9);
  near(r.saved, r.lowLoss - r.highLoss);
});

test('the same power at half the voltage loses four times as much', () => {
  const r = T.raiseVoltage(100000, 40000, 20000, 2);
  near(r.highLoss / r.lowLoss, 4);
});

test('the voltage a one per cent loss needs', () => {
  const r = T.voltageForLoss(100000, 4, 1);
  near(r.voltage, Math.sqrt(100000 * 4 / 0.01));
  near(r.loss, 1000);
  near(T.lineLoss(100000, r.voltage, 4).percent, 1, 1e-9);
});

test('a tighter loss target needs a higher voltage', () => {
  assert.ok(T.voltageForLoss(100000, 4, 0.5).voltage > T.voltageForLoss(100000, 4, 1).voltage);
});

test('a line that cannot carry the power is refused', () => {
  assert.throws(() => T.lineLoss(100000, 250, 4), /الفقد أكبر من القدرة المنقولة/);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => T.lineLoss(0, 11000, 4), /القدرة المنقولة لازم يكون أكبر من صفر/);
  assert.throws(() => T.lineLoss(100000, 0, 4), /جهد الخط لازم يكون أكبر من صفر/);
  assert.throws(() => T.lineLoss(100000, 11000, 0), /مقاومة الخط لازم يكون أكبر من صفر/);
  assert.throws(() => T.voltageForLoss(100000, 4, 0), /أكبر من صفر وأقل من 100/);
  assert.throws(() => T.voltageForLoss(100000, 4, 100), /أكبر من صفر وأقل من 100/);
  assert.throws(() => T.raiseVoltage(100000, 11000, 0, 4), /الجهد الأعلى لازم يكون أكبر من صفر/);
  assert.throws(() => T.lineLoss('100000', 11000, 4), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Transmission.lineLoss, 'function');
  near(sandbox.Transmission.raiseVoltage(100000, 11000, 33000, 4).ratio, 9);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not square the current itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Transmission\.lineLoss/);
  assert.match(page, /Transmission\.raiseVoltage/);
  assert.match(page, /Transmission\.voltageForLoss/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /Math\.sqrt/);
});
