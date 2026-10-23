
import {
TempleAgentCommunicationBus
}
from "./TempleAgentCommunicationBus";


import {
TempleNetworkCoordinationEngine
}
from "./TempleNetworkCoordinationEngine";



export class TempleCivilizationNetworkController {


private bus:
TempleAgentCommunicationBus;


private coordinator:
TempleNetworkCoordinationEngine;



constructor(){


this.bus =
new TempleAgentCommunicationBus();


this.coordinator =
new TempleNetworkCoordinationEngine();


}



synchronize(
nodes:any[]
){


const active =
this.coordinator.coordinate(
nodes
);



return {


activeNodes:
active.length,


messages:
this.bus.consume()


};


}


}

