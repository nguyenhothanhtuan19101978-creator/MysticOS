import type {
  BicanhHostRuntimeEvidenceBridge,
  BicanhHostRuntimeFileRequest,
} from "./BicanhHostRuntimeEvidenceBridgeContract.js";

import {
  BrowserCouncilBicanhEvidenceFileProvider,
} from "./BrowserCouncilBicanhEvidenceFileProvider.js";


export class DefaultBicanhHostRuntimeEvidenceBridge
  implements BicanhHostRuntimeEvidenceBridge
{

  private readonly provider =
    new BrowserCouncilBicanhEvidenceFileProvider();


  async readFile(
    request:
      BicanhHostRuntimeFileRequest,
  ):
    Promise<{
      available: boolean;
      resource: string;
      content: string | null;
      capturedAt: string;
    }> {

    return await this.provider.capture(
      request.path,
    );

  }

}