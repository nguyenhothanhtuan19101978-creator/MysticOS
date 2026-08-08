import type {

    ConstitutionIntelligenceAwarenessRecord

} from "./ConstitutionIntelligenceAwarenessContract";


import type {

    ConstitutionIntelligenceRegistrySnapshot

} from "../registry/ConstitutionIntelligenceRegistryCoordinatorContract";



export class ConstitutionIntelligenceStateAggregationEngine {



    aggregate(

        snapshot:

            ConstitutionIntelligenceRegistrySnapshot

    ):

        ConstitutionIntelligenceAwarenessRecord {



        const healthyModuleCount =

            snapshot.health.filter(

                health =>

                    health.healthStatus === "HEALTHY"

            ).length;





        const degradedModuleCount =

            snapshot.health.filter(

                health =>

                    health.healthStatus === "WARNING"

            ).length;





        const criticalModuleCount =

            snapshot.health.filter(

                health =>

                    health.healthStatus === "CRITICAL"

            ).length;





        const moduleCount =

            snapshot.modules.length;





        const confidence =

            moduleCount === 0

                ? 0

                :

                Number(

                    (

                        snapshot.health.reduce(

                            (

                                total,

                                health

                            ) =>

                                total + health.confidence,

                            0

                        )

                        /

                        snapshot.health.length

                    )

                    .toFixed(2)

                );





        const intelligenceState =


            criticalModuleCount > 0

                ? "CRITICAL"


                : degradedModuleCount > 0

                    ? "DEGRADED"


                    : "STABLE";





        return {


            awarenessId:

                `AWARENESS-${Date.now()}`,


            intelligenceState,


            moduleCount,


            healthyModuleCount,


            degradedModuleCount,


            criticalModuleCount,


            confidence,


            generatedAt:

                Date.now()

        };

    }

}