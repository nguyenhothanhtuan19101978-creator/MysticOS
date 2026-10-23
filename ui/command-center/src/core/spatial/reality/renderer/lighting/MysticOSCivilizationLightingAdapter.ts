export class MysticOSCivilizationLightingAdapter {


adapt(
state: { awareness?: number }
){

return {


intensity:
state.awareness ?? 0.5,


mode:
"civilization-aware"


};


}


}
