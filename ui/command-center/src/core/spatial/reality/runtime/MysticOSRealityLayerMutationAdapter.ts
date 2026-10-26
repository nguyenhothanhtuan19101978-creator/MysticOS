export class MysticOSRealityLayerMutationAdapter {



apply(
layer:{ id: unknown; state: unknown },
update:{ state: unknown }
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
