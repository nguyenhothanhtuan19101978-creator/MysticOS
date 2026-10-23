import type {
  BicanhRuntimeFileReader,
  BicanhRuntimeFileReaderRequest,
} from "./BicanhRuntimeFileReaderContract.js";

import {
  DefaultBicanhHostRuntimeEvidenceBridge,
} from "./BicanhHostRuntimeEvidenceBridge.js";


export class DefaultBicanhRuntimeFileReader
  implements BicanhRuntimeFileReader
{

  private readonly bridge =
    new DefaultBicanhHostRuntimeEvidenceBridge();


  async read(
    request:
      BicanhRuntimeFileReaderRequest,
  ):
    Promise<string | null>
  {

    const result =
      await this.bridge.readFile({
        path:
          request.path,
      });


    if (!result.available) {
      return null;
    }


    return result.content;

  }

}