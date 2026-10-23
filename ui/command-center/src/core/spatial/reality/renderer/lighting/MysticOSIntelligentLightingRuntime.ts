import type {
MysticOSLightingStateContract
}
from "./MysticOSLightingStateContract";


export class MysticOSIntelligentLightingRuntime {



private lights =
new Map<
string,
MysticOSLightingStateContract
>();



register(
light:MysticOSLightingStateContract
){

this.lights.set(
light.lightId,
light
);

}



update(
lightId:string,
state: Partial<MysticOSLightingStateContract>
){

const light =
this.lights.get(
lightId
);


if(!light)
return;


Object.assign(
light,
state
);

}



resolve(
lightId:string
){

return this.lights.get(
lightId
);

}



all(){

return Array.from(
this.lights.values()
);

}


}
