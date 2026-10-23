export class MysticOSRealityLayerCompositionAdapter {



compose(
layers:any[]
){

return {


id:
"mysticos-reality-instance",


layers:
layers.map(
layer=>layer.id
),


state:
"composed",


active:true


};


}


}
