import React from "react";
import {
  Box as Cube,
  Droplet as Drop,
  Package,
  Clock,
  SlidersHorizontal,
  ChevronDown as CaretDown,
  Layers as Stack,
  Folder as FolderSimple,
  Disc3 as Spool,
  CheckCircle,
  Info,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { Title, Field, Select, Segment, Rates, Remove, Add } from "./ui";
import { profile, num, wasteAmount, defaultMinutes } from "./model";

function BatchInput({ q, change }) {
  const count = Math.max(1, num(q.count));
  const pieces =
    count === 1 ? "1 pieza" : count.toLocaleString("es-MX") + " piezas";
  const unit = q.tech === "FDM" ? "g" : "ml";
  const material = q.materials.reduce(
    (sum, m) => sum + num(m.amount) + wasteAmount(q, m),
    0,
  );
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
              <Button
                variant="outline"
                key={label}
                aria-pressed={q.perPiece === value}
                onClick={() => change({ perPiece: value })}
              >
                <Icon size={20} />
                {label}
                {q.perPiece === value && <CheckCircle size={16} />}
              </Button>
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
    <Badge variant="secondary" className="scope-tag" key={String(q.perPiece)}>
      {q.perPiece ? "Por pieza" : "Lote completo"}
    </Badge>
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
      <Card className="panel project">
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
      </Card>
      <Card className="panel material">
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
        {fdm && (
          <Collapsible
            className="waste"

            defaultOpen={!!q.exactWaste || num(q.waste) > 0}
          >
            <CollapsibleTrigger>
              Purgas y soportes <CaretDown size={16} />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <p>
                Si el laminador ya los incluye en el peso, deja el extra en
                cero.
              </p>
              <Segment
                selected={!!q.exactWaste}
                items={[
                  [false, "Porcentaje extra"],
                  [true, "Gramos extra"],
                ]}
                on={(exactWaste) => change({ exactWaste })}
              />
              <div className="pair">
                {q.exactWaste ? (
                  q.materials.map((m, i) => (
                    <Field
                      key={i}
                      label={m.name + " · " + (i + 1)}
                      unit="g"
                      value={m.extraGrams ?? ""}
                      on={(extraGrams) =>
                        actions("materials", i).update({ extraGrams })
                      }
                    />
                  ))
                ) : (
                  <Field
                    label="Extra sobre el peso"
                    unit="%"
                    value={q.waste ?? 0}
                    on={(waste) => change({ waste })}
                  />
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}
      </Card>
      <Card className="panel time">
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
              <Field label="Horas" unit="h" integer {...set("hours")} />
              <Field
                label="Minutos de impresión"
                unit="min"
                integer
                max={59}
                {...set("minutes")}
              />
            </div>
          </div>
          <Field
            label="Mano de obra"
            unit="min"
            placeholder={String(defaultMinutes(q))}
            {...set("manual")}
          />
        </div>
        {num(q.laborMinutes) > 0 && (
          <p>
            Con el campo vacío se usan {defaultMinutes(q)} min para preparación,
            retiro y acabado. Escribe 0 para excluirlos.
          </p>
        )}
      </Card>
      <Card className="panel extras">
        <Title icon={Package} side={scope}>
          Componentes y empaque
        </Title>
        {num(q.packing) > 0 && (
          <p>
            Ya se incluyen ${q.packing} de empaque por pieza. Agrega aquí solo
            los artículos adicionales.
          </p>
        )}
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
      </Card>
      <Card className="panel advanced">
        <Collapsible>
          <CollapsibleTrigger>
            <SlidersHorizontal size={21} />
            Ajustes de producción
            <CaretDown size={16} />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <p>
              Estos cambios se aplican solo a esta cotización. Para guardar
              tarifas predeterminadas, usa Datos fijos.
            </p>
            <Rates q={q} change={change} />
            <p>
              La reserva por fallos y los gastos indirectos se calculan sobre
              los costos directos. El desgaste cubre boquillas, placas y
              amortización.
            </p>
          </CollapsibleContent>
        </Collapsible>
      </Card>
    </div>
  );
}
