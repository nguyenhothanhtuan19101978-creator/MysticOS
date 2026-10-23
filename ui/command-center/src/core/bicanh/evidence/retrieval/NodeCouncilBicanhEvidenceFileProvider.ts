import { readFile } from "node:fs/promises";

import path from "node:path";

import type {
  CouncilBicanhEvidenceFileProvider,
} from "./CouncilBicanhEvidenceFileProvider.js";

export class NodeCouncilBicanhEvidenceFileProvider
  implements CouncilBicanhEvidenceFileProvider {

  async capture(resource: string) {
    const capturedAt = new Date().toISOString();

    try {
      const isHttpResource =
        resource.startsWith("http");

      const filePath =
        isHttpResource
          ? new URL(resource).pathname
          : resource;

      const relativePath =
        filePath.replace(/^[/\\]+/, "");

      // Public evidence resources are stored under public/evidence,
      // whether callers provide a browser URL or a catalog-relative path.
      const isPublicEvidenceResource =
        relativePath.startsWith("evidence/");

      const normalizedPath = path.resolve(
        process.cwd(),
        isPublicEvidenceResource ? "public" : "",
        relativePath,
      );

      const content =
        await readFile(normalizedPath, "utf-8");

      return {
        available: true,
        resource,
        content,
        capturedAt,
      };
    } catch (error) {
      console.warn(
        "Node Bicanh evidence file capture failed.",
        {
          resource,
          error:
            error instanceof Error
              ? error.message
              : String(error),
        },
      );

      return {
        available: false,
        resource,
        content: null,
        capturedAt,
      };
    }
  }
}
