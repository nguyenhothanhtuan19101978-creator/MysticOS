import {
  readFile,
} from "node:fs/promises";

import path from "node:path";

import type {
  CouncilBicanhEvidenceFileProvider,
} from "./CouncilBicanhEvidenceFileProvider";

export class NodeCouncilBicanhEvidenceFileProvider
  implements CouncilBicanhEvidenceFileProvider
{
  async capture(
    resource: string,
  ) {
    const capturedAt =
      new Date().toISOString();

    console.log(
      "=== NODE BICANH FILE PROVIDER DIAGNOSTIC ===",
      JSON.stringify(
        {
          resource,
        },
        null,
        2,
      ),
    );

    try {
      const isHttpResource =
        resource.startsWith("http");

      const filePath =
        isHttpResource
          ? new URL(resource).pathname
          : resource;

      const relativePath =
        filePath.replace(
          /^\/+/,
          "",
        );

      const normalizedPath =
  path.resolve(
    process.cwd(),
    isHttpResource &&
    relativePath.startsWith("evidence/")
      ? "public"
      : "",
    relativePath,
  );

      const content =
        await readFile(
          normalizedPath,
          "utf-8",
        );

      console.log(
        "=== NODE BICANH FILE PROVIDER CAPTURED ===",
        JSON.stringify(
          {
            resource,
            normalizedPath,
            size:
              content.length,
          },
          null,
          2,
        ),
      );

      return {
        available:
          true,
        resource,
        content,
        capturedAt,
      };

    } catch (error) {

      console.log(
        "=== NODE BICANH FILE PROVIDER ERROR ===",
        JSON.stringify(
          {
            resource,
            error:
              error instanceof Error
                ? error.message
                : String(error),
          },
          null,
          2,
        ),
      );

      return {
        available:
          false,
        resource,
        content:
          null,
        capturedAt,
      };
    }
  }
}
