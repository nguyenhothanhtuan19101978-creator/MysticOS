import { BrowserEvidenceRuntimeSource } from "../../evidence/runtime/BrowserEvidenceRuntimeSource";

import type {
  CouncilBicanhEvidenceRuntimeRequest,
  CouncilBicanhEvidenceRuntimeResponse,
} from "./CouncilBicanhEvidenceRuntimeContract";


export class CouncilBicanhEvidenceRuntimeInvocation {
  invoke(
    request: CouncilBicanhEvidenceRuntimeRequest,
  ): CouncilBicanhEvidenceRuntimeResponse {
    void request;

    const runtimeSource =
      new BrowserEvidenceRuntimeSource();

    const runtime =
      runtimeSource.capture();

    return {
      ...runtime,

      capability: "GET_RUNTIME",

      available: true,

      retrievedAt: new Date().toISOString(),
    };
  }
}