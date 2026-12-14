import React, { useRef, useEffect } from "react";
import {
  Tag,
  Star,
  Zap as Lightning,
  Crown,
  Save as FloppyDisk,
  Printer,
  ChartPie as ChartDonut,
  Pencil as PencilSimple,
  Circle,
  RotateCcw as ArrowCounterClockwise,
  Box as Cube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
    <Card className="panel breakdown">
      <Title icon={ChartDonut}>Desglose de costos</Title>
      <div className="costs">
        <div className="cost-ring">
          <canvas ref={ref} aria-label="Distribución de costos" />
          <div>
            Costo total<strong>{money(a.cost)}</strong>
          </div>
        </div>
        <div className="legend">
          {a.parts.map(([name, v, color]) => (
            <div key={name}>
              <Circle size={10} color={color} fill={color} />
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
    </Card>
  );
}
export default function Quote({ q, change, a, save, print, appearance }) {
  const fixed = q.fixed !== null;
  return (
    <div className="column">
      <Card className="panel quote">
        <div className="summary">
          <Layers count={a.count} appearance={appearance} />
          <div className="price">
            <div className="eyebrow">
              {q.batch ? "Precio total del lote" : "Precio de venta"}
            </div>
            <div className="amount" aria-live="polite">
              <b key={a.price}>{a.invalid ? "—" : money(a.price)}</b>{" "}
              <Badge variant="outline" className="currency">
                MXN
              </Badge>
            </div>
            <div className="tax">
              Incluye {money(a.tax)} de IVA ({num(q.tax)}%)
            </div>
          </div>
          {q.batch && (
            <div className="unit-price" aria-live="polite">
              <Cube size={24} />
              <div>
                Precio unitario
                <small>
                  {a.count.toLocaleString("es-MX")}{" "}
                  {a.count === 1 ? "pieza" : "piezas"} en el lote
                </small>
              </div>
              <b key={a.unit}>{a.invalid ? "—" : money(a.unit)}</b>
            </div>
          )}
          <div className="metrics">
            <div>
              Costo total<strong>{money(a.cost)}</strong>
            </div>
            <div>
              Ganancia
              <strong className={a.profit < 0 ? "red" : "green"}>
                {a.invalid ? "—" : money(a.profit)}
              </strong>
            </div>
            {!q.batch && (
              <div>
                Precio unitario
                <strong>{a.invalid ? "—" : money(a.unit)}</strong>
              </div>
            )}
          </div>
          {a.invalid ? (
            <p className="red" role="alert">
              Revisa la comisión y la ganancia objetivo. Juntas consumen el 100
              % o más de la venta sin IVA.
            </p>
          ) : (
            num(q.commission) > 0 && (
              <div className="between fee">
                <span>
                  Comisión de venta ({num(q.commission)} %{" "}
                  {q.feeWithTax ? "con IVA" : "sin IVA"})
                </span>
                <strong>{money(a.commission)}</strong>
              </div>
            )
          )}
        </div>
        <div className="margin">
          <div className="between">
            <h3>{q.markup ? "Ganancia sobre costo" : "Margen sobre venta"}</h3>
            <Button
              variant="ghost"
              size="sm"
              className="fix"
              onClick={() => change({ fixed: fixed ? null : (a.unit ?? "") })}
            >
              {fixed ? <ArrowCounterClockwise /> : <PencilSimple />}
              {fixed ? "Usar sugerencia" : "Fijar precio"}
            </Button>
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
                {a.profit < 0 ? "Esta venta genera una pérdida. " : ""}Margen
                sobre venta sin IVA de {a.margin.toFixed(1)}%.
                {a.suggested !== null &&
                  " Precio sugerido por pieza de " + money(a.suggested) + "."}
              </p>
            </div>
          ) : (
            <>
              <div className="presets">
                {options.map(([name, v, Icon]) => (
                  <Button
                    variant="outline"
                    key={name}
                    aria-pressed={num(q.margin) === v}
                    onClick={() => change({ margin: v })}
                  >
                    <Icon size={20} />
                    <b>{v}%</b>
                    <span>{name}</span>
                  </Button>
                ))}
              </div>
              <div className="between custom">
                {q.markup ? "Ganancia personalizada" : "Margen personalizado"}
                <label>
                  <Input
                    aria-label={
                      q.markup
                        ? "Ganancia personalizada"
                        : "Margen personalizado"
                    }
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
                  <span>%</span>
                </label>
              </div>
              <Slider
                aria-label="Ajustar margen"
                min={0}
                max={99}
                value={[num(q.margin)]}
                onValueChange={([margin]) => change({ margin })}
                className="mt-3 h-5"
              />
            </>
          )}
          <div className="buttons">
            <Button
              size="lg"
              disabled={a.invalid}
              className="primary"
              onClick={save}
            >
              <FloppyDisk size={19} />
              Guardar cotización
            </Button>
            <Button
              variant="outline"
              size="icon-lg"
              title="Imprimir o guardar PDF"
              disabled={a.invalid}
              aria-label="Imprimir o guardar PDF"

              onClick={print}
            >
              <Printer size={20} />
            </Button>
          </div>
        </div>
      </Card>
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
