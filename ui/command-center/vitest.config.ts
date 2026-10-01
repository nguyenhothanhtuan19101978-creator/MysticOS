import { defineConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default defineConfig({
  ...viteConfig,

  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],

    fileParallelism: false,

    exclude: [
      "node_modules/**",
      "dist/**",
      "family-a-screen-backup/**",
      ".worktrees/**",
      "src/core/reality/temple/**/tests/**",
    ],
  },
});