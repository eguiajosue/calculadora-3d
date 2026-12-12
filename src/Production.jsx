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
} from "@phosphor-icons/react";
import { Title, Field, Select, Segment, Rates, Remove, Add } from "./ui";
import { profile } from "./model";

export default function Production({ q, change, db }) {
  const fdm = q.tech === "FDM";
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
        {q.batch && (
          <>
            <div className="batch">
              <Field
                label="Cantidad de piezas"
                integer
                min={1}
                max={100000}
                {...set("count")}
              />
              <div className="mode">
                <span>Ingresar datos</span>
                <Segment
                  items={[
                    [false, "Total del lote"],
                    [true, "Por pieza"],
                  ]}
                  selected={q.perPiece}
                  on={(perPiece) => change({ perPiece })}
                />
              </div>
            </div>
            <p>
              Ingresa material, tiempos y artículos{" "}
              {q.perPiece
                ? "para una pieza. Se multiplicarán por la cantidad de piezas."
                : "para todo el lote. Se dividirán para calcular el costo unitario."}
            </p>
          </>
        )}
      </section>
      <section className="material">
        <Title icon={Spool}>Material</Title>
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
        <Title icon={Clock}>Impresión y mano de obra</Title>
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
        <Title icon={Package}>Componentes y empaque</Title>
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
