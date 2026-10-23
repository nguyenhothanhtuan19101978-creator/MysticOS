import {
  queryBus,
} from "../../../communication";

import type {
  CouncilBicanhEvidenceRetrievalResponse,
} from "./CouncilBicanhEvidenceRetrievalContract.js";


export async function runCouncilFileRetrieval(
  path: string,
) : Promise<CouncilBicanhEvidenceRetrievalResponse | null> {

  return await queryBus.executeAsync<
    CouncilBicanhEvidenceRetrievalResponse
  >({

    name:
      "GET_FILE_EVIDENCE",

    payload: {

      requester:
        "COUNCIL",

      resource:
        path.startsWith("http://") ||
        path.startsWith("https://")
          ? path
          : `http://localhost:5173/${path.replace(/^\/+/, "")}`,

    },

  });

}