import type {
MysticOSRealityKernelContract
}
from "./MysticOSRealityKernelContract";


export class MysticOSRealityUnifiedKernel {



private realities =
new Map<
string,
MysticOSRealityKernelContract
>();



initialize(
reality:MysticOSRealityKernelContract
){

this.realities.set(
reality.realityId,
reality
);

}



update(
realityId:string,
state:string
){

const reality =
this.realities.get(
realityId
);


if(!reality)
return;


this.realities.set(
realityId,
{

...reality,

runtimeState:
state

}

);

}



get(
realityId:string
){

return this.realities.get(
realityId
);

}



all(){

return Array.from(
this.realities.values()
);

}


}
