export class MysticOSRealityRenderSequenceAdapter {



create(
layers:Array<Record<string, unknown>>
){

return {


sequence:
layers.map(
layer=>({

layer:
layer.layerId,

order:
layer.order

})
),


state:
"render-sequence-ready"


};


}


}
