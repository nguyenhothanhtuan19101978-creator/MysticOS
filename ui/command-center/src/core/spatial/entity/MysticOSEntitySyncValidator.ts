export class MysticOSEntitySyncValidator {


validate(
sync:any
){

return (

sync.realityState !== undefined &&

sync.spatialState !== undefined &&

sync.rendererState !== undefined

);


}


}
