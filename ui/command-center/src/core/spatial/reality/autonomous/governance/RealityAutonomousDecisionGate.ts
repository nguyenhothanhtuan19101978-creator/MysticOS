export class RealityAutonomousDecisionGate {


static evaluate(
decision:any
){


return {


allowed:
decision.requiresGovernance
?
false
:
true,


decision

};


}

}
