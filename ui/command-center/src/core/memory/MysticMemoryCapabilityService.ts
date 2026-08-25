import {
  MysticCapabilityCatalog,
} from "./MysticCapabilityCatalog";

import type {
  MysticCapabilityRecord,
} from "./MysticCapabilityRegistryContract";


export class MysticMemoryCapabilityService {


  getCapabilities():
    readonly MysticCapabilityRecord[]
  {

    return [
      ...MysticCapabilityCatalog,
    ];

  }


  getCapability(
    id: string,
  ):
    MysticCapabilityRecord |
    undefined
  {

    return this
      .getCapabilities()
      .find(
        capability =>
          capability.id === id
      );

  }


  getDomains():
    readonly string[]
  {

    return Array.from(
      new Set(
        this
          .getCapabilities()
          .map(
            capability =>
              capability.domain
          )
      )
    );

  }


  getCapabilitiesByDomain(
    domain: string,
  ):
    readonly MysticCapabilityRecord[]
  {

    return this
      .getCapabilities()
      .filter(
        capability =>
          capability.domain === domain
      );

  }

}