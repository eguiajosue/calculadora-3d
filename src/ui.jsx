import React, { useEffect, useRef } from "react";
import { CaretDown, Trash, X, Plus, Circle } from "@phosphor-icons/react";

export function Field({
  label,
  value,
  on,
  unit,
  prefix,
  type = "number",
  max = 9999999,
  min = 0,
  integer = false,
  placeholder,
  required = false,
}) {
  return (
    <label>
      {label}
      <span className="field">
        {prefix && <span>{prefix}</span>}
        <input
          type={type}
          value={value}
          min={min}
          max={max}
          maxLength={100}
          required={required}
          placeholder={placeholder ?? "0"}
          step={integer ? 1 : "any"}
          inputMode={type === "text" ? "text" : integer ? "numeric" : "decimal"}
          onChange={(e) => {
            let v = e.target.value;
            if (type === "number" && v !== "") {
              const limited = Math.min(
                max,
                Math.max(0, integer ? Math.floor(+v) : +v),
              );
              if (limited !== Number(v)) v = String(limited);
            }
            on(v);
          }}
          onBlur={() => {
            if (type === "number" && min > 0 && Number(value) < min) on(min);
          }}
        />
        {unit && <span>{unit}</span>}
      </span>
    </label>
  );
}
export function Select({ label, value, on, options, color }) {
  const items = options.includes(value) ? options : [value, ...options];
  return (
    <label>
      {label}
      <span className="field">
        {color && <Circle weight="fill" size={17} color={color} />}
        <select value={value} onChange={(e) => on(e.target.value)}>
          {items.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <CaretDown className="arrow" size={14} />
      </span>
    </label>
  );
}
export function Segment({ items, selected, on }) {
  return (
    <div className="segment">
      {items.map(([key, name, Icon]) => (
        <button
          type="button"
          aria-pressed={selected === key}
          key={String(key)}
          onClick={() => on(key)}
        >
          {Icon && <Icon size={17} />}
          {name}
        </button>
      ))}
    </div>
  );
}
export function Title({ icon: Icon, children, side }) {
  return (
    <div className="heading">
      <h2>
        <Icon size={21} weight="duotone" />
        {children}
      </h2>
      {side}
    </div>
  );
}
export function Modal({ title, children, close }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="sheet">
        <div className="heading">
          <h2>{title}</h2>
          <button type="button" aria-label="Cerrar" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Remove({ on }) {
  return (
    <button
      type="button"
      aria-label="Eliminar"
      title="Eliminar"
      className="remove"
      onClick={on}
    >
      <Trash size={18} />
    </button>
  );
}
export function Add({ children, on }) {
  return (
    <button type="button" className="add" onClick={on}>
      <Plus size={16} weight="bold" />
      {children}
    </button>
  );
}
export function Rates({ q, change, settings }) {
  const attrs = (k) => ({ value: q[k] ?? 0, on: (v) => change({ [k]: v }) });
  return (
    <div className="pair rates">
      <Field
        label="Electricidad"
        prefix="$"
        unit="/ kWh"
        {...attrs("energy")}
      />
      <Field label="Mano de obra" prefix="$" unit="/ h" {...attrs("labor")} />
      <Field label="Trabajo por pieza" unit="min" {...attrs("laborMinutes")} />
      <Field
        label="Empaque por pieza"
        prefix="$"
        unit="MXN"
        {...attrs("packing")}
      />
      {settings && (
        <Field label="Purgas y soportes (FDM)" unit="%" {...attrs("waste")} />
      )}
      <Field
        label="Reserva por fallos"
        unit="%"
        max={100}
        {...attrs("failure")}
      />
      <Field
        label="Gastos indirectos"
        unit="%"
        max={100}
        {...attrs("overhead")}
      />
      <Field label="IVA" unit="%" max={100} {...attrs("tax")} />
      <Field
        label="Comisión de venta"
        unit="%"
        max={99}
        {...attrs("commission")}
      />
      {Number(q.commission) > 0 && (
        <div className="mode rate-choice">
          <span>Calcular comisión sobre el importe</span>
          <Segment
            selected={!!q.feeWithTax}
            items={[
              [true, "Con IVA"],
              [false, "Sin IVA"],
            ]}
            on={(feeWithTax) => change({ feeWithTax })}
          />
        </div>
      )}
      {settings ? (
        <Field
          label="Ganancia objetivo"
          unit="%"
          max={99}
          {...attrs("margin")}
        />
      ) : (
        <>
          <Field
            label="Potencia promedio"
            unit="W"
            value={q.printer.power}
            on={(v) => change({ printer: { ...q.printer, power: v } })}
          />
          <Field
            label="Desgaste de máquina"
            prefix="$"
            unit="/ h"
            value={q.printer.hour}
            on={(v) => change({ printer: { ...q.printer, hour: v } })}
          />
        </>
      )}
      <div className="mode rate-choice">
        <span>Calcular la ganancia como porcentaje de</span>
        <Segment
          selected={!!q.markup}
          items={[
            [true, "Costo total"],
            [false, "Venta sin IVA"],
          ]}
          on={(markup) => change({ markup })}
        />
      </div>
    </div>
  );
}
