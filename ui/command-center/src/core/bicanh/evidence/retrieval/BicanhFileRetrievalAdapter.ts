import type {
  BicanhFileRetrievalRequest,
  BicanhFileContentEvidence,
} from "./BicanhFileRetrievalContract";


import {
  DefaultBicanhRuntimeFileReader,
} from "./BicanhRuntimeFileReader";


export class BicanhFileRetrievalAdapter {

  private readonly reader =
    new DefaultBicanhRuntimeFileReader();


  async retrieve(
    request:
      BicanhFileRetrievalRequest,
  ):
    Promise<BicanhFileContentEvidence>
  {

    const content =
      await this.reader.read({
        path:
          request.path,
      });


    return {

      kind:
        "BICANH_FILE_CONTENT_EVIDENCE",

      source:
        "BICANH",

      path:
        request.path,

      available:
        content !== null,

      content:
        content ?? "",

      capturedAt:
        new Date()
          .toISOString(),

    };

  }

}