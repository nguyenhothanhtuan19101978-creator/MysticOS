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


  capture(
    resource: string,
  ) {

    const absolutePath =
      resolve(
        process.cwd(),
        resource,
      );


    if (!existsSync(absolutePath)) {

      return {

        available: false,

        resource,

        content: null,

        capturedAt:
          new Date().toISOString(),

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

      capturedAt:
        new Date().toISOString(),

    };

  }

}