import { Kernel } from "./Kernel";


import {
    RuntimeService,
    NavigationService,
    WorldService
} from "../services";




/**
 * MysticOS Bootstrap
 *
 * Single Kernel Bootstrap
 *
 * Flow:
 *
 * Kernel
 *   ↓
 * Core Services
 *   ↓
 * Boot
 *
 */


export async function bootstrap(): Promise<Kernel> {


    console.log(
        "🌌 MysticOS Bootstrap Starting..."
    );



    /*
     * IMPORTANT:
     *
     * NEVER use:
     *
     * new Kernel()
     *
     * Always use Singleton
     *
     */


    const kernel =
        Kernel.getInstance();




    /*
     * Register Core Services
     *
     * Dependency:
     *
     * World
     *    ↓
     * Navigation
     *    ↓
     * Runtime
     *
     */



    console.log(
        "🌍 Register World Service"
    );



    kernel.register(
        new WorldService()
    );



    console.log(
        "🌍 World Service Registered"
    );




    console.log(
        "🧭 Register Navigation Service"
    );



    kernel.register(
        new NavigationService()
    );





    console.log(
        "⚙ Register Runtime Service"
    );



    kernel.register(
        new RuntimeService(
            kernel
        )
    );





    /*
     * Boot
     */


    console.log(
        "🚀 Starting MysticOS Kernel..."
    );



    await kernel.boot();





    console.log(
        "🌌 MysticOS Kernel ONLINE"
    );




    return kernel;


}