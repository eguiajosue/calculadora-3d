import React, { useRef, useEffect } from "react";
import {
  Tag,
  Star,
  Lightning,
  Crown,
  FloppyDisk,
  Printer,
  ChartDonut,
  PencilSimple,
  Circle,
  ArrowCounterClockwise,
  Cube,
} from "@phosphor-icons/react";
import { Chart, DoughnutController, ArcElement } from "chart.js";
import { Title, Field } from "./ui";
import { format as money, num } from "./model";
import Layers from "./Layers";
Chart.register(DoughnutController, ArcElement);
const options = [
  ["Competitivo", 25, Lightning],
  ["Estándar", 40, Star],
  ["Premium", 60, Tag],
  ["Lujo", 80, Crown],
];
function Breakdown({ a, appearance }) {
  const ref = useRef();
  useEffect(() => {
    const chart = new Chart(ref.current, {
      type: "doughnut",
      data: {
        datasets: [
          {
            data: a.cost ? a.parts.map((p) => p[1]) : [1],
            backgroundColor: a.cost
              ? a.parts.map((p) => p[2])
              : [appearance.theme === "light" ? "#e4e7eb" : "#333538"],
            borderWidth: 0,
            spacing: a.cost ? 2 : 0,
          },
        ],
      },
      options: { events: [], animation: false, cutout: "82%" },
    });
    return () => chart.destroy();
  }, [a, appearance]);
  return (
    <section className="breakdown">
      <Title icon={ChartDonut}>Desglose de costos</Title>
      <div className="costs">
        <div className="ring">
          <canvas ref={ref} aria-label="Distribución de costos" />
          <div>
            Costo total<strong>{money(a.cost)}</strong>
          </div>
        </div>
        <div className="legend">
          {a.parts.map(([name, v, color]) => (
            <div key={name}>
              <Circle size={10} color={color} weight="fill" />
              {name}
              <b>{money(v)}</b>
              <span>{a.cost ? Math.round((100 * v) / a.cost) : 0}%</span>
            </div>
          ))}
        </div>
      </div>
      {a.count > 1 && (
        <div className="between breakdown-unit">
          Costo por pieza <strong>{money(a.cost / a.count)}</strong>
        </div>
      )}
    </section>
  );
}
export default function Quote({ q, change, a, save, print, appearance }) {
  const fixed = q.fixed !== null;
  return (
    <div className="column">
      <section className="quote">
        <div className="summary">
          <Layers count={a.count} appearance={appearance} />
          <div className="price">
            <div className="eyebrow">
              {q.batch ? "Precio total del lote" : "Precio de venta"}
            </div>
            <div className="amount" aria-live="polite">
              <b key={a.price}>{money(a.price)}</b> <span>MXN</span>
            </div>
            <div className="tax">
              Incluye {money(a.tax)} de IVA ({num(q.tax)}%)
            </div>
          </div>
          {q.batch && (
            <div className="unit-price" aria-live="polite">
              <Cube size={24} weight="duotone" />
              <div>
                Precio unitario
                <small>
                  {a.count.toLocaleString("es-MX")}{" "}
                  {a.count === 1 ? "pieza" : "piezas"} en el lote
                </small>
              </div>
              <b key={a.unit}>{money(a.unit)}</b>
            </div>
          )}
          <div className="metrics">
            <div>
              Costo total<strong>{money(a.cost)}</strong>
            </div>
            <div>
              Ganancia
              <strong className={a.profit < 0 ? "red" : "green"}>
                {money(a.profit)}
              </strong>
            </div>
            {!q.batch && (
              <div>
                Precio unitario<strong>{money(a.unit)}</strong>
              </div>
            )}
          </div>
        </div>
        <div className="margin">
          <div className="between">
            <h3>Margen de ganancia</h3>
            <button
              className="fix"
              onClick={() => change({ fixed: fixed ? null : a.unit })}
            >
              {fixed ? <ArrowCounterClockwise /> : <PencilSimple />}
              {fixed ? "Usar margen" : "Fijar precio"}
            </button>
          </div>
          {fixed ? (
            <div className="manual">
              <Field
                label="Precio por pieza con IVA"
                prefix="$"
                unit="MXN"
                value={q.fixed}
                on={(fixed) => change({ fixed })}
              />
              <p className={a.profit < 0 ? "red" : ""}>
                {a.profit < 0 ? "El precio es inferior al costo. " : ""}Margen
                real de {a.margin.toFixed(1)}%. Sugerido por pieza a{" "}
                {num(q.margin)}% de margen, {money(a.suggested)}.
              </p>
            </div>
          ) : (
            <>
              <div className="presets">
                {options.map(([name, v, Icon]) => (
                  <button
                    key={name}
                    aria-pressed={num(q.margin) === v}
                    onClick={() => change({ margin: v })}
                  >
                    <Icon weight="duotone" size={20} />
                    <b>{v}%</b>
                    <span>{name}</span>
                  </button>
                ))}
              </div>
              <div className="between custom">
                Margen personalizado
                <label>
                  <input
                    aria-label="Margen personalizado"
                    type="number"
                    min="0"
                    max="99"
                    step="any"
                    value={q.margin}
                    onChange={(e) =>
                      change({
                        margin:
                          e.target.value === ""
                            ? ""
                            : Math.min(99, Math.max(0, +e.target.value)),
                      })
                    }
                    onBlur={() => change({ margin: num(q.margin) })}
                  />
                  %
                </label>
              </div>
              <input
                className="slider"
                type="range"
                aria-label="Ajustar margen"
                min="0"
                max="99"
                value={num(q.margin)}
                onChange={(e) => change({ margin: +e.target.value })}
              />
            </>
          )}
          <div className="buttons">
            <button className="primary" onClick={save}>
              <FloppyDisk size={19} weight="bold" />
              Guardar cotización
            </button>
            <button
              title="Imprimir o guardar PDF"
              aria-label="Imprimir o guardar PDF"
              className="outline"
              onClick={print}
            >
              <Printer size={20} />
            </button>
          </div>
        </div>
      </section>
      <Breakdown a={a} appearance={appearance} />
    </div>
  );
}
export function Paper({ q, a }) {
  return (
    <article className="paper">
      <h1>Cotización de impresión 3D</h1>
      <p>{new Date().toLocaleDateString("es-MX", { dateStyle: "long" })}</p>
      <h2>{q.name || "Proyecto sin nombre"}</h2>
      <p>
        Impresión {q.tech} · {q.materials.map((m) => m.name).join(", ")}
      </p>
      {q.extras.some((e) => e.name) && (
        <p>
          Incluye{" "}
          {q.extras
            .filter((e) => e.name)
            .map((e) => e.name)
            .join(", ")}
        </p>
      )}
      {Object.entries({
        Piezas: a.count,
        "Precio unitario con IVA": money(a.unit),
        Subtotal: money(a.net),
        ["IVA (" + num(q.tax) + "%)"]: money(a.tax),
        "Total MXN": money(a.price),
      }).map(([k, v]) => (
        <div className="between" key={k}>
          {k}
          <strong>{v}</strong>
        </div>
      ))}
    </article>
  );
}
