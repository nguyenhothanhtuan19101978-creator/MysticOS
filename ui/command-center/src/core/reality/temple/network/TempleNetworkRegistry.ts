
import type {
TempleCivilizationNode
}
from "./TempleCivilizationNode";


export class TempleNetworkRegistry {


private nodes:
TempleCivilizationNode[];



constructor(){

this.nodes=[];

}



register(
node:TempleCivilizationNode
){

this.nodes.push(
node
);

}



list(){

return this.nodes;

}


}

