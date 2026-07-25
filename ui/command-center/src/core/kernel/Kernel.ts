import { EventBus } from "./EventBus";
import { ServiceRegistry } from "./ServiceRegistry";

import type {
  IService,
  IKernel,
} from "./types";


export class Kernel implements IKernel {


  private static instance: Kernel | null = null;


  public readonly eventBus: EventBus;


  private readonly registry: ServiceRegistry;


  private startedAt: number | null = null;


  private online = false;


  private initialized = false;



  /**
   * Singleton access
   */
  public static getInstance(): Kernel {


    if (!Kernel.instance) {


      Kernel.instance =
        new Kernel();


    }


    return Kernel.instance;


  }



  /**
   * Private constructor
   * Prevent multiple Kernel
   */
  private constructor() {


    console.log(
      "🔥 KERNEL CREATED"
    );


    this.eventBus =
      new EventBus();


    this.registry =
      new ServiceRegistry();


  }




  /**
   * Register service
   */
  register(
    service: IService
  ): void {


    this.registry.register(
      service
    );


  }




  /**
   * Get service
   */
  get<T extends IService>(
    id: string
  ): T {


    console.log(
      "REQUEST SERVICE:",
      id
    );


    return this.registry.get<T>(
      id
    );


  }




  /**
   * Initialize services
   */
  async initialize(): Promise<void> {


    if (this.initialized) {


      console.log(
        "⚠ Kernel already initialized"
      );


      return;


    }



    console.log(
      "⚙ Initializing services..."
    );



    for (
      const service of
      this.registry.list()
    ) {


      await service.initialize();


    }



    this.initialized = true;



    this.eventBus.emit(
      "kernel.initialized"
    );


  }




  /**
   * Start services
   */
  async start(): Promise<void> {


    if (this.online) {


      console.log(
        "⚠ Kernel already online"
      );


      return;


    }



    console.log(
      "🚀 Starting services..."
    );



    for (
      const service of
      this.registry.list()
    ) {


      await service.start();


    }



    this.startedAt =
      Date.now();



    this.online = true;



    this.eventBus.emit(
      "kernel.started"
    );


  }





  /**
   * Boot Kernel
   */
  async boot(): Promise<void> {


    await this.initialize();


    await this.start();


  }




  /**
   * Shutdown
   */
  async shutdown(): Promise<void> {



    const services =
      this.registry
        .list()
        .reverse();



    for (
      const service of services
    ) {


      await service.stop();


      await service.dispose();


    }



    this.online = false;


    this.initialized = false;



    this.eventBus.emit(
      "kernel.shutdown"
    );


  }





  /**
   * Status
   */
  isOnline(): boolean {


    return this.online;


  }





  /**
   * Snapshot
   */
  getState() {


    return {


      online:
        this.online,


      uptime:
        this.getUptime(),


      services:
        this.registry
          .list()
          .map(
            service =>
              service.id
          )


    };


  }





  /**
   * Uptime
   */
  getUptime(): number {


    if (!this.startedAt) {


      return 0;


    }



    return (
      Date.now()
      -
      this.startedAt
    );


  }


}