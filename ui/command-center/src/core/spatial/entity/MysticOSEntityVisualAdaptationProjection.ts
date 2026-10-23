export class MysticOSEntityVisualAdaptationProjection {


project(
rule:any
){

return {


entityId:
rule.entityId,


scale:
rule.geometryScale,


aura:
rule.auraMultiplier,


light:
rule.lightResponse


};


}


}
