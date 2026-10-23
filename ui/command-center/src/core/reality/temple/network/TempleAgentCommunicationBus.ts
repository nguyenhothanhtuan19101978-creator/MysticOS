
import type {
TempleNetworkMessage
}
from "./TempleNetworkMessage";


export class TempleAgentCommunicationBus {


private messages:
TempleNetworkMessage[];



constructor(){

this.messages=[];

}



publish(
message:TempleNetworkMessage
){

this.messages.push(
message
);

}



consume(){

return this.messages;

}


}

