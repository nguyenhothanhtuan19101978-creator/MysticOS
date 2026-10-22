import { captureCurrentEvidenceContent } from "../EvidenceContentCapture.js";

import type {
  CouncilBicanhInteraction,
  CouncilBicanhRequest,
  CouncilBicanhResponse,
} from "./CouncilBicanhInteractionContract.js";

export class CouncilBicanhInteractionBridge implements CouncilBicanhInteraction {
  handle<T = unknown>(request: CouncilBicanhRequest): CouncilBicanhResponse<T> {
    if (request.kind === "REQUEST_EVIDENCE") {
      const evidence = captureCurrentEvidenceContent();

      return {
        kind: "EVIDENCE_RESPONSE",

        requestId: request.requestId,

        receiver: request.requester,

        createdAt: new Date().toISOString(),

        payload: evidence as T,
      };
    }

    if (request.kind === "SUBMIT_REVIEW") {
      return {
        kind: "REVIEW_ACKNOWLEDGED",

        requestId: request.requestId,

        receiver: "bicanh",

        createdAt: new Date().toISOString(),

        payload: undefined as T,
      };
    }

    throw new Error(`Unsupported council request: ${request.kind}`);
  }
}
