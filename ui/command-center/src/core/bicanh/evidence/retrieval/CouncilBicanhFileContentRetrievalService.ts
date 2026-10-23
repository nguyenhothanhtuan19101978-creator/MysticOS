import type {
  CouncilBicanhFileContentEvidence,
  CouncilBicanhFileContentRequest,
} from "./CouncilBicanhFileContentEvidenceContract.js";

import {
  readFileSync,
} from "fs";

import {
  resolve,
} from "path";


export class CouncilBicanhFileContentRetrievalService {

  retrieve(
    request: CouncilBicanhFileContentRequest,
  ): CouncilBicanhFileContentEvidence {

    try {

      const absolutePath =
        resolve(
          request.path,
        );

      const content =
        readFileSync(
          absolutePath,
          "utf-8",
        );


      return {

        kind:
          "COUNCIL_BICANH_FILE_CONTENT_EVIDENCE",

        source:
          "BICANH",

        path:
          request.path,

        available:
          true,

        content,

        capturedAt:
          new Date().toISOString(),
      };


    } catch (error) {

  console.error(
    "BICANH FILE RETRIEVAL ERROR:",
    error,
  );

      return {

        kind:
          "COUNCIL_BICANH_FILE_CONTENT_EVIDENCE",

        source:
          "BICANH",

        path:
          request.path,

        available:
          false,

        content:
          null,

        capturedAt:
          new Date().toISOString(),
      };

    }
  }
}