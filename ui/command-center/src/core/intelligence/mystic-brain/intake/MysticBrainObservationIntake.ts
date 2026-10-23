import type {
  ObservationInputRecord
} from "./ObservationInputRecord";


export interface ObservationPacket {

  source:
    "MYSTIC_EYE";

  contextCount:
    number;

  state:
    "STABLE"
    | "CHANGING"
    | "EVOLVING";
}


export class MysticBrainObservationIntake {


  receive(
    packet: ObservationPacket
  ): ObservationInputRecord {


    return {

      source:
        packet.source,

      type:
        "OBSERVATION_INPUT_RECORD",

      payload: {

        contextCount:
          packet.contextCount,

        state:
          packet.state
      },

      timestamp:
        new Date().toISOString(),

      authority:
        "OBSERVATION_INPUT_ONLY"
    };
  }
}
