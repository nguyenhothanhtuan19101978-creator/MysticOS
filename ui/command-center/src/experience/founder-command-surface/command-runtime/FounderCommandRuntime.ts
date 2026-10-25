import type { FounderCommandRuntimeState,
} from "./FounderCommandRuntimeState";


export class FounderCommandRuntime {

  private state:
    FounderCommandRuntimeState;




  constructor(
  state: FounderCommandRuntimeState
) {

  this.state = state;

}



  bindCommand(
    commandType: string,
    payload: string
  ) {
this.state = {

      ...this.state,

      status:
        "BOUND",

      commandType,

      payload,

      updatedAt:
        Date.now(),

    };

  }



  prepare() {
this.state = {

      ...this.state,

      status:
        "READY",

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




