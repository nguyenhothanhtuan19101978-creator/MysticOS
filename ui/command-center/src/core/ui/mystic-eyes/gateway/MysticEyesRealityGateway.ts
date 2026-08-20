import type {
    RealityObservationGatewayContract,
    ObservationRequestContract,
    ObservationResponseContract
}
from "../contracts/RealityObservationGatewayContract";


export class MysticEyesRealityGateway
implements RealityObservationGatewayContract {


observe(
    request: ObservationRequestContract
): ObservationResponseContract {


    return {

        surfaceId:
            request.surfaceId,


        realityState:
            "MATCH",


        anomalies:[],


        evidence:[]
    };

}

}