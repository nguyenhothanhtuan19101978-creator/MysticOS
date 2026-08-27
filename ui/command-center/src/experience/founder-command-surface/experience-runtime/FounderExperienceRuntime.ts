import type { FounderExperienceRuntimeState,
} from "./FounderExperienceRuntimeState";


export interface FounderExperienceSignal {

  source: string;

  message: string;

  createdAt: number;

}



export class FounderExperienceRuntime {

  private state:
    FounderExperienceRuntimeState;




  constructor(
  state: FounderExperienceRuntimeState
) {

  this.state = state;

}



  activate(
    domain: string
  ) {
this.state = {

      ...this.state,

      status:
        "ACTIVE",

      activeDomain:
        domain,

      updatedAt:
        Date.now(),

    };

  }



  receiveSignal(
    signal:
      FounderExperienceSignal
  ) {
this.state = {

      ...this.state,

      status:
        "REFLECTING",

      lastSignal:
        signal.message,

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




