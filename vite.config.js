import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
export default defineConfig({
  plugins: [tailwindcss(), viteSingleFile()],
  esbuild: { jsx: "automatic", legalComments: "inline" },
  build: {
    rollupOptions: {
      output: {
        banner:
          "/*!\n" +
          readFileSync(
            new URL("./src/components/ui/LICENSE.md", import.meta.url),
            "utf8",
          ) +
          "*/",
      },
      onwarn(warning, warn) {
        // Vite builds a client-only application. React Server Component directives are redundant.
        if (
          warning.code === "MODULE_LEVEL_DIRECTIVE" &&
          warning.message.includes("use client")
        )
          return;
        warn(warning);
      },
    },
  },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local", ".preview.chatgpt.site"],
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local", ".preview.chatgpt.site"],
  },
});
