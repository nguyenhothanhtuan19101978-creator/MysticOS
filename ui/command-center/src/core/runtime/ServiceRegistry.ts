export interface Service {
  name: string;

  start?(): Promise<void>;

  stop?(): Promise<void>;
}


export class ServiceRegistry {

  private services =
    new Map<string, Service>();


  register(service: Service) {

    this.services.set(
      service.name,
      service
    );

  }


  get<T extends Service>(
    name: string
  ): T | undefined {

    return this.services.get(name) as T | undefined;

  }


  async startAll() {

    for (const service of this.services.values()) {

      await service.start?.();

    }

  }


  async stopAll() {

    for (const service of this.services.values()) {

      await service.stop?.();

    }

  }


  list(): string[] {

    return [
      ...this.services.keys()
    ];

  }

}