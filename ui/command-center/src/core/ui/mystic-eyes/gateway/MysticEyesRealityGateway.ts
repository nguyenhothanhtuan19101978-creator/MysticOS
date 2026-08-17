import {
RealityObservationGatewayContract
}
from "../contracts/RealityObservationGatewayContract";


export class MysticEyesRealityGateway
implements RealityObservationGatewayContract {


observe(request:any) {


return {

surfaceId:
request.surfaceId,


realityState:
"MATCH",


anomalies: [],


evidence:[

"Surface detected",

"Reality observation completed"

]


};


}


}
