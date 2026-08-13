
import type {
TempleIntelligenceCommand
}
from "./TempleIntelligenceCommand";


export class TempleCommandRegistry {


private commands:
TempleIntelligenceCommand[];



constructor(){

this.commands=[];

}



register(
command:TempleIntelligenceCommand
){

this.commands.push(
command
);

}



list(){

return this.commands;

}


}

