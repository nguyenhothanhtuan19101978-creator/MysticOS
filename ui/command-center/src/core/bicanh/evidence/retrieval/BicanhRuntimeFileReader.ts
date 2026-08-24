import type {
  BicanhRuntimeFileReader,
  BicanhRuntimeFileReaderRequest,
} from "./BicanhRuntimeFileReaderContract";


import {
  DefaultBicanhHostRuntimeEvidenceBridge,
} from "./BicanhHostRuntimeEvidenceBridge";


export class DefaultBicanhRuntimeFileReader
implements BicanhRuntimeFileReader {


 private readonly bridge =
  new DefaultBicanhHostRuntimeEvidenceBridge();



 read(
  request:
    BicanhRuntimeFileReaderRequest,
 ):
 string | null {


  return this.bridge.readFile({
    path:
      request.path,
  });


 }


}