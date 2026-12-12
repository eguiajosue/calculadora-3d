import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSettings } from "../src/backup.js";
import { defaults, calculate, blank } from "../src/model.js";
test("Restauración de tarifas y perfiles", () => {
  const saved = { ...defaults, version: "capa3d-1" };
  assert.deepEqual(parseSettings(JSON.stringify(saved)), defaults);
  for (const delta of [
    { tax: -1 },
    { margin: 100 },
    { printers: [] },
    { materials: [{}] },
  ]) {
    assert.throws(() => parseSettings(JSON.stringify({ ...saved, ...delta })));
  }
});
test("Rounding never sells an inexpensive batch below cost", () => {
  const a = calculate({
    ...blank(defaults),
    materials: [{ amount: 1, rate: 399 }],
    batch: true,
    count: 100,
    margin: 0,
  });
  assert.equal(a.unit, 0.01);
  assert.ok(a.profit >= 0);
});
