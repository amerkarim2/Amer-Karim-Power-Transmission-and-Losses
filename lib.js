(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Transmission = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  // the current a line carries for a given power, the loss in it, and the share lost
  function lineLoss(powerWatts, voltageVolts, resistanceOhms) {
    positive(powerWatts, 'القدرة المنقولة');
    positive(voltageVolts, 'جهد الخط');
    positive(resistanceOhms, 'مقاومة الخط');
    var current = powerWatts / voltageVolts;
    var loss = current * current * resistanceOhms;
    if (loss >= powerWatts) {
      throw new Error('الفقد أكبر من القدرة المنقولة، فالجهد منخفض أكتر من اللازم');
    }
    return {
      current: current,
      loss: loss,
      delivered: powerWatts - loss,
      fraction: loss / powerWatts,
      percent: loss / powerWatts * 100
    };
  }

  // the same power at a higher voltage loses less: the ratio is the square of the voltage ratio
  function raiseVoltage(powerWatts, lowVoltage, highVoltage, resistanceOhms) {
    positive(highVoltage, 'الجهد الأعلى');
    var low = lineLoss(powerWatts, lowVoltage, resistanceOhms);
    var high = lineLoss(powerWatts, highVoltage, resistanceOhms);
    return {
      lowLoss: low.loss,
      highLoss: high.loss,
      lowPercent: low.percent,
      highPercent: high.percent,
      ratio: low.loss / high.loss,
      voltageRatio: highVoltage / lowVoltage,
      saved: low.loss - high.loss
    };
  }

  // the voltage that keeps the loss under a wanted share of the power
  function voltageForLoss(powerWatts, resistanceOhms, wantedPercent) {
    positive(powerWatts, 'القدرة المنقولة');
    positive(resistanceOhms, 'مقاومة الخط');
    num(wantedPercent, 'النسبة المطلوبة');
    if (wantedPercent <= 0 || wantedPercent >= 100) {
      throw new Error('النسبة المطلوبة لازم تكون أكبر من صفر وأقل من 100');
    }
    var fraction = wantedPercent / 100;
    var voltage = Math.sqrt(powerWatts * resistanceOhms / fraction);
    return {
      voltage: voltage,
      current: powerWatts / voltage,
      loss: powerWatts * fraction,
      wantedPercent: wantedPercent
    };
  }

  return { lineLoss: lineLoss, raiseVoltage: raiseVoltage, voltageForLoss: voltageForLoss };
}));
