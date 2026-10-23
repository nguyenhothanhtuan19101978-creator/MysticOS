import type { FounderInteractionAction,
} from "./FounderInteractionAction";


export interface FounderInteractionIntent {

  intentId: string;

  action:
    FounderInteractionAction["type"];

  target?: string;

  instruction: string;

  source:
    "FOUNDER_INTERFACE";

  createdAt: number;

}



export class FounderInteractionLayer {


  createIntent(
    action:
      FounderInteractionAction

  ): FounderInteractionIntent {


    return {

      intentId:
        `intent-${Date.now()}`,

      action:
        action.type,

      target:
        action.target,

      instruction:
        action.instruction,

      source:
        "FOUNDER_INTERFACE",

      createdAt:
        Date.now(),

    };

  }



  validate(
    intent:
      FounderInteractionIntent

  ){

    return (

      intent.source ===
      "FOUNDER_INTERFACE"

      &&

      intent.instruction.length > 0

    );

  }

}


