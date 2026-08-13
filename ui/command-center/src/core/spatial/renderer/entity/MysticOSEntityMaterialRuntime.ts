import type {
MysticOSEntityMaterialRuntimeContract
}
from "./MysticOSEntityMaterialRuntimeContract";


export class MysticOSEntityMaterialRuntime {


private materials =
new Map<
string,
MysticOSEntityMaterialRuntimeContract
>();



bind(
material:MysticOSEntityMaterialRuntimeContract
){

this.materials.set(
material.entityId,
material
);

}



update(
entityId:string,
state:Partial<MysticOSEntityMaterialRuntimeContract>
){

const current =
this.materials.get(entityId);


if(!current){

return;

}


this.materials.set(
entityId,
{

...current,

...state

}

);

}



get(
entityId:string
){

return this.materials.get(entityId);

}


}
