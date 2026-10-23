import type {
  MysticArchitectureNodeStatus,
} from "./MysticArchitectureNodeContract";


class MysticArchitectureStatusRegistry {

  private readonly states =
    new Map<string, MysticArchitectureNodeStatus>();


  register(
    nodeId: string,
    status: MysticArchitectureNodeStatus,
  ): void {

    this.states.set(
      nodeId,
      status,
    );

  }


  get(
    nodeId: string,
  ):
    MysticArchitectureNodeStatus | undefined {

    return this.states.get(nodeId);

  }


  all() {

    return Array.from(
      this.states.entries(),
    );

  }

}


export const mysticArchitectureStatusRegistry =
  new MysticArchitectureStatusRegistry();