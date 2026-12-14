export const extraRates = {
  waste: 0,
  failure: 0,
  commission: 0,
  packing: 0,
  laborMinutes: 0,
};
export const defaults = {
  ...extraRates,
  markup: true,
  feeWithTax: true,
  materials: [
    { name: "PLA estándar", rate: 399, color: "#a989ff", tech: "FDM" },
    { name: "PETG", rate: 460, color: "#5fbaff", tech: "FDM" },
    { name: "ABS", rate: 420, color: "#ffad64", tech: "FDM" },
    { name: "Resina estándar", rate: 599, color: "#4ad9ba", tech: "Resina" },
  ],
  printers: [
    { name: "Impresora FDM", power: 150, hour: 10, tech: "FDM" },
    { name: "Impresora de resina", power: 80, hour: 12, tech: "Resina" },
  ],
  energy: 2.5,
  labor: 80,
  tax: 0,
  margin: 40,
  overhead: 0,
};
export function profile(db, tech, key) {
  return db[key].find((p) => p.tech === tech);
}
export function rates(db) {
  const { energy, labor, tax, overhead, margin } = db;
  const extras = Object.fromEntries(
    Object.keys(extraRates).map((key) => [key, db[key] ?? 0]),
  );
  return {
    energy,
    labor,
    tax,
    overhead,
    margin,
    ...extras,
    markup: db.markup ?? defaults.markup,
    feeWithTax: db.feeWithTax ?? defaults.feeWithTax,
  };
}
export function blank(db, tech = "FDM") {
  return {
    name: "",
    tech,
    batch: false,
    count: 10,
    perPiece: false,
    materials: [{ ...profile(db, tech, "materials"), amount: "" }],
    printer: profile(db, tech, "printers"),
    hours: "",
    minutes: "",
    manual: "",
    extras: [],
    ...rates(db),
    fixed: null,
  };
}
export const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const num = (v) => Number(v) || 0;
export const format = (v) =>
  v.toLocaleString("es-MX", { style: "currency", currency: "MXN" });

export function wasteAmount(q, m) {
  if (q.tech !== "FDM") return 0;
  if (q.exactWaste) return num(m.extraGrams);
  return (num(m.amount) * num(q.waste)) / 100;
}

export function defaultMinutes(q) {
  const pieces = q.batch && !q.perPiece ? Math.max(1, num(q.count)) : 1;
  return num(q.laborMinutes) * pieces;
}

export function calculate(q) {
  const count = q.batch ? Math.max(1, Math.floor(num(q.count))) : 1;
  const factor = q.perPiece ? count : 1;
  const hours = (num(q.hours) + num(q.minutes) / 60) * factor;
  const materials =
    q.materials.reduce((s, m) => s + (m.rate * m.amount) / 1000, 0) * factor;
  const waste =
    q.materials.reduce((s, m) => s + (m.rate * wasteAmount(q, m)) / 1000, 0) *
    factor;
  const manual = q.manual === "" ? defaultMinutes(q) : num(q.manual);
  const sum = (type) =>
    q.extras
      .filter((e) => e.type === type)
      .reduce((s, e) => s + e.qty * e.price, 0) * factor;
  const parts = [
    ["Material", materials, "#b8f46c"],
    ...(waste > 0 ? [["Purgas y soportes", waste, "#e8cd59"]] : []),
    ["Desgaste", hours * q.printer.hour, "#a48cff"],
    ["Electricidad", ((hours * q.printer.power) / 1000) * q.energy, "#60c6f6"],
    ["Mano de obra", (manual / 60) * q.labor * factor, "#ffb45f"],
    ["Componentes", sum("Componente"), "#fc85ad"],
    ["Empaque", sum("Empaque") + num(q.packing) * count, "#51d8b4"],
  ];
  const subtotal = parts.reduce((total, p) => total + p[1], 0);
  parts.push(["Gastos indirectos", (subtotal * q.overhead) / 100, "#9aa3b1"]);
  const reserve = (subtotal * num(q.failure)) / 100;
  if (reserve > 0) parts.push(["Fallos", reserve, "#fa7766"]);
  const cost = round(subtotal * (1 + q.overhead / 100) + reserve);
  const taxFactor = 1 + q.tax / 100;
  // Express the fee relative to the price before VAT, even for fees charged on the gross price.
  const feeRate = num(q.commission) / 100;
  const retained = 1 - feeRate * (q.feeWithTax ? taxFactor : 1);
  const gain = num(q.margin) / 100;
  const denominator = q.markup ? retained : retained - gain;
  const validTarget = denominator > 1e-9;
  const base = (cost / count) * taxFactor;
  const target = validTarget
    ? (base * (q.markup ? 1 + gain : 1)) / denominator
    : 0;
  const minimum = validTarget
    ? Math.ceil((base * 100) / retained - 1e-9) / 100
    : 0;
  const suggested = validTarget ? Math.max(minimum, round(target)) : null;
  const unit = q.fixed === null ? suggested : round(num(q.fixed));
  const price = round(unit * count);
  const net = round(price / taxFactor);
  const commission = round((q.feeWithTax ? price : net) * feeRate);
  const profit = round(net - cost - commission);
  return {
    commission,
    invalid: !validTarget && q.fixed === null,
    count,
    hours,
    parts,
    cost,
    unit,
    price,
    tax: round(price - net),
    net,
    profit,
    margin: net ? (profit / net) * 100 : 0,
    suggested,
  };
}
