export const defaults = {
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
export function blank(db, tech = "FDM") {
  const { energy, labor, tax, overhead, margin } = db;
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
    energy,
    labor,
    tax,
    overhead,
    margin,
    fixed: null,
  };
}
export const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const num = (v) => Number(v) || 0;
export const format = (v) =>
  v.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
export function calculate(q) {
  const count = q.batch ? Math.max(1, Math.floor(num(q.count))) : 1;
  const factor = q.perPiece ? count : 1;
  const hours = (num(q.hours) + num(q.minutes) / 60) * factor;
  const materials =
    q.materials.reduce((s, m) => s + (m.rate * m.amount) / 1000, 0) * factor;
  const sum = (type) =>
    q.extras
      .filter((e) => e.type === type)
      .reduce((s, e) => s + e.qty * e.price, 0) * factor;
  const parts = [
    ["Material", materials, "#b8f46c"],
    ["Máquina", hours * q.printer.hour, "#a48cff"],
    ["Electricidad", ((hours * q.printer.power) / 1000) * q.energy, "#60c6f6"],
    ["Mano de obra", (q.manual / 60) * q.labor * factor, "#ffb45f"],
    ["Componentes", sum("Componente"), "#fc85ad"],
    ["Empaque", sum("Empaque"), "#51d8b4"],
  ];
  const subtotal = parts.reduce((total, p) => total + p[1], 0);
  parts.push(["Gastos indirectos", (subtotal * q.overhead) / 100, "#9aa3b1"]);
  const cost = round(subtotal * (1 + q.overhead / 100));
  const taxFactor = 1 + q.tax / 100;
  // Quote whole cents per piece so invoice lines add up to the displayed total.
  const target =
    (cost / count / (1 - Math.min(num(q.margin), 99) / 100)) * taxFactor;
  const minimum =
    Math.ceil((Math.round(cost * 100) * taxFactor) / count - 1e-9) / 100;
  const suggested = Math.max(minimum, round(target));
  const unit = q.fixed === null ? suggested : round(num(q.fixed));
  const price = round(unit * count);
  const net = round(price / taxFactor);
  const profit = round(net - cost);
  return {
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
