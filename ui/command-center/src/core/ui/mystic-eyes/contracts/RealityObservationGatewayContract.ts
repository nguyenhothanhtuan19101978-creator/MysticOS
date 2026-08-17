import {
 ObservationRequestContract
}
from "./ObservationRequestContract";


import {
 ObservationResponseContract
}
from "./ObservationResponseContract";


export interface RealityObservationGatewayContract {


 observe(
  request:
  ObservationRequestContract
 ):
 ObservationResponseContract;


}
