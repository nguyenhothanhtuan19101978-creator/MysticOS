
import type {
TempleCivilizationNode
}
from "./TempleCivilizationNode";


export class TempleNetworkCoordinationEngine {


coordinate(
nodes:TempleCivilizationNode[]
){


return nodes.filter(
node =>
node.status === "ONLINE"
);


}


}

