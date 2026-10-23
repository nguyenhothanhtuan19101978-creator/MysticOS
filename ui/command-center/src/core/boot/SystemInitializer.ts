import {
  RuntimeKernel
} from "../runtime";


import {
  governanceBootstrap
} from "../governance-intelligence";



export class SystemInitializer {


  private kernel: RuntimeKernel;


  constructor(
    kernel: RuntimeKernel
  ){

    this.kernel = kernel;

  }



  async initialize(): Promise<void>{


    console.log(
      "?? Initializing MysticOS System..."
    );


    await this.kernel.boot();


    await governanceBootstrap.initialize();



    console.log(
      "? System Initialization Complete"
    );

  }

}
