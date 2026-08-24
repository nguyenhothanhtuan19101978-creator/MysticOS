import type {
  BicanhHostRuntimeEvidenceBridge,
  BicanhHostRuntimeFileRequest,
} from "./BicanhHostRuntimeEvidenceBridgeContract";


import {
  DefaultBicanhRuntimeFileProvider,
} from "./BicanhRuntimeFileProvider";


export class DefaultBicanhHostRuntimeEvidenceBridge
implements BicanhHostRuntimeEvidenceBridge {


 private readonly provider =
  new DefaultBicanhRuntimeFileProvider();



 readFile(
  request:
   BicanhHostRuntimeFileRequest,
 ):
 string | null {


  return this.provider.provide({
    path:
      request.path,
  });


 }

}