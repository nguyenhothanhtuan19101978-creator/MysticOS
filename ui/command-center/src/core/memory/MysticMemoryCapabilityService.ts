import {
  MysticCapabilityCatalog,
} from "./MysticCapabilityCatalog";


import {
  mysticCapabilityRegistry,
} from "./MysticCapabilityRegistry";


import type {
  MysticCapabilityRecord,
} from "./MysticCapabilityRegistryContract";


export class MysticMemoryCapabilityService {


  getCapabilities():
    readonly MysticCapabilityRecord[] {

    const catalog =
      [
        ...MysticCapabilityCatalog,
      ];


    const registered =
      mysticCapabilityRegistry.list();


    const merged =
      new Map<
        string,
        MysticCapabilityRecord
      >();


    for (
      const capability
      of catalog
    ) {

      merged.set(
        capability.id,
        {
          type:
            "CAPABILITY",

          ...capability,
        },
      );

    }


    for (
      const capability
      of registered
    ) {

      merged.set(
        capability.id,
        capability,
      );

    }


    return [
      ...merged.values(),
    ];

  }


  getCapability(
    id:
      string,
  ):
    MysticCapabilityRecord
    | undefined {

    return this
      .getCapabilities()
      .find(
        capability =>
          capability.id === id,
      );

  }


  getDomains():
    readonly string[] {

    return Array.from(
      new Set(
        this
          .getCapabilities()
          .map(
            capability =>
              capability.domain,
          ),
      ),
    );

  }


  getCapabilitiesByDomain(
    domain:
      string,
  ):
    readonly MysticCapabilityRecord[] {

    return this
      .getCapabilities()
      .filter(
        capability =>
          capability.domain === domain,
      );

  }


  getCapabilitiesByType(
    type:
      MysticCapabilityRecord["type"],
  ):
    readonly MysticCapabilityRecord[] {

    return this
      .getCapabilities()
      .filter(
        capability =>
          capability.type === type,
      );

  }


  getVerifiedCapabilities():
    readonly MysticCapabilityRecord[] {

    return this
      .getCapabilities()
      .filter(
        capability =>
          Boolean(
            capability.evidence ||
            capability.checkpoint,
          ),
      );

  }


  getUnusedCapabilities():
    readonly MysticCapabilityRecord[] {

    return this
      .getCapabilities()
      .filter(
        capability =>
          !capability.usedBy ||
          capability.usedBy.length === 0,
      );

  }

}


export const mysticMemoryCapabilityService =
  new MysticMemoryCapabilityService();