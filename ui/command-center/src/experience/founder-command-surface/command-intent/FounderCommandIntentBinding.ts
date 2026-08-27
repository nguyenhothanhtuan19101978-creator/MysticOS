import type { FounderCommandIntent,
} from "./FounderCommandIntent";


export interface BoundFounderCommand {

  commandType: string;

  payload: string;

  source: "FOUNDER_SURFACE";

}



export class FounderCommandIntentBinding {


  bind(
    intent: FounderCommandIntent
  ): BoundFounderCommand {


    return {

      commandType:
        intent.type,


      payload:
        intent.instruction,


      source:
        "FOUNDER_SURFACE",

    };

  }

}


