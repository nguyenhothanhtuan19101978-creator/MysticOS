import {
  RuntimeKernel
} from "../runtime";


export class SystemInitializer {


  private kernel: RuntimeKernel;


  constructor(
    kernel: RuntimeKernel
  ){

    this.kernel = kernel;

  }



  async initialize(): Promise<void>{


    console.log(
      "🧠 Initializing MysticOS System..."
    );


    await this.kernel.boot();


    console.log(
      "✅ System Initialization Complete"
    );

  }

}