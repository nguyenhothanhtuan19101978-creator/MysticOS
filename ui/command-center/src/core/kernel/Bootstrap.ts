import { Kernel } from "./Kernel";


import {
    RuntimeService,
    NavigationService,
    WorldService,
    setWorldService,
    setRuntimeService
} from "../services";





/**
 * MysticOS Bootstrap
 *
 * Kernel
 *   |
 * Core Services
 *
 */



export async function bootstrap(): Promise<Kernel> {


    console.log(
        "🌌 MysticOS Bootstrap Starting..."
    );



    const kernel =
        Kernel.getInstance();





    /*
     * World Service
     */


    console.log(
        "🌍 Register World Service"
    );


    const worldService =
        new WorldService();



    setWorldService(
        worldService
    );


    kernel.register(
        worldService
    );



    console.log(
        "🌍 World Service Registered"
    );






    /*
     * Navigation Service
     */


    console.log(
        "🧭 Register Navigation Service"
    );



    kernel.register(

        new NavigationService(
            worldService
        )

    );







    /*
     * Runtime Service
     */


    console.log(
        "⚙ Register Runtime Service"
    );


    const runtimeService =

        new RuntimeService(
            kernel
        );



    setRuntimeService(
        runtimeService
    );



    kernel.register(
        runtimeService
    );






    /*
     * Boot Kernel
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