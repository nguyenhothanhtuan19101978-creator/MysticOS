/**
 * MysticOS Kernel
 * Dependency Resolver
 *
 * MUI-002.4.1
 *
 * Responsibilities:
 * - Manage ServiceProvider registry
 * - Resolve IService instances
 * - Track dependency graph
 * - Prevent circular resolution
 */

import { DependencyGraph } from "./DependencyGraph";
import { ResolutionContext } from "./ResolutionContext";

import type { ServiceProvider } from "./ServiceProvider";
import type { IService } from "../types";


export class DependencyResolver {


    private readonly providers =
        new Map<string, ServiceProvider<IService>>();


    private readonly instances =
        new Map<string, IService>();


    private readonly graph =
        new DependencyGraph();


    private readonly context =
        new ResolutionContext();



    registerProvider<T extends IService>(
        provider: ServiceProvider<T>
    ): void {

        this.providers.set(
            provider.id,
            provider
        );

    }



    resolve<T extends IService>(
        id: string
    ): T {


        this.context.assertNoCycle(id);



        const cached =
            this.instances.get(id);


        if (cached) {

            return cached as T;

        }



        const provider =
            this.providers.get(id);



        if (!provider) {

            throw new Error(
                `Service provider not found: ${id}`
            );

        }



        this.context.push(id);



        try {


            const instance =
                provider.create();



            this.instances.set(
                id,
                instance
            );



            return instance as T;



        } finally {


            this.context.pop();


        }

    }



    hasProvider(
        id: string
    ): boolean {

        return this.providers.has(id);

    }



    trackDependency(
        source: string,
        target: string
    ): void {


        this.graph.addDependency(
            source,
            target
        );

    }



    getGraph(): DependencyGraph {

        return this.graph;

    }



    getResolutionChain(): string[] {

        return this.context.getChain();

    }



    clear(): void {


        this.providers.clear();

        this.instances.clear();

        this.context.clear();


    }

}