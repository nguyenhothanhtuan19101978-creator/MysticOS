import { describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

describe("Council recommendation CLI", () => {
  it(
    "runs Recommendation from autonomous Council Work Decision Context",
    async () => {
      const { stdout } = await execFileAsync(
        process.execPath,
        [
          "./node_modules/tsx/dist/cli.mjs",
          "tools/council/recommendation.ts",
        ],
        {
          cwd: process.cwd(),
          env: {
            ...process.env,
            NODE_ENV: "test",
            MYSTICOS_REALITY_PROOF_CLI_TEST_FIXTURE: "true",
            NODE_OPTIONS: "--max-old-space-size=4096",
          },
          windowsHide: true,
        },
      );

      expect(stdout).toContain('"source": "COUNCIL_WORK_DECISION_CONTEXT"');
      expect(stdout).toContain('"authority": "FOUNDER_DECISION_REQUIRED"');
    },
    60_000,
  );
});
