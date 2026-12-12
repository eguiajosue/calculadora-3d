import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults, blank, calculate } from "../src/model.js";
const sample = {
  ...blank(defaults),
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
