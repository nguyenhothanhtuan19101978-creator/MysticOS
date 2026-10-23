import {
  queryBus,
} from "../../../communication";

import type {
  CouncilBicanhEvidenceRetrievalRequest,
  CouncilBicanhEvidenceRetrievalResponse,
} from "../../evidence/retrieval/CouncilBicanhEvidenceRetrievalContract";


export class CouncilBicanhEvidenceRetrievalInvocation {

  async invoke(
    request:
      CouncilBicanhEvidenceRetrievalRequest,
  ):
    Promise<CouncilBicanhEvidenceRetrievalResponse | null> {

    return await queryBus.executeAsync<
      CouncilBicanhEvidenceRetrievalResponse
    >({

      name:
        "GET_FILE_EVIDENCE",

      payload:
        request,

    });

  }

}