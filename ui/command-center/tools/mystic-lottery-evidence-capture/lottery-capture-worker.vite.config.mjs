import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const directory = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  build: {
    target: "node24",
    lib: {
      entry: resolve(directory, "LotteryEvidenceCaptureSupervisorEntryPoint.ts"),
      formats: ["es"],
      fileName: () => "worker.mjs",
    },
    rollupOptions: {
      external: (id) => id.startsWith("node:"),
    },
    outDir: resolve(directory, "../../dist/lottery-capture-worker"),
    emptyOutDir: true,
    minify: false,
    sourcemap: false,
  },
});
