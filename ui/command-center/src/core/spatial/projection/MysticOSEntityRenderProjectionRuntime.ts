import type {
MysticOSEntityRenderProjectionContract
}
from "./MysticOSEntityRenderProjectionContract";


export class MysticOSEntityRenderProjectionRuntime {


private projections =
new Map<
string,
MysticOSEntityRenderProjectionContract
>();



project(
entityId:string
)
{

const projection:
MysticOSEntityRenderProjectionContract = {


entityId,


nodeId:
`entity-node-${entityId}`,


visualId:
`entity-visual-${entityId}`,


position:{

x:0,

y:0,

z:0

},


visible:true


};



this.projections.set(
entityId,
projection
);


return projection;

}



getAll(){

return Array.from(
this.projections.values()
);

}


}
