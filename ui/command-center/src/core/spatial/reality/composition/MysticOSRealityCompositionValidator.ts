export class MysticOSRealityCompositionValidator {



validate(
instance:any
){

return {


valid:
instance.layers.length > 0,


reason:
instance.layers.length > 0
?
"layers-present"
:
"empty-reality"


};


}


}
