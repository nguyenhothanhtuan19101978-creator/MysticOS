export class MysticOSRealityCompositionEngine {



compose(
layers:Array<Record<string, unknown>>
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
