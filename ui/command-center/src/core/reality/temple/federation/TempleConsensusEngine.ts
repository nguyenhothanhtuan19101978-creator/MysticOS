
import type {
TempleIntelligenceNode
}
from "./TempleIntelligenceNode";


export class TempleConsensusEngine {


evaluate(
nodes:TempleIntelligenceNode[]
){


const active =
nodes.filter(
node =>
node.connected
);



return {


consensusLevel:
active.length /
Math.max(
nodes.length,
1
),


activeNodes:
active.length


};


}


}

