import type { FounderDataExchangeGovernanceState } from "./FounderDataExchangeGovernanceState";


export class FounderDataExchangeGovernanceSurface {

  private state: FounderDataExchangeGovernanceState;


  constructor(
    state: FounderDataExchangeGovernanceState
  ) {

    this.state = state;

  }


  getState(): FounderDataExchangeGovernanceState {

    return this.state;

  }


  updateState(
    state: FounderDataExchangeGovernanceState
  ): void {

    this.state = state;

  }

}

