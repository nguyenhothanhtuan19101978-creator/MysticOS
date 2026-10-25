import type { TempleInteractionDecision } from "./TempleInteractionIntelligenceCoordinatorContract";

import type { TempleCommandType } from "../router/TempleInteractionCommandRouterContract";

import type { TempleInteractionState } from "../state-machine/TempleInteractionStateMachineContract";

class TempleInteractionIntelligenceCoordinator {
  coordinate(
    command: TempleCommandType,

    currentState: TempleInteractionState,
  ): TempleInteractionDecision {
    let nextState = currentState;

    switch (command) {
      case "OPEN":
        nextState = "ACTIVE";

        break;

      case "SELECT":
        nextState = "SELECTED";

        break;

      case "FOCUS":
        nextState = "FOCUS";

        break;

      case "RESET":
        nextState = "IDLE";

        break;
    }

    return {
      command,

      previousState: currentState,

      nextState,

      reason: "MCK interaction coordination",
    };
  }
}

export const templeInteractionIntelligenceCoordinator =
  new TempleInteractionIntelligenceCoordinator();
