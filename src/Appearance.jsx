import React, { useLayoutEffect } from "react";
import { Sun, Moon, Check, Pipette as Eyedropper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal, Segment } from "./ui";

const palette = [
  ["Lima", "#bafb72"],
  ["Menta", "#44dfbe"],
  ["Azul", "#64b6ff"],
  ["Violeta", "#b699ff"],
  ["Rosa", "#ff91c9"],
  ["Naranja", "#ffac62"],
];
export const initialAppearance = { theme: "dark", color: palette[0][1] };

function luminance(rgb) {
  const [r, g, b] = rgb.map((channel) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Maintain legible accent text on tinted panels and contrasting button labels.
function readableAccent(hex, light) {
  const base = hex
    .slice(1)
    .match(/../g)
    .map((h) => parseInt(h, 16));
  let rgb = base;
  for (let i = 1; i <= 40; i++) {
    const l = luminance(rgb);
    if (light ? l <= 0.124 : l >= 0.42) break;
    rgb = base.map((c) => Math.round(c + (((light ? 0 : 255) - c) * i) / 40));
  }
  return "rgb(" + rgb.join(",") + ")";
}

export function useAppearance({ theme, color }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme === "dark");
    root.style.setProperty(
      "--primary",
      readableAccent(color, theme === "light"),
    );
    document.querySelector('meta[name="theme-color"]').content =
      theme === "light" ? "#ffffff" : "#101113";
  }, [theme, color]);
}

export function Appearance({ appearance, update, close }) {
  return (
    <Modal title="Apariencia" close={close}>
      <div className="preferences">
        <h3>Tema</h3>
        <Segment
          items={[
            ["light", "Claro", Sun],
            ["dark", "Oscuro", Moon],
          ]}
          selected={appearance.theme}
          on={(theme) => update({ ...appearance, theme })}
        />
        <h3>Color de acento</h3>
        <div className="palette">
          {palette.map(([label, color]) => (
            <Button
              size="icon"
              variant="ghost"
              key={label}
              aria-label={label}
              title={label}
              style={{ backgroundColor: color }}
              aria-pressed={appearance.color === color}
              onClick={() => update({ ...appearance, color })}
            >
              {appearance.color === color && <Check size={18} />}
            </Button>
          ))}
        </div>
        <Label className="custom-color">
          <Eyedropper size={19} />
          Color personalizado
          <Input
            type="color"
            value={appearance.color}
            onChange={(e) => update({ ...appearance, color: e.target.value })}
          />
        </Label>
        <p>El tono se adapta al tema para mantener el contraste.</p>
        <Button className="primary" onClick={close}>
          Listo
        </Button>
      </div>
    </Modal>
  );
}
