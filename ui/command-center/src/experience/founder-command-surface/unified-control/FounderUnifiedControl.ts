import type { FounderUnifiedControlState,
} from "./FounderUnifiedControlState";


export interface UnifiedFounderCommand {

  sessionId: string;

  mode: string;

  target?: string;

  source:
    "FOUNDER_SURFACE";

}



export class FounderUnifiedControl {

  private state:
    FounderUnifiedControlState;




  constructor(
  state: FounderUnifiedControlState
) {

  this.state = state;

}



  activateAssetOperation(
    target: string
  ): UnifiedFounderCommand {


    this.state = {

      ...this.state,

      mode:
        "ASSET_OPERATION",

      activeTarget:
        target,

      updatedAt:
        Date.now(),

    };


    return this.createCommand();

  }



  activateDecisionOperation(
    target: string
  ): UnifiedFounderCommand {


    this.state = {

      ...this.state,

      mode:
        "DECISION_OPERATION",

      activeTarget:
        target,

      updatedAt:
        Date.now(),

    };


    return this.createCommand();

  }



  activateCombinedMode(
    target: string
  ): UnifiedFounderCommand {


    this.state = {

      ...this.state,

      mode:
        "COMBINED",

      activeTarget:
        target,

      updatedAt:
        Date.now(),

    };


    return this.createCommand();

  }



  private createCommand():

  UnifiedFounderCommand {


    return {

      sessionId:
        this.state.sessionId,

      mode:
        this.state.mode,

      target:
        this.state.activeTarget,

      source:
        "FOUNDER_SURFACE",

    };

  }



  getState() {
return this.state;

  }

}





