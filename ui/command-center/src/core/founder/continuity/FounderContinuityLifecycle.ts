import type {
  FounderContinuityState,
} from "./FounderContinuityState";

import type {
  FounderContinuityIntent,
} from "./FounderContinuityIntentContract";


export class FounderContinuityLifecycle {

  private state: FounderContinuityState;


  constructor(
    state: FounderContinuityState
  ) {
    this.state = state;
  }


  handle(
    _intent: FounderContinuityIntent
  ): void {

    void _intent;

    // Lifecycle processing hook.
    // State mutation will be handled by runtime layer.
  }


  activate(): void {

    this.state = {
      ...this.state,
    };

  }


  deactivate(): void {

    this.state = {
      ...this.state,
    };

  }


  getState(): FounderContinuityState {

    return this.state;

  }

}
