import { defineConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default defineConfig({
  ...viteConfig,

  test: {
    environment: "jsdom",

    environmentOptions: {
      jsdom: {
        url: "http://localhost:5173/",
      },
    },

    setupFiles: ["./src/test/setup.ts"],

    fileParallelism: false,
    testTimeout: 60_000,
    hookTimeout: 30_000,

    exclude: [
      "node_modules/**",
      "dist/**",
      "family-a-screen-backup/**",
      ".worktrees/**",
      "src/core/reality/temple/**/tests/**",

      "tests/spatial/reality/ConsciousnessSyncFeedbackLoop.test.ts",
      "tests/spatial/reality/ConsciousnessSyncGovernanceEvidence.test.ts",
      "tests/spatial/reality/ConsciousnessSyncMemoryBridge.test.ts",
      "tests/spatial/reality/LivingWorldConsciousnessCommandSurface.test.ts",
      "tests/spatial/reality/LivingWorldConsciousnessRuntimeBinding.test.ts",
      "tests/spatial/reality/LivingWorldSynchronization.test.ts",
      "tests/spatial/reality/RealityAdaptiveContextEngine.test.ts",
      "tests/spatial/reality/RealityConsciousObserver.test.ts",
      "tests/spatial/reality/RealityEnvironmentContract.test.ts",
      "tests/spatial/reality/RealityEnvironmentMemoryPersistence.test.ts",
      "tests/spatial/reality/RealityEvolutionIntelligenceLoop.test.ts",
      "tests/spatial/reality/RealityGovernanceAdapter.test.ts",
      "tests/spatial/reality/RealityIntelligenceSurface.test.ts",
      "tests/spatial/reality/RealityLivingCommandCenterIntegration.test.ts",
      "tests/spatial/reality/RealityLivingEnvironment.test.ts",
      "tests/spatial/reality/RealityLivingEvidenceSurface.test.ts",
      "tests/spatial/reality/RealityRuntimeIntegration.test.ts",
      "tests/spatial/reality/RealityWorldBinding.test.ts",
    ],
  },
});
