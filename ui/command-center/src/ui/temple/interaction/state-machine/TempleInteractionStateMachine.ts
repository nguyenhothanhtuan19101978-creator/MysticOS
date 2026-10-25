import type {
  TempleInteractionState,
  TempleInteractionEvent,
  TempleStateTransition,
} from "./TempleInteractionStateMachineContract";

class TempleInteractionStateMachine {
  private state: TempleInteractionState = "IDLE";

  transition(event: TempleInteractionEvent): TempleStateTransition {
    const previous = this.state;

    switch (event) {
      case "ENTER":
        this.state = "FOCUS";

        break;

      case "OPEN":
        this.state = "ACTIVE";

        break;

      case "SELECT":
        this.state = "SELECTED";

        break;

      case "LEAVE":
        this.state = "IDLE";

        break;
    }

    return {
      previous,

      event,

      current: this.state,
    };
  }

  getState() {
    return this.state;
  }

  reset() {
    this.state = "IDLE";
  }
}

export const templeInteractionStateMachine =
  new TempleInteractionStateMachine();
