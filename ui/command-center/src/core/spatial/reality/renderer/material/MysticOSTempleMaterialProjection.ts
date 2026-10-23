export class MysticOSTempleMaterialProjection {



project(
materials:any[]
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
