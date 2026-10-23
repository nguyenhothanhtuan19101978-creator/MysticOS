export class RealityAutonomousRuntimeAdapter {


executeProposal(
decision:any
){


return {

entityId:
decision.entityId,


status:
"proposal-created",


timestamp:
Date.now()

};


}

}
