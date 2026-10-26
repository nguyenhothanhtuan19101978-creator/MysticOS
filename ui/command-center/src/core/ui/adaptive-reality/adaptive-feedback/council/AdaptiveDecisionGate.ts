export class AdaptiveDecisionGate {


approve(reasoning:{ learning: unknown }){


return {


decision:
"ALLOW",


reason:

reasoning.learning


};


}


}

