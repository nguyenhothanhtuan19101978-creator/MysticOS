export class MysticOSRealityCompositionEngine {



compose(
layers:any[]
){

return {


realityId:
"mysticos-reality",


layers:
layers.map(
layer=>layer.id
),


state:
"composed"


};


}


}
