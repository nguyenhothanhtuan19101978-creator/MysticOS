export class MysticOSEntitySyncValidator {


validate(
sync: { realityState: unknown; spatialState: unknown; rendererState: unknown }
){

return (

sync.realityState !== undefined &&

sync.spatialState !== undefined &&

sync.rendererState !== undefined

);


}


}
