import { extraRates, defaults } from "./model.js";
const validNumber = (v, max = 9999999) =>
  (typeof v === "string" || typeof v === "number") &&
  Number.isFinite(+v) &&
  +v >= 0 &&
  +v <= max;
function readProfiles(items, isMaterial) {
  if (!Array.isArray(items) || !items.length) throw Error();
  const profiles = items.map((p) => {
    const { name, tech } = p;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 100 ||
      !["FDM", "Resina"].includes(tech)
    )
      throw Error();
    if (isMaterial) {
      if (!validNumber(p.rate) || !/^#[0-9a-f]{6}$/i.test(p.color))
        throw Error();
      return { name, tech, rate: +p.rate, color: String(p.color) };
    }
    if (!validNumber(p.power) || !validNumber(p.hour)) throw Error();
    return { name, tech, power: +p.power, hour: +p.hour };
  });
  if (new Set(profiles.map((x) => x.tech)).size !== 2) throw Error();
  return profiles;
}
export function parseSettings(json) {
  const d = { ...extraRates, ...JSON.parse(json) };
  if (d.version !== "capa3d-1") throw Error();
  const result = {};
  for (const key of ["markup", "feeWithTax"]) {
    if (key in d && typeof d[key] !== "boolean") throw Error();
    result[key] = d[key] ?? defaults[key];
  }
  for (const [key, max] of Object.entries({
    energy: 9999999,
    packing: 9999999,
    laborMinutes: 9999999,
    failure: 100,
    waste: 9999999,
    commission: 99,
    labor: 9999999,
    overhead: 100,
    margin: 99,
    tax: 100,
  })) {
    if (!validNumber(d[key], max)) throw Error();
    result[key] = +d[key];
  }
  return {
    ...result,
    materials: readProfiles(d.materials, true),
    printers: readProfiles(d.printers, false),
  };
}
export function downloadSettings(db) {
  const link = document.createElement("a");
  const file = new Blob(
    [JSON.stringify({ ...db, version: "capa3d-1" }, null, 2)],
    { type: "application/json" },
  );
  link.href = URL.createObjectURL(file);
  link.download = "Capa3D-datos-fijos.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
