import { describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const REQUIRED_REALITY_PROOF_ENV = [
  "MYSTICOS_REALITY_ACCESS_TOKEN",
  "MYSTICOS_REALITY_VERIFIER_URL",
  "MYSTICOS_REALITY_PUBLIC_KEY_PEM",
  "MYSTICOS_REALITY_EXPECTED_FINGERPRINT",
] as const;

const hasRealityProofConfiguration = REQUIRED_REALITY_PROOF_ENV.every(
  (name) => Boolean(process.env[name]?.trim()),
);

describe("Council recommendation CLI", () => {
  it.skipIf(!hasRealityProofConfiguration)(
    "runs Recommendation from autonomous Council Work Decision Context when trusted Reality Proof configuration is provisioned",
    async () => {
      const { stdout } = await execFileAsync(
        "powershell.exe",
        [
          "-NoProfile",
          "-Command",
          "npx tsx tools/council/recommendation.ts",
        ],
        {
          cwd: process.cwd(),
          env: {
            ...process.env,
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

  it(
    "fails closed before starting Vite when trusted Reality Proof configuration is missing",
    async () => {
      const env: NodeJS.ProcessEnv = {
        ...process.env,
        NODE_OPTIONS: "--max-old-space-size=4096",
      };
      for (const name of REQUIRED_REALITY_PROOF_ENV) {
        delete env[name];
      }

      let failure: { stdout?: string; stderr?: string } | undefined;
      try {
        await execFileAsync(
          "powershell.exe",
          [
            "-NoProfile",
            "-Command",
            "npx tsx tools/council/recommendation.ts",
          ],
          {
            cwd: process.cwd(),
            env,
            windowsHide: true,
          },
        );
      } catch (error) {
        failure = error as { stdout?: string; stderr?: string };
      }

      expect(failure).toBeDefined();
      expect(failure?.stderr).toContain(
        "Recommendation requires MYSTICOS_REALITY_ACCESS_TOKEN, MYSTICOS_REALITY_VERIFIER_URL, MYSTICOS_REALITY_PUBLIC_KEY_PEM, and MYSTICOS_REALITY_EXPECTED_FINGERPRINT",
      );
      expect(
        `${failure?.stdout ?? ""}\n${failure?.stderr ?? ""}`,
      ).not.toContain("START VITE E2E RUNTIME");
    },
    60_000,
  );
});
