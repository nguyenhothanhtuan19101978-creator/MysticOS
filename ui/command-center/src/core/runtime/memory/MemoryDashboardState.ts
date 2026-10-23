import type {
  MysticCapabilityRecord,
} from "../../memory/MysticCapabilityRegistryContract";


import type {
  MysticMemoryFunctionRecord,
} from "../../memory/MysticMemoryFunctionContract";


export interface MemoryDashboardState {

  healthScore:
    number;


  learningStatus:
    string;


  evolutionStatus:
    string;


  activityCount:
    number;


  lastUpdate:
    number;


  capabilityCount:
    number;


  toolCount:
    number;


  functionCount:
    number;


  verifiedCapabilityCount:
    number;


  unusedCapabilityCount:
    number;


  capabilities:
    readonly MysticCapabilityRecord[];


  tools:
    readonly MysticCapabilityRecord[];


  functions:
    readonly MysticMemoryFunctionRecord[];

}


export const emptyMemoryDashboardState:
  MemoryDashboardState = {

    healthScore:
      0,

    learningStatus:
      "idle",

    evolutionStatus:
      "idle",

    activityCount:
      0,

    lastUpdate:
      Date.now(),

    capabilityCount:
      0,

    toolCount:
      0,

    functionCount:
      0,

    verifiedCapabilityCount:
      0,

    unusedCapabilityCount:
      0,

    capabilities:
      [],

    tools:
      [],

    functions:
      [],

  };