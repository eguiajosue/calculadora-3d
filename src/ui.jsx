import React, { useId } from "react";
import { Trash2, Plus, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
} from "@/components/ui/dialog";
import {
  Select as SelectRoot,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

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
  const id = useId();
  return (
    <div className="control">
      <Label htmlFor={id}>{label}</Label>
      <span className="field">
        {prefix && <span>{prefix}</span>}
        <Input
          id={id}
          className={cn(
            "h-10",
            prefix && "pl-7",
            unit && "pr-10",
            unit?.length >= 3 && "pr-12",
          )}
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
    </div>
  );
}

export function Select({ label, value, on, options, color }) {
  const id = useId();
  const items = options.includes(value) ? options : [value, ...options];
  return (
    <div className="control">
      <Label htmlFor={id}>{label}</Label>
      <SelectRoot value={value} onValueChange={on}>
        <SelectTrigger
          className="w-full min-w-0 data-[size=default]:h-10"
          id={id}
        >
          {color && <Circle className="size-3.5" fill={color} stroke={color} />}
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          {items.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </SelectRoot>
    </div>
  );
}

export function Segment({ items, selected, on }) {
  return (
    <div className="segment" role="group">
      {items.map(([key, name, Icon]) => (
        <Button
          key={String(key)}
          type="button"
          size="sm"
          variant="ghost"
          aria-pressed={selected === key}
          onClick={() => on(key)}
        >
          {Icon && <Icon />}
          {name}
        </Button>
      ))}
    </div>
  );
}
export function Title({ icon: Icon, children, side }) {
  return (
    <div className="heading">
      <CardTitle
        role="heading"
        aria-level={2}
        className="flex items-center gap-2.5 text-base tracking-tight"
      >
        <Icon className="size-5 text-primary" />
        {children}
      </CardTitle>
      {side}
    </div>
  );
}
export function Modal({ title, children, close }) {
  const [opener] = React.useState(() => document.activeElement);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener?.focus({ preventScroll: true });
        }}
        className="sheet max-h-[90dvh] overflow-y-auto bg-card p-5 sm:p-6"
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function Remove({ on }) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant="ghost"
      aria-label="Eliminar"
      title="Eliminar"
      className="remove text-muted-foreground hover:text-destructive"
      onClick={on}
    >
      <Trash2 />
    </Button>
  );
}
export function Add({ children, on }) {
  return (
    <Button
      type="button"
      variant="outline"
      className="add w-full border-dashed text-sm"
      onClick={on}
    >
      <Plus className="text-primary" />
      {children}
    </Button>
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
