
import {
TempleCommandDecisionEngine
}
from "./TempleCommandDecisionEngine";


import {
TempleCommandRouter
}
from "./TempleCommandRouter";



export class TempleCivilizationCommandCenter {



private decision:
TempleCommandDecisionEngine;


private router:
TempleCommandRouter;



constructor(){


this.decision =
new TempleCommandDecisionEngine();


this.router =
new TempleCommandRouter();


}



command(
input: Parameters<TempleCommandDecisionEngine["decide"]>[0]
){


const result =
this.decision.decide(
input
);



if(result.approved){

this.router.route(
input
);

}



return result;


}


}

