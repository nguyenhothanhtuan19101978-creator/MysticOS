import type {
MysticOSRealityUpdateContract
}
from "./MysticOSRealityUpdateContract";


export class MysticOSRealityDynamicUpdateRuntime {



private updates =
new Map<
string,
MysticOSRealityUpdateContract[]
>();



update(
change:MysticOSRealityUpdateContract
){

const list =
this.updates.get(
change.realityId
)
??
[];


list.push(
change
);


this.updates.set(
change.realityId,
list
);

}



history(
realityId:string
){

return this.updates.get(
realityId
)
??
[];

}



}
