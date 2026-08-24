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



 retrieve(
  request:
  BicanhFileRetrievalRequest,
 ):
 BicanhFileContentEvidence {


  const content =
    this.reader.read({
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

   content,

   capturedAt:
    new Date()
    .toISOString(),

  };


 }

}