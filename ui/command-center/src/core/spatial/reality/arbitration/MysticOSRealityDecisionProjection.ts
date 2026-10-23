export class MysticOSRealityDecisionProjection {



project(
decision:any
){

return {


layer:
decision.winner,


mutation:
decision.action,


approved:
decision.state === "approved"


};


}


}
