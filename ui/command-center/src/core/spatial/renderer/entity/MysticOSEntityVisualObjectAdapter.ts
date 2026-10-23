import type {
MysticOSEntityGeometryContract
}
from "./MysticOSEntityGeometryContract";


export class MysticOSEntityVisualObjectAdapter {


create(
geometry:MysticOSEntityGeometryContract
){


return {


id:
geometry.id,


type:
"entity-visual-object",


geometry


};


}


}
