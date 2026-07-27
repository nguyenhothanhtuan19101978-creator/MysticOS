// src/core/boot/BootEvents.ts


export const BootEvents = {


    BOOT_START:

        "boot.start",



    SERVICES_LOADED:

        "boot.services.loaded",



    SYSTEM_INITIALIZED:

        "system.initialized",



    SYSTEM_READY:

        "system.ready",



    BOOT_FAILED:

        "boot.failed"



} as const;



export type BootEvent =
    typeof BootEvents[keyof typeof BootEvents];