
import type {
TempleIntelligenceCommand
}
from "./TempleIntelligenceCommand";


export class TempleCommandRouter {


private queue:
TempleIntelligenceCommand[];



constructor(){

this.queue=[];

}



route(
command:TempleIntelligenceCommand
){

this.queue.push(
command
);

}



execute(){

return this.queue;

}


}

