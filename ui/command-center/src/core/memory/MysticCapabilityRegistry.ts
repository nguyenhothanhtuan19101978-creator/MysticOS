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
  ):
    void {

    const existingIndex =
      this.capabilities.findIndex(
        existing =>
          existing.id === capability.id,
      );


    if (
      existingIndex >= 0
    ) {

      this.capabilities[
        existingIndex
      ] =
        capability;

      return;

    }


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


export const mysticCapabilityRegistry =
  new DefaultMysticCapabilityRegistry();