import {
  RuntimeKernel
} from "../runtime";


export class StartupDiagnostics {


  private kernel: RuntimeKernel;


  constructor(
    kernel: RuntimeKernel
  ){

    this.kernel = kernel;

  }



  run(){

    const state =
      this.kernel.lifecycle.getState();



    return {

      runtime: state,

      healthy:
        state === "RUNNING",

      timestamp:
        new Date()

    };

  }

}