import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
export default defineConfig({
  plugins: [viteSingleFile()],
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local", ".preview.chatgpt.site"],
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local", ".preview.chatgpt.site"],
  },
});
