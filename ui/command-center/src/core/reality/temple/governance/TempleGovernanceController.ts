
import {
TempleGovernanceRuleEngine
}
from "./TempleGovernanceRuleEngine";


import {
TempleWorldDecisionEngine
}
from "./TempleWorldDecisionEngine";



export class TempleGovernanceController {



private ruleEngine:
TempleGovernanceRuleEngine;


private decisionEngine:
TempleWorldDecisionEngine;



constructor(){


this.ruleEngine =
new TempleGovernanceRuleEngine();


this.decisionEngine =
new TempleWorldDecisionEngine();


}



govern(
state:any,
rules:any[]
){


const activeRules =
this.ruleEngine.evaluate(
rules
);



const decision =
this.decisionEngine.decide(
state
);



return {


activeRules,

decision


};


}


}

