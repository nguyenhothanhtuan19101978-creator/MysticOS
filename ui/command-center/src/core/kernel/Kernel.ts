import { EventBus } from "./EventBus";
import { ServiceRegistry } from "./ServiceRegistry";

import type {
  IService,
  IKernel,
} from "./types";


export class Kernel implements IKernel {

  public readonly eventBus: EventBus;

  private readonly registry: ServiceRegistry;

  private startedAt: number | null = null;

  private online = false;


  constructor() {

    this.eventBus = new EventBus();

    this.registry = new ServiceRegistry();

  }


  /**
   * Register a service into Kernel
   */
  register(service: IService): void {

    this.registry.register(service);

  }


  /**
   * Get service instance
   */
  get<T extends IService>(
    id: string
  ): T {

    return this.registry.get<T>(id);

  }


  /**
   * Initialize all services
   */
  async initialize(): Promise<void> {

    for (const service of this.registry.list()) {

      await service.initialize();

    }


    this.eventBus.emit(
      "kernel.initialized"
    );

  }


  /**
   * Start all services
   */
  async start(): Promise<void> {

    for (const service of this.registry.list()) {

      await service.start();

    }


    this.startedAt = Date.now();

    this.online = true;


    this.eventBus.emit(
      "kernel.started"
    );

  }


  /**
   * Boot Kernel
   * Compatibility API for Runtime layer
   */
  async boot(): Promise<void> {

    await this.initialize();

    await this.start();

  }


  /**
   * Shutdown Kernel
   */
  async shutdown(): Promise<void> {

    const services =
      this.registry
        .list()
        .reverse();


    for (const service of services) {

      await service.stop();

      await service.dispose();

    }


    this.online = false;


    this.eventBus.emit(
      "kernel.shutdown"
    );

  }


  /**
   * Runtime status
   */
  isOnline(): boolean {

    return this.online;

  }


  /**
   * Runtime snapshot
   */
  getState() {

    return {
      online: this.online,

      uptime: this.getUptime(),

      services:
        this.registry.list()
          .map(service => service.id)

    };

  }


  /**
   * Kernel uptime milliseconds
   */
  getUptime(): number {

    if (!this.startedAt) {

      return 0;

    }


    return Date.now() - this.startedAt;

  }

}