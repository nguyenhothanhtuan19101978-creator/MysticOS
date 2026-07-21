import type { Service } from "./registryTypes";

class ServiceRegistry {

    private services = new Map<string, Service>();

    register(service: Service) {

        this.services.set(service.id, service);

    }

    resolve<T extends Service>(id: string): T | undefined {

        return this.services.get(id) as T | undefined;

    }

    exists(id: string) {

        return this.services.has(id);

    }

    remove(id: string) {

        this.services.delete(id);

    }

    list() {

        return [...this.services.keys()];

    }

}

export const registry = new ServiceRegistry();