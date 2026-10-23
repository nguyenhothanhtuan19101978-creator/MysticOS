
import {
TempleKnowledgeExchange
}
from "./TempleKnowledgeExchange";


import {
TempleConsensusEngine
}
from "./TempleConsensusEngine";



export class TempleFederationController {


private exchange:
TempleKnowledgeExchange;


private consensus:
TempleConsensusEngine;



constructor(){


this.exchange =
new TempleKnowledgeExchange();


this.consensus =
new TempleConsensusEngine();


}



federate(
nodes:any[]
){


return {


consensus:
this.consensus.evaluate(
nodes
),


knowledge:
this.exchange.receive()


};


}


}

