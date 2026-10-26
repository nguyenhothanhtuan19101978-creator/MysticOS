export class MysticOSEntityVisualAdaptationProjection {


project(
rule:{ entityId: string; geometryScale: unknown; auraMultiplier: unknown; lightResponse: unknown }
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
