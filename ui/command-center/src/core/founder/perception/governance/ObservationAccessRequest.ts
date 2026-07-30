export interface ObservationAccessRequest {

  source:
    "MYSTIC_EYE";

  type:
    "OBSERVATION_ACCESS_REQUEST";


  payload: {

    contextAvailable:
      boolean;

  };


  timestamp:
    string;


  authority:
    "PERCEPTION_ONLY";
}
