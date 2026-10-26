export class MysticOSTempleMaterialProjection {



project(
materials:Array<Record<string, unknown>>
){

return {


surfaces:
materials.map(
item=>item.materialId
),


state:
"temple-surface-ready"


};


}


}
