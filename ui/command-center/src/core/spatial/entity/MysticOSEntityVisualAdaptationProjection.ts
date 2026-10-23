export class MysticOSEntityVisualAdaptationProjection {


project(
rule: { entityId: string; geometryScale: number; auraMultiplier: number; lightResponse: number }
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
