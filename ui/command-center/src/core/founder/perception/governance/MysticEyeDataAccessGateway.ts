import type {
  ObservationAccessRequest
} from "./ObservationAccessRequest";


export interface ObservationAccessGrant {

  source:
    "MYSTIC_EYE_GATEWAY";

  type:
    "OBSERVATION_ACCESS_GRANTED";

  target:
    "MYSTIC_BRAIN";

  authority:
    "CONTROLLED_OBSERVATION_ACCESS";

  timestamp:
    string;
}


export class MysticEyeDataAccessGateway {


  authorize(
    request: ObservationAccessRequest
  ): ObservationAccessGrant {


    if (
      request.source !== "MYSTIC_EYE" ||
      request.authority !== "PERCEPTION_ONLY"
    ) {

      throw new Error(
        "INVALID_OBSERVATION_ACCESS_REQUEST"
      );

    }


    return {

      source:
        "MYSTIC_EYE_GATEWAY",

      type:
        "OBSERVATION_ACCESS_GRANTED",

      target:
        "MYSTIC_BRAIN",

      authority:
        "CONTROLLED_OBSERVATION_ACCESS",

      timestamp:
        new Date().toISOString()

    };
  }
}
