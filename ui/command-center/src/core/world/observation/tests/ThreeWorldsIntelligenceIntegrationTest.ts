import type {
    WorldStateContract
} from "../../state/WorldStateContract";


import {
    WorldStateIntelligenceEngine
} from "../WorldStateIntelligenceEngine";


import {
    CrossWorldPatternAnalyzer
} from "../CrossWorldPatternAnalyzer";


import type {
    WorldObservationContract
} from "../WorldObservationContract";


import {
    ConstitutionIntelligenceGuard
} from "../../constitution/ConstitutionIntelligenceGuard";



export class ThreeWorldsIntelligenceIntegrationTest {



    run() {


        const stateEngine =
            new WorldStateIntelligenceEngine();



        const patternAnalyzer =
            new CrossWorldPatternAnalyzer();



        const constitutionGuard =
            new ConstitutionIntelligenceGuard();




        const machineState:
            WorldStateContract =
        {

            stateId:
                "MACHINE-001",


            world:
                "MACHINE_WORLD",


            status:
                "DEGRADED",


            version:
                1,


            data:
            {
                runtime:
                    "LATENCY_HIGH"
            },


            evidenceId:
                "EXECUTION-001",


            updatedAt:
                Date.now()

        };




        const machineResult =
            stateEngine.analyze(
                machineState
            );



        const constitutionObservation:
            WorldObservationContract =
        {

            observationId:
                "CONSTITUTION-001",


            world:
                "CONSTITUTION_WORLD",


            observationType:
                "GOVERNANCE_STATUS",


            severity:
                "WARNING",


            description:
                "Governance pressure detected",


            timestamp:
                Date.now()

        };




        const pattern =
            patternAnalyzer.analyze(

                [

                    machineResult.observation,

                    constitutionObservation

                ]

            );




        const guard =
            constitutionGuard.evaluate(

                pattern

            );




        return {


            observationCreated:
                !!machineResult.observation,


            patternDetected:
                pattern.patternDetected,


            governanceEvaluated:
                !!guard,


            riskLevel:
                guard.riskLevel,


            confidence:
                guard.confidence

        };

    }

}