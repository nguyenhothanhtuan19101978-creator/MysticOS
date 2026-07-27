// src/core/kernel/index.ts


export {
    EventBus
} from "./EventBus";


export {
    ServiceRegistry
} from "./ServiceRegistry";


export {
    Kernel
} from "./Kernel";



/**
 * Global Mystic Kernel Instance
 */
import {
    Kernel
} from "./Kernel";



export const kernel =
    Kernel.getInstance();