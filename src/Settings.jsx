import React, { useState } from "react";
import {
  FloppyDisk,
  UploadSimple,
  DownloadSimple,
} from "@phosphor-icons/react";
import { parseSettings, downloadSettings } from "./backup";
import { Modal, Field, Segment, Select, Add, Remove, Rates } from "./ui";
export default function Settings({ db, close, commit, warning }) {
  const [d, setD] = useState(db);
  const [tab, setTab] = useState("rates");
  const [apply, setApply] = useState(true);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (file.size > 1000000) throw Error();
      const data = parseSettings(await file.text());
      setD(data);
      setLoaded(true);
      setError("");
    } catch {
      setLoaded(false);
      setError("Elige un respaldo válido de datos fijos de Capa3D.");
    }
  }
  const mat = tab === "materials";
  function edit(delta) {
    setError("");
    setD({ ...d, ...delta });
  }
  function submit(e) {
    e.preventDefault();
    for (const key of ["materials", "printers"]) {
      const label = key === "materials" ? "material" : "impresora";
      for (const tech of ["FDM", "Resina"]) {
        const matches = d[key].filter((p) => p.tech === tech);
        const names = matches.map((m) => m.name.trim().toLowerCase());
        if (
          matches.length === 0 ||
          names.includes("") ||
          new Set(names).size !== names.length
        ) {
          setTab(key);
          setError(
            "Mantén al menos un perfil de " +
              label +
              " para " +
              tech +
              " y usa nombres únicos y no vacíos.",
          );
          return;
        }
      }
    }
    commit(d, apply);
  }
  return (
    <Modal title="Datos fijos" close={close}>
      <form onSubmit={submit}>
        <Segment
          items={[
            ["rates", "Tarifas"],
            ["materials", "Materiales"],
            ["printers", "Impresoras"],
          ]}
          selected={tab}
          on={setTab}
        />
        {tab === "rates" ? (
          <>
            <p>
              Tarifas en MXN para nuevas cotizaciones. Ajusta los valores de
              ejemplo a los costos de tu taller.
            </p>
            <Rates q={d} change={edit} settings />
            <p>
              El tiempo de trabajo incluye preparación, retiro y acabado. Si el
              laminador incluye las purgas y los soportes, usa 0 % de material
              extra. La reserva por fallos y los gastos indirectos se aplican
              sobre los costos directos.
            </p>
            <div className="backups">
              <button type="button" onClick={() => downloadSettings(d)}>
                <DownloadSimple size={16} />
                Exportar datos
              </button>
              <button
                type="button"
                onClick={() => document.getElementById("file").click()}
              >
                <UploadSimple size={16} />
                Importar datos
              </button>
              <input
                id="file"
                type="file"
                hidden
                accept=".json"
                onChange={upload}
              />
            </div>
            <p>
              El respaldo incluye tarifas y perfiles. El historial permanece en
              este navegador.
            </p>
            {loaded && (
              <p className="green">
                Respaldo cargado. Revisa los datos y guarda para aplicarlos.
              </p>
            )}
          </>
        ) : (
          <>
            <p>
              {mat
                ? "El precio se expresa en MXN por kilogramo de filamento o por litro de resina."
                : "El desgaste por hora cubre boquillas, placas y amortización. La potencia promedio en watts se usa para calcular la electricidad."}{" "}
              El primer perfil de cada tipo será el predeterminado.
            </p>
            {d[tab].map((m, i) => {
              const update = (delta) =>
                edit({
                  [tab]: d[tab].map((row, j) =>
                    j === i ? { ...row, ...delta } : row,
                  ),
                });
              const attr = (k) => ({
                value: m[k],
                on: (v) => update({ [k]: v }),
              });
              return (
                <div key={i} className="profile">
                  <div className="between">
                    <strong>
                      {mat ? "Material" : "Impresora"} {i + 1}
                    </strong>
                    <Remove
                      on={() =>
                        edit({ [tab]: d[tab].filter((_, j) => j !== i) })
                      }
                    />
                  </div>
                  <div className="pair">
                    <Field
                      type="text"
                      label="Nombre"
                      placeholder="Nombre del perfil"
                      {...attr("name")}
                    />
                    <Select
                      label="Tecnología"
                      options={["FDM", "Resina"]}
                      {...attr("tech")}
                    />
                    {mat ? (
                      <>
                        <Field
                          label={
                            m.tech === "FDM" ? "Precio / kg" : "Precio / litro"
                          }
                          prefix="$"
                          {...attr("rate")}
                        />
                        <label>
                          Color
                          <input
                            type="color"
                            value={m.color}
                            onChange={(e) => update({ color: e.target.value })}
                          />
                        </label>
                      </>
                    ) : (
                      <>
                        <Field
                          label="Desgaste de máquina"
                          prefix="$"
                          unit="/ h"
                          {...attr("hour")}
                        />
                        <Field
                          label="Potencia promedio"
                          unit="W"
                          {...attr("power")}
                        />
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            <Add
              on={() =>
                edit({
                  [tab]: [
                    ...d[tab],
                    {
                      name: "",
                      tech: "FDM",
                      ...(mat
                        ? { rate: 0, color: "#93cfff" }
                        : { hour: 0, power: 0 }),
                    },
                  ],
                })
              }
            >
              Agregar {mat ? "material" : "impresora"}
            </Add>
          </>
        )}
        <div className="savearea">
          {warning}
          <label className="check">
            <input
              type="checkbox"
              checked={apply}
              onChange={(e) => setApply(e.target.checked)}
            />
            Aplicar tarifas, margen y perfiles a la cotización actual
          </label>
          {error && <p className="red">{error}</p>}
          <button className="primary" type="submit">
            <FloppyDisk size={18} />
            Guardar datos fijos
          </button>
        </div>
      </form>
    </Modal>
  );
}
