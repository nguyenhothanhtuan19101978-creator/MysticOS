export class MysticOSRealityLayerMutationAdapter {



apply(
layer:any,
update:any
){

return {


id:
layer.id,


previous:
layer.state,


current:
update.state,


updated:true


};


}


}
