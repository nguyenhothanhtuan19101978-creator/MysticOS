import type {
    StrategicAwarenessGovernanceRuntimeValidationEvidence
} from "./StrategicAwarenessCommandGovernanceRuntimeValidation";


import type {
    StrategicAwarenessIntelligenceSurface,
    StrategicAwarenessIntelligenceSurfaceProvider
} from "./StrategicAwarenessIntelligenceSurfaceContract";



export class StrategicAwarenessIntelligenceSurfaceAdapter
implements StrategicAwarenessIntelligenceSurfaceProvider {



    private evidence:
    StrategicAwarenessGovernanceRuntimeValidationEvidence | null = null;



    updateEvidence(
        evidence:
        StrategicAwarenessGovernanceRuntimeValidationEvidence
    ): void {

        this.evidence = evidence;

    }



    getSurface():
    StrategicAwarenessIntelligenceSurface {


        return {


            surfaceId:
                "STRATEGIC_AWARENESS_INTELLIGENCE_SURFACE",


            intelligenceLevel:
                this.evidence?.passed
                    ? "ACTIVE"
                    : "CRITICAL",



            metrics: [

                {

                    id:
                        "GOVERNANCE_VALIDATION",

                    name:
                        "Governance Runtime Validation",

                    value:
                        this.evidence?.passed
                            ? 1
                            : 0,

                    status:
                        this.evidence?.passed
                            ? "HEALTHY"
                            : "CRITICAL"

                }

            ],



            signals: [

                {

                    signalId:
                        this.evidence?.validationId
                        ??
                        "NO_SIGNAL",


                    source:
                        "GOVERNANCE_RUNTIME",


                    message:
                        this.evidence?.observation
                        ??
                        "No governance evidence available.",


                    timestamp:
                        Date.now()

                }

            ],



            timestamp:
                Date.now()

        };

    }

}



export const strategicAwarenessIntelligenceSurfaceAdapter =
new StrategicAwarenessIntelligenceSurfaceAdapter();

