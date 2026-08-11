import type {
  StrategicAwarenessCommandGovernanceResult,
  StrategicAwarenessGovernanceEvidenceReference
} from "./StrategicAwarenessCommandGovernanceContract";



export interface StrategicAwarenessCommandGovernanceEvidenceIntegration {

  createEvidenceReference(
    result:
    StrategicAwarenessCommandGovernanceResult
  ):
    StrategicAwarenessGovernanceEvidenceReference;


}



export class StrategicAwarenessCommandGovernanceEvidenceIntegrationImpl
implements StrategicAwarenessCommandGovernanceEvidenceIntegration {



  createEvidenceReference(
    result:
    StrategicAwarenessCommandGovernanceResult
  ):
  StrategicAwarenessGovernanceEvidenceReference {


    return {

      evidenceId:
        result.evidence.evidenceId,

      commandId:
        result.evidence.commandId,

      timestamp:
        result.timestamp

    };

  }


}



export const strategicAwarenessCommandGovernanceEvidenceIntegration =
new StrategicAwarenessCommandGovernanceEvidenceIntegrationImpl();

