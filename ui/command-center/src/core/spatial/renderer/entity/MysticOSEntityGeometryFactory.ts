import type {
MysticOSEntityGeometryContract
}
from "./MysticOSEntityGeometryContract";


export class MysticOSEntityGeometryFactory {


create(
entityId:string
)
:MysticOSEntityGeometryContract {


return {


id:
`geometry-${entityId}`,


entityId,


shape:
"spatial-core",


transform:{

x:0,

y:0,

z:0

},


visible:true


};


}


}
