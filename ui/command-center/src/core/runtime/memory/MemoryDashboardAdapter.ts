import {
  memoryRuntimeMonitor,
} from "./MemoryRuntimeMonitor";


import type {
  MemoryDashboardState,
} from "./MemoryDashboardState";


import {
  mysticMemoryCapabilityService,
} from "../../memory/MysticMemoryCapabilityService";


import {
  mysticSystemMemoryService,
} from "../../memory/MysticSystemMemoryService";


export class MemoryDashboardAdapter {


  getState():
    MemoryDashboardState {

    const runtime =
      memoryRuntimeMonitor.status();


    const capabilities =
      mysticMemoryCapabilityService
        .getCapabilities();


    const tools =
      mysticSystemMemoryService
        .getTools();


    const functions =
      mysticSystemMemoryService
        .getFunctions();


    const verified =
      mysticMemoryCapabilityService
        .getVerifiedCapabilities();


    const unused =
      mysticMemoryCapabilityService
        .getUnusedCapabilities();


    return {

      healthScore:
        runtime.memory.active
          ? 100
          : 0,


      learningStatus:
        "ready",


      evolutionStatus:
        "monitoring",


      activityCount:
        runtime.telemetry.total,


      lastUpdate:
        Date.now(),


      capabilityCount:
        capabilities.length,


      toolCount:
        tools.length,


      functionCount:
        functions.length,


      verifiedCapabilityCount:
        verified.length,


      unusedCapabilityCount:
        unused.length,


      capabilities,


      tools,


      functions,

    };

  }


}


export const memoryDashboardAdapter =
  new MemoryDashboardAdapter();