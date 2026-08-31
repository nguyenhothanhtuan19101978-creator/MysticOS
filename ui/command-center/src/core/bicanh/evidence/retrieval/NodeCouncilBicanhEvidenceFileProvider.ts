import {
  readFileSync,
  existsSync,
} from "fs";

import {
  resolve,
} from "path";

import type {
  CouncilBicanhEvidenceFileProvider,
} from "./CouncilBicanhEvidenceFileProvider";


export class NodeCouncilBicanhEvidenceFileProvider
  implements CouncilBicanhEvidenceFileProvider {

  async capture(
    resource: string,
  ) {

    const capturedAt =
      new Date().toISOString();


    let filePath =
      resource;


    /*
     * Node evidence provider may receive either:
     *
     *   src/App.tsx
     *
     * or:
     *
     *   http://localhost:5173/src/App.tsx
     *
     * Normalize browser-style resources into
     * workspace-relative filesystem paths.
     */

    if (
      resource.startsWith("http://") ||
      resource.startsWith("https://")
    ) {

      try {

        const url =
          new URL(resource);

        filePath =
          decodeURIComponent(
            url.pathname,
          );

      } catch {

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


    /*
     * Remove leading slashes so that the
     * filesystem path remains relative to
     * the MysticOS command-center workspace.
     */

    filePath =
      filePath.replace(
        /^\/+/,
        "",
      );


    const absolutePath =
      resolve(
        process.cwd(),
        filePath,
      );


    if (
      !existsSync(
        absolutePath,
      )
    ) {

      return {

        available:
          false,

        resource,

        content:
          null,

        capturedAt,

      };

    }


    return {

      available:
        true,

      resource,

      content:
        readFileSync(
          absolutePath,
          "utf-8",
        ),

      capturedAt,

    };

  }

}