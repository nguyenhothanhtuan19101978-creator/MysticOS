import {

  RuntimeKernel

} from "../runtime";


import {

  CoreServiceLoader

} from "./CoreServiceLoader";


import {

  SystemInitializer

} from "./SystemInitializer";


import {

  StartupDiagnostics

} from "./StartupDiagnostics";


import {

  BootEvents

} from "./BootEvents";



export class BootSequence {


  private kernel: RuntimeKernel;

  private serviceLoader: CoreServiceLoader;

  private initializer: SystemInitializer;

  private diagnostics: StartupDiagnostics;



  constructor(
    kernel: RuntimeKernel
  ){

    this.kernel = kernel;


    this.serviceLoader =
      new CoreServiceLoader(
        kernel.services
      );


    this.initializer =
      new SystemInitializer(
        kernel
      );


    this.diagnostics =
      new StartupDiagnostics(
        kernel
      );

  }



  async execute(): Promise<void>{


    console.log(
      "🚀 MysticOS Boot Sequence Starting..."
    );


    try {


      await this.serviceLoader.load();



      await this.initializer.initialize();



      const report =
        this.diagnostics.run();



      console.log(
        "📊 Startup Diagnostics:",
        report
      );



      await this.kernel.eventBus.emit(
        BootEvents.SYSTEM_READY,
        report
      );



      console.log(
        "🌌 MysticOS ONLINE"
      );


    }

    catch(error){


      console.error(
        "❌ MysticOS Boot Failed",
        error
      );


      await this.kernel.eventBus.emit(
        BootEvents.BOOT_FAILED,
        error
      );


    }

  }

}