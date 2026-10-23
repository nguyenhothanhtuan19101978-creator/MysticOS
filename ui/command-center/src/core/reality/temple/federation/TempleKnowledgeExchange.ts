
import type {
TempleFederationMessage
}
from "./TempleFederationMessage";


export class TempleKnowledgeExchange {


private messages:
TempleFederationMessage[];



constructor(){

this.messages=[];

}



share(
message:TempleFederationMessage
){

this.messages.push(
message
);

}



receive(){

return this.messages;

}


}

