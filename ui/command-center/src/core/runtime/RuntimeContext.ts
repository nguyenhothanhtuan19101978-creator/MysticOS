import {
  kernel
} from "../kernel";


export function getSpatialRuntime(){

  const runtime =
    kernel.get<any>(
      "runtime"
    );


  if(!runtime){

    throw new Error(
      "Runtime service unavailable"
    );

  }


  return runtime.getRuntime();

}
