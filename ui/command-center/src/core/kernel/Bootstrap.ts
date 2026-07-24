// src/core/kernel/Bootstrap.ts

import { Kernel } from "./Kernel";

import {
    RuntimeService,
    NavigationService,
    WorldService
} from "../services";



/**
 * MysticOS Bootstrap
 *
 * Responsible for:
 * - Creating Kernel
 * - Registering Core Services
 * - Starting System
 */


export async function bootstrap(): Promise<Kernel> {


    console.log(
        "🌌 MysticOS Bootstrap Starting..."
    );


    const kernel = new Kernel();



    /*
     * =====================================
     * CORE SERVICE REGISTRATION
     * IMPORTANT:
     *
     * Dependency order:
     *
     * World
     *   ↓
     * Navigation
     *   ↓
     * Runtime
     *
     * =====================================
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
    new RuntimeService(kernel)
);



    /*
     * =====================================
     * KERNEL BOOT
     * All services are now available
     * =====================================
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