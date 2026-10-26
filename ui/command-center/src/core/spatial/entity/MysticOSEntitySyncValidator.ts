export class MysticOSEntitySyncValidator {


validate(
sync:{ realityState: string; spatialState: string; rendererState: string }
){

return (

sync.realityState !== undefined &&

sync.spatialState !== undefined &&

sync.rendererState !== undefined

);


}


}
