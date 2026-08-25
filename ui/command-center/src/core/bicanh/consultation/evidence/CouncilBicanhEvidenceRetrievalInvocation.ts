import {
  queryBus,
} from "../../../communication";


import type {
  CouncilBicanhEvidenceRetrievalRequest,
  CouncilBicanhEvidenceRetrievalResponse,
} from "../../../bicanh/evidence/retrieval/CouncilBicanhEvidenceRetrievalContract";


export class CouncilBicanhEvidenceRetrievalInvocation {


  invoke(
    request:
      CouncilBicanhEvidenceRetrievalRequest,
  ):
    CouncilBicanhEvidenceRetrievalResponse | null {


    return queryBus.execute<
      CouncilBicanhEvidenceRetrievalResponse
    >({
      name:
        "GET_FILE_EVIDENCE",

      payload:
        request,
    });


  }

}