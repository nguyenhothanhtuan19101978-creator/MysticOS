import {
  EventBus
} from "./EventBus";


import {
  ServiceRegistry
} from "./ServiceRegistry";


import {
  LifecycleManager
} from "./LifecycleManager";


import {
  RuntimeState
} from "./RuntimeState";



export class RuntimeKernel {


  public eventBus: EventBus;

  public services: ServiceRegistry;

  public lifecycle: LifecycleManager;



  constructor(){

    this.eventBus =
      new EventBus();


    this.services =
      new ServiceRegistry();


    this.lifecycle =
      new LifecycleManager();

  }



  async boot(): Promise<void>{


    console.log(
      "ðŸš€ MysticOS Kernel Booting..."
    );


    this.lifecycle.setState(
      RuntimeState.INITIALIZING
    );



    await this.services.startAll();



    this.lifecycle.setState(
      RuntimeState.RUNNING
    );



    await this.eventBus.emit(
      "kernel.ready",
      {
        time: new Date()
      }
    );



    console.log(
      "ðŸ§  MysticOS Kernel ONLINE"
    );

  }



  async shutdown(): Promise<void>{


    this.lifecycle.setState(
      RuntimeState.STOPPING
    );



    await this.services.stopAll();



    this.lifecycle.setState(
      RuntimeState.STOPPED
    );


    console.log(
      "MysticOS Shutdown Complete"
    );


  }


}
