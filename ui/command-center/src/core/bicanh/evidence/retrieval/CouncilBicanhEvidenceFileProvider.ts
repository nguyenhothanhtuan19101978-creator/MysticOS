import {
  readFileSync,
  existsSync,
} from "fs";

import {
  resolve,
} from "path";


export interface CouncilBicanhEvidenceFileProvider {

  capture(
    resource: string,
  ):
    {
      available: boolean;

      resource: string;

      content: string | null;

      capturedAt: string;
    };

}


export class DefaultCouncilBicanhEvidenceFileProvider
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