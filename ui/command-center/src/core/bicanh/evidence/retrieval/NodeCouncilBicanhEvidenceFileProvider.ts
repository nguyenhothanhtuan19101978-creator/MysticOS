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

    const absolutePath =
      resolve(
        process.cwd(),
        resource,
      );

    const capturedAt =
      new Date().toISOString();

    if (!existsSync(absolutePath)) {

      return {
        available: false,
        resource,
        content: null,
        capturedAt,
      };

    }

    return {
      available: true,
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
