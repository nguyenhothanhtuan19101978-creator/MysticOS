export class MysticOSWorldIntelligenceVisualAdapter {


adapt(
projection:any
){

return {


lightingResponse:
projection.adaptationLevel,


atmosphereResponse:
projection.environmentMode,


zoneResponse:
projection.adaptive


};


}


}
