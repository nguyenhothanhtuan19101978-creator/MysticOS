import type {
  BicanhRuntimeFileReader,
  BicanhRuntimeFileReaderRequest,
} from "./BicanhRuntimeFileReaderContract";

import {
  DefaultBicanhHostRuntimeEvidenceBridge,
} from "./BicanhHostRuntimeEvidenceBridge";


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