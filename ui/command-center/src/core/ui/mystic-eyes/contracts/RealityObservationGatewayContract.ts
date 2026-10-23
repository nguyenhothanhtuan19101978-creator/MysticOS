import type {
    ObservationRequestContract
} from "./ObservationRequestContract";

import type {
    ObservationResponseContract
} from "./ObservationResponseContract";


export type {
    ObservationRequestContract,
    ObservationResponseContract,
};


export interface RealityObservationGatewayContract {


 observe(
  request:
  ObservationRequestContract
 ):
 ObservationResponseContract;


}
