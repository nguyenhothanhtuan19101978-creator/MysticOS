// src/core/kernel/ServiceRegistry.ts

import type {
    IService,
    IServiceRegistry
} from "./types";


export class ServiceRegistry
implements IServiceRegistry {


    private services:
        Map<string, IService> =
        new Map();



    register(
        service: IService
    ): void {


        console.log(
            "REGISTER SERVICE:",
            service.id
        );


        this.services.set(
            service.id,
            service
        );

    }



    get<T extends IService>(
        id: string
    ): T {


        const service =
            this.services.get(id);



        if (!service) {


            console.error(
                "AVAILABLE SERVICES:",
                Array.from(
                    this.services.keys()
                )
            );


            throw new Error(
                `Service not found: ${id}`
            );

        }



        return service as T;

    }



    has(
        id: string
    ): boolean {


        return this.services.has(id);

    }



    unregister(
        id: string
    ): void {


        this.services.delete(id);

    }



    list(): IService[] {


        return Array.from(
            this.services.values()
        );

    }



    clear(): void {


        this.services.clear();

    }

}