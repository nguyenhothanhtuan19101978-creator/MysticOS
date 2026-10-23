import fs from "fs";
import path from "path";

import type { ArtifactIntegrityIssue } from "./ArtifactIntegrityIssue";

export class ExportRealityDetector {
  detect(
    file: string,
  ): ArtifactIntegrityIssue | null {
    const extension = path.extname(file).toLowerCase();

    const sourceModuleExtensions = new Set([
      ".ts",
      ".tsx",
      ".js",
      ".jsx",
      ".mjs",
      ".cjs",
    ]);

    if (!sourceModuleExtensions.has(extension)) {
      return null;
    }

    const content = fs.readFileSync(
      file,
      "utf8",
    );

    if (
      content.length > 50 &&
      !content.includes("export")
    ) {
      return {
        file,
        type: "NO_EXPORT",
        severity: "MEDIUM",
        message:
          "Module has implementation but no export contract",
        recommendation:
          "Review architecture exposure",
        detectedAt:
          new Date().toISOString(),
      };
    }

    return null;
  }
}
