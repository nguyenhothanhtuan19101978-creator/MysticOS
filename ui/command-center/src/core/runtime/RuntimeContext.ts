import {
  kernel
} from "../kernel";

import type { RuntimeService } from "../services/RuntimeService";


export function getSpatialRuntime(){

  const runtime =
    kernel.get<RuntimeService>(
      "runtime"
    );


  if(!runtime){

    throw new Error(
      "Runtime service unavailable"
    );

  }


  return runtime.getRuntime();

}