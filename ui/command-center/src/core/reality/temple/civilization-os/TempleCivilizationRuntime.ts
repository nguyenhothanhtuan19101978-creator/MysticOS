
import type {
TempleOperatingModule
}
from "./TempleOperatingModule";


export class TempleCivilizationRuntime {



private modules:
TempleOperatingModule[];



constructor(){

this.modules=[];

}



load(
module:TempleOperatingModule
){

this.modules.push(
module
);

}



execute(){

return {


activeModules:
this.modules.filter(
m=>m.enabled
).length,


timestamp:
Date.now()


};


}


}

