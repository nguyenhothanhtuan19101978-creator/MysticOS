export class MysticOSCivilizationLightingAdapter {


adapt(
state:any
){

return {


intensity:
state.awareness ?? 0.5,


mode:
"civilization-aware"


};


}


}
