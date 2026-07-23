import type {
  IService,
  IServiceRegistry,
} from "./types";


export class ServiceRegistry implements IServiceRegistry {

  private services: Map<string, IService> =
    new Map();


  register(service: IService): void {
    this.services.set(
      service.id,
      service
    );
  }


  unregister(id: string): void {
    this.services.delete(id);
  }


  get<T extends IService>(
    id: string
  ): T {

    const service = this.services.get(id);

    if (!service) {
      throw new Error(
        `Service not found: ${id}`
      );
    }

    return service as T;
  }


  has(id: string): boolean {
    return this.services.has(id);
  }


  list(): IService[] {
    return Array.from(
      this.services.values()
    );
  }
}