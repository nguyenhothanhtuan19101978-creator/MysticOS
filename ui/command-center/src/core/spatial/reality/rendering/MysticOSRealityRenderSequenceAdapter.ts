export class MysticOSRealityRenderSequenceAdapter {



create(
layers:any[]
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
