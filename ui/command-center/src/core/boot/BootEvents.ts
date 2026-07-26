export const BootEvents = {

  BOOT_STARTED:
    "boot.started",

  KERNEL_READY:
    "kernel.ready",

  SERVICES_LOADED:
    "services.loaded",

  SYSTEM_READY:
    "system.ready",

  BOOT_COMPLETED:
    "boot.completed",

  BOOT_FAILED:
    "boot.failed"

} as const;


export type BootEvent =
  typeof BootEvents[keyof typeof BootEvents];