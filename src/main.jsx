import React, { useState, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers as Stack,
  Calculator,
  History as ClockCounterClockwise,
  Settings2 as GearSix,
  Plus,
  ArrowDown,
  Download as DownloadSimple,
  Save as FloppyDisk,
  Palette,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import "@fontsource-variable/inter";
import "./style.css";
import { Appearance, useAppearance, initialAppearance } from "./Appearance";
import Production from "./Production";
import Quote, { Paper } from "./Quote";
import { Field, Modal, Remove } from "./ui";
import Settings from "./Settings";
import {
  calculate,
  defaults,
  blank,
  format,
  profile,
  rates,
  extraRates,
} from "./model";

function read(key, initial) {
  try {
    return JSON.parse(localStorage.getItem("capa3d:" + key)) ?? initial;
  } catch {
    return initial;
  }
}
function App() {
  const [appearance, setAppearance] = useState(() =>
    read("appearance", initialAppearance),
  );
  useAppearance(appearance);
  const [db, setDb] = useState(() => ({ ...defaults, ...read("db", {}) }));
  const [history, setHistory] = useState(() => read("history", []));
  const [q, setQ] = useState(() => ({
    ...extraRates,
    markup: db.markup,
    feeWithTax: db.feeWithTax,
    ...read("draft", blank(db)),
  }));
  const [modal, open] = useState(null);
  const [name, setName] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [storageError, setError] = useState(false);

  const a = useMemo(() => calculate(q), [q]);
  const close = () => open(null);
  const change = (delta) => setQ({ ...q, ...delta });
  function write(key, data) {
    try {
      localStorage.setItem("capa3d:" + key, JSON.stringify(data));
      return true;
    } catch {
      setError(true);
      return false;
    }
  }
  useEffect(() => {
    write("draft", q);
  }, [q]);
  function commit(data, apply) {
    if (!write("db", data)) return;
    setDb(data);
    if (apply) {
      function refresh(item, key) {
        const idx = db[key].findIndex(
          (p) => p.name === item.name && p.tech === q.tech,
        );
        return (
          data[key].find((p) => p.name === item.name && p.tech === q.tech) ??
          (data[key].length === db[key].length &&
          data[key][idx]?.tech === q.tech
            ? data[key][idx]
            : profile(data, q.tech, key))
        );
      }
      change({
        ...rates(data),
        alternate: null,
        printer: refresh(q.printer, "printers"),
        materials: q.materials.map((m) => ({
          ...m,
          ...refresh(m, "materials"),
        })),
      });
    }
    close();
    toast.success("Datos fijos guardados");
  }
  function load(item) {
    setQ({ ...extraRates, markup: false, feeWithTax: true, ...item });
    close();
    window.scrollTo({ top: 0 });
  }
  function save(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const snapshot = { ...q, name: name.trim() };
    const next = [{ q: snapshot, date: Date.now() }, ...history];
    if (!write("history", next)) return;
    setHistory(next);
    setQ(snapshot);
    close();
    toast.success("Cotización guardada en Historial");
  }
  function valid() {
    if (a.invalid) return false;
    if (q.batch && !(q.count >= 1)) {
      toast.error("Indica la cantidad de piezas.");
      return false;
    }
    if (!a.cost && !a.price) {
      toast.error("Agrega un costo o fija un precio antes de continuar.");
      return false;
    }
    return true;
  }
  const print = () => {
    if (valid()) window.print();
  };
  const warning = storageError && (
    <p className="red">
      No se pudo guardar. Revisa el espacio y los permisos de almacenamiento del
      navegador.
    </p>
  );
  return (
    <>
      <header>
        <div className="wrap">
          <div className="brand">
            <Stack size={34} />
            Capa<span>3D</span>
          </div>
          <nav>
            <Button
              variant="ghost"
              className="active"
              onClick={() => window.scrollTo({ top: 0 })}
            >
              <Calculator />
              Cotizador
            </Button>
            <Button variant="ghost" onClick={() => open("history")}>
              <ClockCounterClockwise />
              Historial
            </Button>
            <Button
              variant="ghost"
              className="appearance-trigger"
              onClick={() => open("appearance")}
            >
              <Palette />
              Apariencia
            </Button>
          </nav>
          <div className="head-actions">
            <Button variant="outline" onClick={() => open("settings")}>
              <GearSix />
              Datos fijos
            </Button>
            <Button
              className="new"
              aria-label="Nueva cotización"
              onClick={() => open("new")}
            >
              <Plus />
              Nueva cotización
            </Button>
          </div>
        </div>
      </header>
      {warning}
      <main className="wrap">
        <div className="entry">
          <Button
            className="mobile-price"
            onClick={() => document.querySelector(".quote").scrollIntoView()}
          >
            {q.batch ? (
              <>
                <span>
                  Total del lote<b>{a.invalid ? "—" : format(a.price)}</b>
                </span>
                <span>
                  Precio unitario<b>{a.invalid ? "—" : format(a.unit)}</b>
                </span>
              </>
            ) : (
              <>
                Ver cotización <b>{a.invalid ? "—" : format(a.price)}</b>
              </>
            )}
            <ArrowDown />
          </Button>
          <Production {...{ q, change, db }} />
        </div>
        <Quote
          {...{ q, a, change, print, appearance }}
          save={() => {
            if (valid()) {
              setName(q.name || "Cotización " + (history.length + 1));
              open("save");
            }
          }}
        />
      </main>
      <footer className="wrap">
        <span>Datos guardados en este navegador</span>
        {location.protocol !== "file:" && import.meta.env.PROD && (
          <Button variant="link" asChild>
            <a href="./Capa3D.html" download="Capa3D.html">
              <DownloadSimple size={16} />
              Descargar aplicación
            </a>
          </Button>
        )}
      </footer>
      {modal === "appearance" && (
        <Appearance
          appearance={appearance}
          close={close}
          update={(next) => {
            setAppearance(next);
            write("appearance", next);
          }}
        />
      )}
      {modal === "settings" && <Settings {...{ db, close, commit, warning }} />}
      {modal === "new" && (
        <Modal title="Nueva cotización" close={close}>
          <p>
            Se reemplazará el borrador actual. Tus datos fijos y las
            cotizaciones guardadas se conservarán.
          </p>
          <div className="buttons">
            <Button variant="outline" onClick={close}>
              Cancelar
            </Button>
            <Button className="primary" onClick={() => load(blank(db))}>
              Empezar de nuevo
            </Button>
          </div>
        </Modal>
      )}
      {modal === "save" && (
        <Modal title="Guardar cotización" close={close}>
          <form onSubmit={save}>
            <Field
              label="Nombre del proyecto"
              type="text"
              placeholder="Nombre"
              value={name}
              on={setName}
              required
            />
            <p>
              {a.count} {a.count === 1 ? "pieza" : "piezas"} · {format(a.price)}{" "}
              MXN en total. Se guardará una copia en el historial de este
              navegador.
            </p>
            {warning}
            <Button className="primary" type="submit" disabled={!name.trim()}>
              <FloppyDisk size={18} />
              Guardar en historial
            </Button>
          </form>
        </Modal>
      )}
      {modal === "history" && (
        <Modal title="Historial de cotizaciones" close={close}>
          <p>
            {history.length
              ? "Al abrir una cotización se reemplazará el borrador actual. Las copias guardadas conservarán sus tarifas originales."
              : "Todavía no tienes cotizaciones guardadas en este navegador."}
          </p>
          {history.map(({ q: item, date }, i) => {
            const quote = calculate(item);
            return (
              <div className="saved" key={date}>
                <Button variant="ghost" onClick={() => load(item)}>
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      {new Date(date).toLocaleDateString("es-MX")} · {item.tech}{" "}
                      · {quote.count} {quote.count === 1 ? "pieza" : "piezas"}
                    </small>
                  </div>
                  <b>{format(quote.price)}</b>
                </Button>
                <Remove on={() => setDeleting(i)} />
              </div>
            );
          })}
        </Modal>
      )}
      {deleting !== null && (
        <AlertDialog
          open
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar cotización?</AlertDialogTitle>
              <AlertDialogDescription>
                Se eliminará «{history[deleting]?.q.name}» del historial de este
                navegador.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => {
                  const next = history.filter((_, i) => i !== deleting);
                  if (write("history", next)) setHistory(next);
                }}
              >
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      <Toaster theme={appearance.theme} position="bottom-center" />
      <Paper {...{ q, a }} />
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
