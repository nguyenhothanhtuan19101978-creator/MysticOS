import type { FounderOperationalSignal,
} from "./FounderOperationalSignal";


export interface FounderOperationalReflection {

  status: string;

  summary: string;

  timestamp: number;

}



export class FounderOperationalFeedback {


  createSignal(
    type:
      FounderOperationalSignal["type"],

    source: string,

    message: string

  ): FounderOperationalSignal {


    return {

      signalId:
        `signal-${Date.now()}`,

      type,

      source,

      message,

      createdAt:
        Date.now(),

    };

  }



  reflect(
    signal:
      FounderOperationalSignal

  ): FounderOperationalReflection {


    return {

      status:
        signal.type,

      summary:
        signal.message,

      timestamp:
        Date.now(),

    };

  }

}


