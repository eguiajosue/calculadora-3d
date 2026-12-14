import React from "react";
import {
  Cube,
  Drop,
  Package,
  Clock,
  SlidersHorizontal,
  CaretDown,
  Stack,
  FolderSimple,
  Cylinder as Spool,
  CheckCircle,
  Info,
} from "@phosphor-icons/react";
import { Title, Field, Select, Segment, Rates, Remove, Add } from "./ui";
import { profile, num } from "./model";

function BatchInput({ q, change }) {
  const count = Math.max(1, num(q.count));
  const pieces =
    count === 1 ? "1 pieza" : count.toLocaleString("es-MX") + " piezas";
  const unit = q.tech === "FDM" ? "g" : "ml";
  const material = q.materials.reduce((sum, m) => sum + num(m.amount), 0);
  const amount = material || 100;
  const perPiece = q.perPiece ? amount : amount / count;
  const total = q.perPiece ? amount * count : amount;
  const quantity = (n) =>
    n.toLocaleString("es-MX", { maximumSignificantDigits: 6 }) + " " + unit;
  return (
    <div className="batch-input">
      <div className="batch">
        <Field
          label="Cantidad de piezas"
          integer
          min={1}
          max={100000}
          value={q.count}
          on={(count) => change({ count })}
        />
        <div className="mode" role="group" aria-labelledby="scope">
          <span id="scope">¿A qué corresponden tus datos?</span>
          <div className="choices">
            {[
              [false, "Lote completo", Stack],
              [true, "Por pieza", Cube],
            ].map(([value, label, Icon]) => (
              <button
                key={label}
                aria-pressed={q.perPiece === value}
                onClick={() => change({ perPiece: value })}
              >
                <Icon size={20} weight="duotone" />
                {label}
                {q.perPiece === value && (
                  <CheckCircle weight="fill" size={16} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="scope-help" aria-live="polite">
        <Info size={18} />
        <div>
          {q.perPiece ? (
            <>
              Indica el material, los tiempos y los artículos de{" "}
              <b>una pieza</b>. Se multiplican por{" "}
              {count.toLocaleString("es-MX")}.
            </>
          ) : (
            <>
              Indica el material, los tiempos y los artículos de{" "}
              <b>todo el lote</b>. El costo se divide entre {pieces}.
            </>
          )}
          <div className="example">
            {!material && "Ejemplo · "}
            {q.perPiece ? (
              <>
                {quantity(perPiece)} por pieza × {count.toLocaleString("es-MX")}{" "}
                = {quantity(total)} en total
              </>
            ) : (
              <>
                {quantity(total)} en total ÷ {pieces}{" "}
                {Number(perPiece.toPrecision(6)) === perPiece ? "=" : "≈"}{" "}
                {quantity(perPiece)} por pieza
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Production({ q, change, db }) {
  const fdm = q.tech === "FDM";
  const scope = q.batch && (
    <span className="scope-tag" key={String(q.perPiece)}>
      {q.perPiece ? "Por pieza" : "Lote completo"}
    </span>
  );
  const materials = db.materials.filter((m) => m.tech === q.tech);
  const printers = db.printers.filter((p) => p.tech === q.tech);
  const set = (k) => ({ value: q[k], on: (v) => change({ [k]: v }) });
  function switchTech(tech) {
    if (tech === q.tech) return;
    const initial = profile(db, tech, "materials");
    const next = q.alternate ?? {
      printer: profile(db, tech, "printers"),
      materials: [{ ...initial, amount: "" }],
    };
    change({
      tech,
      ...next,
      alternate: { printer: q.printer, materials: q.materials },
    });
  }
  function actions(key, i) {
    const items = q[key];
    const update = (delta) =>
      change({
        [key]: items.map((item, j) => (i === j ? { ...item, ...delta } : item)),
      });
    return {
      update,
      attr: (k) => ({ value: items[i][k], on: (v) => update({ [k]: v }) }),
      remove: () => change({ [key]: items.filter((_, j) => j !== i) }),
    };
  }
  return (
    <div className="column">
      <section className="project">
        <Title
          icon={FolderSimple}
          side={
            <Segment
              selected={q.tech}
              items={[
                ["FDM", "Filamento FDM", Cube],
                ["Resina", "Resina", Drop],
              ]}
              on={switchTech}
            />
          }
        >
          Proyecto
        </Title>
        <div className="projectrow">
          <Field
            label="Nombre del proyecto"
            type="text"
            placeholder="Ej. Soporte para celular"
            {...set("name")}
          />
          <div className="mode">
            <span>Modo de producción</span>
            <Segment
              items={[
                [false, "Pieza", Cube],
                [true, "Lote", Stack],
              ]}
              selected={q.batch}
              on={(batch) => change({ batch })}
            />
          </div>
        </div>
        {q.batch && <BatchInput q={q} change={change} />}
      </section>
      <section className="material">
        <Title icon={Spool} side={scope}>
          Material
        </Title>
        {q.materials.map((m, i) => {
          const { update, attr, remove } = actions("materials", i);
          return (
            <div className="triple" key={i}>
              <Select
                label={fdm ? "Perfil de filamento" : "Perfil de resina"}
                options={materials.map((m) => m.name)}
                value={m.name}
                color={m.color}
                on={(name) => update(materials.find((p) => p.name === name))}
              />
              <Field
                label={fdm ? "Precio / kg" : "Precio / litro"}
                prefix="$"
                unit="MXN"
                {...attr("rate")}
              />
              <Field
                label="Material utilizado"
                unit={fdm ? "g" : "ml"}
                {...attr("amount")}
              />
              {q.materials.length > 1 && <Remove on={remove} />}
            </div>
          );
        })}
        <Add
          on={() =>
            change({
              materials: [
                ...q.materials,
                {
                  ...(materials.find(
                    (m) => !q.materials.some((a) => a.name === m.name),
                  ) ?? materials[0]),
                  amount: "",
                },
              ],
            })
          }
        >
          Agregar material
        </Add>
      </section>
      <section className="time">
        <Title icon={Clock} side={scope}>
          Impresión y mano de obra
        </Title>
        <div className="triple">
          <Select
            label="Perfil de impresora"
            options={printers.map((m) => m.name)}
            value={q.printer.name}
            on={(name) =>
              change({ printer: printers.find((p) => p.name === name) })
            }
          />
          <div className="duration">
            <span>Tiempo de impresión</span>
            <div>
              <Field
                label={<span className="sr">Horas</span>}
                unit="h"
                integer
                {...set("hours")}
              />
              <Field
                label={<span className="sr">Minutos de impresión</span>}
                unit="min"
                integer
                max={59}
                {...set("minutes")}
              />
            </div>
          </div>
          <Field label="Mano de obra" unit="min" {...set("manual")} />
        </div>
      </section>
      <section className="extras">
        <Title icon={Package} side={scope}>
          Componentes y empaque
        </Title>
        {q.extras.map((e, i) => {
          const { attr, remove } = actions("extras", i);
          return (
            <div className="extra" key={i}>
              <Select
                label="Tipo"
                options={["Componente", "Empaque"]}
                {...attr("type")}
              />
              <Field
                label="Artículo"
                type="text"
                placeholder="Ej. Tornillo"
                {...attr("name")}
              />
              <Field label="Cantidad" {...attr("qty")} />
              <Field label="Precio unitario" prefix="$" {...attr("price")} />
              <Remove on={remove} />
            </div>
          );
        })}
        <Add
          on={() =>
            change({
              extras: [
                ...q.extras,
                { name: "", type: "Componente", qty: 1, price: "" },
              ],
            })
          }
        >
          Agregar artículo
        </Add>
      </section>
      <section className="advanced">
        <details>
          <summary>
            <SlidersHorizontal size={21} />
            Ajustes de producción
            <CaretDown size={16} />
          </summary>
          <p>
            Estos cambios se aplican solo a esta cotización. Para guardar
            tarifas predeterminadas, usa Datos fijos.
          </p>
          <Rates q={q} change={change} />
          <p>
            Los gastos indirectos se calculan sobre todos los costos directos.
            El uso de máquina excluye la electricidad.
          </p>
        </details>
      </section>
    </div>
  );
}
