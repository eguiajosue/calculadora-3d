import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults, blank, calculate } from "../src/model.js";
const sample = {
  ...blank(defaults),
  markup: false,
  materials: [
    { amount: 100, rate: 400 },
    { amount: 20, rate: 500 },
  ],
  hours: 1,
  minutes: 30,
  manual: 15,
  energy: 4,
  printer: { hour: 12, power: 250 },
  extras: [
    { qty: 2, price: 2, type: "Componente" },
    { qty: 1, price: 6.5, type: "Empaque" },
  ],
};
test("Costos de un pedido con dos materiales", () => {
  const a = calculate(sample);
  assert.equal(a.cost, 100);
  assert.equal(a.price, 166.67);
  assert.equal(a.tax, 0);
  assert.equal(a.profit, 66.67);
});
test("Totales del lote y datos por pieza equivalentes", () => {
  const a = calculate({ ...sample, batch: true, count: 5, perPiece: true });
  const b = calculate({
    ...sample,
    batch: true,
    count: 5,
    hours: 7,
    minutes: 30,
    manual: 75,
    materials: sample.materials.map((m) => ({ ...m, amount: m.amount * 5 })),
    extras: sample.extras.map((e) => ({ ...e, qty: e.qty * 5 })),
  });
  assert.deepEqual(a, b);
  assert.equal(a.cost, 500);
  assert.equal(a.price, 833.35);
});
test("IVA se excluye de ganancia y margen", () => {
  const a = calculate({ ...sample, overhead: 20, tax: 16 });
  assert.equal(a.price, 232);
  assert.equal(a.tax, 32);
  assert.equal(a.margin, 40);
  assert.equal(a.profit, 80);
  const b = calculate({ ...sample, tax: 16, fixed: 58 });
  assert.equal(b.profit, -50);
});
test("Resina en ml y totales en cero", () => {
  const q = blank(defaults, "Resina");
  assert.equal(calculate(q).price, 0);
  assert.equal(
    calculate({ ...q, materials: [{ rate: 600, amount: 250 }] }).cost,
    150,
  );
});
test("Solo peso y tiempo del laminador con las tarifas del taller", () => {
  const q = {
    ...blank({
      ...defaults,
      laborMinutes: 15,
      packing: 5,
      failure: 10,
      waste: 10,
      labor: 80,
      energy: 4,
    }),
    materials: [{ rate: 400, amount: 100 }],
    hours: 2,
    printer: { hour: 8, power: 250 },
    markup: true,
  };
  // 40 de material + 4 de merma + 16 de desgaste + 2 de luz + 20 de trabajo + 5 de empaque.
  const a = calculate(q);
  assert.equal(a.cost, 95.7);
  assert.equal(a.price, 133.98);
  assert.equal(a.profit, 38.28);
  assert.equal(calculate({ ...q, manual: "0" }).cost, 73.7);
  const batch = { ...q, batch: true, count: 5 };
  const byPiece = calculate({ ...batch, perPiece: true });
  const whole = calculate({
    ...batch,
    materials: [{ rate: 400, amount: 500, extraGrams: 50 }],
    exactWaste: true,
    hours: 10,
  });
  assert.deepEqual(whole, byPiece);
  assert.equal(byPiece.price, 669.9);
});
test("Purgas por filamento sustituyen el porcentaje y se excluyen de resina", () => {
  const q = {
    ...sample,
    waste: 20,
    exactWaste: true,
    materials: [
      { rate: 400, amount: 100, extraGrams: 10 },
      { rate: 500, amount: 20, extraGrams: 5 },
    ],
  };
  assert.equal(calculate(q).cost, 106.5);
  assert.equal(calculate({ ...q, tech: "Resina" }).cost, 100);
});
test("Comisión antes o después del IVA y precio fijado", () => {
  const q = {
    ...sample,
    markup: true,
    commission: 10,
    tax: 16,
    feeWithTax: true,
  };
  const a = calculate(q);
  assert.equal(a.price, 183.71);
  assert.equal(a.commission, 18.37);
  assert.equal(a.profit, 40);
  const b = calculate({ ...q, feeWithTax: false });
  assert.equal(b.price, 180.44);
  assert.equal(b.commission, 15.56);
  const fixed = calculate({ ...q, fixed: 116 });
  assert.equal(fixed.profit, -11.6);
  assert.equal(fixed.tax, 16);
  assert.equal(calculate({ ...q, markup: false, margin: 90 }).invalid, true);
  assert.equal(
    calculate({ ...q, markup: false, margin: 40, feeWithTax: false }).price,
    232,
  );
});
test("Una cotización anterior conserva el margen sobre venta", () => {
  const old = { ...sample };
  for (const key of [
    "markup",
    "commission",
    "laborMinutes",
    "failure",
    "packing",
    "waste",
    "feeWithTax",
  ])
    delete old[key];
  assert.equal(calculate(old).price, 166.67);
});
