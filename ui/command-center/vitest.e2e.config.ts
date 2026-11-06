import { defineConfig, mergeConfig } from "vitest/config";
import baseConfig from "./vitest.config";

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      isolate: false,
      fileParallelism: false,

      include: [
        "src/core/bicanh/consultation/evidence/__tests__/*Live.test.ts",
        "src/core/bicanh/consultation/reality/*.e2e.test.ts",
        "src/core/council/work/**/*.e2e.production.test.ts",
        "src/core/council/work/__tests__/CouncilWorkContinuationExecutor.test.ts",
        "src/core/council/work/__tests__/CouncilWorkLoop.test.ts",
        "src/core/council/work/__tests__/CouncilWork.production.test.ts",
        "src/core/council/work/__tests__/CouncilWork.decision-context.test.ts",
        "src/core/council/work/__tests__/CouncilWork.reality-propagation.test.ts",
        "src/core/bicanh/evidence/runtime/Reality3DLifecycle.e2e.test.ts",
      ],
    },
  }),
);