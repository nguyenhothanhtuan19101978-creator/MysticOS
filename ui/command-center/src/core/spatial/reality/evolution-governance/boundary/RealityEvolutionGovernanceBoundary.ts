export class RealityEvolutionGovernanceBoundary {


static validate(
decision:{ decision: string }
){


return {


constitutionAligned:
decision.decision !== "deny",


decision

};


}

}
