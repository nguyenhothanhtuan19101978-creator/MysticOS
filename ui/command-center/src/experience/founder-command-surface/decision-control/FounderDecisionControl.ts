import type { FounderDecisionControlState,
} from "./FounderDecisionControlState";


export interface FounderDecisionCommand {

  decisionId: string;

  statement: string;

  source:
    "FOUNDER_SURFACE";

}



export class FounderDecisionControl {

  private state:
    FounderDecisionControlState;




  constructor(
  state: FounderDecisionControlState
) {

  this.state = state;

}


  createDecision(
    statement: string
  ): FounderDecisionCommand {


    this.state = {

      ...this.state,

      statement,

      status:
        "DRAFT",

      updatedAt:
        Date.now(),

    };


    return {

      decisionId:
        this.state.decisionId,

      statement,

      source:
        "FOUNDER_SURFACE",

    };

  }



  confirm() {
this.state = {

      ...this.state,

      status:
        "CONFIRMED",

      updatedAt:
        Date.now(),

    };

  }



  forwardToDomain() {
this.state = {

      ...this.state,

      status:
        "FORWARDED",

      updatedAt:
        Date.now(),

    };

  }



  complete() {
this.state = {

      ...this.state,

      status:
        "COMPLETED",

      updatedAt:
        Date.now(),

    };

  }



  getState() {
return this.state;

  }

}





