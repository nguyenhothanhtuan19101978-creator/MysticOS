import type {
  MysticCapabilityRecord,
  MysticCapabilityRegistry,
} from "./MysticCapabilityRegistryContract";


export class DefaultMysticCapabilityRegistry
implements MysticCapabilityRegistry {


  private readonly capabilities:
    MysticCapabilityRecord[] = [];


  register(
    capability:
      MysticCapabilityRecord,
  ): void {

    this.capabilities.push(
      capability,
    );

  }


  list():
    readonly MysticCapabilityRecord[] {

    return [
      ...this.capabilities,
    ];

  }

}