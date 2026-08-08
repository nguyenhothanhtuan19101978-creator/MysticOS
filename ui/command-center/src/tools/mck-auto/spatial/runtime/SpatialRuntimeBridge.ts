import type { SpatialValidationEvidence } from "../validation/SpatialValidationEvidence";


export interface SpatialRuntimeContext {

    sceneId: string;

    enabled: boolean;

    timestamp: number;

}



export interface SpatialRuntimeBridgeResult {

    success: boolean;

    context: SpatialRuntimeContext;

    evidence: SpatialValidationEvidence;

}



export class SpatialRuntimeBridge {


    initialize(
        evidence: SpatialValidationEvidence
    ): SpatialRuntimeBridgeResult {


        const context: SpatialRuntimeContext = {

            sceneId:
                `SPATIAL-SCENE-${Date.now()}`,


            enabled:
                evidence.passed,


            timestamp:
                Date.now()

        };


        return {

            success:
                evidence.passed,


            context,


            evidence

        };

    }

}