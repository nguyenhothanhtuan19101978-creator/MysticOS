
import type {
TempleIntelligenceNode
}
from "./TempleIntelligenceNode";


export class TempleFederationRegistry {


private nodes:
TempleIntelligenceNode[];



constructor(){

this.nodes=[];

}



register(
node:TempleIntelligenceNode
){

this.nodes.push(
node
);

}



list(){

return this.nodes;

}


}

