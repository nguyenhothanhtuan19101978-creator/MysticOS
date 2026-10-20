import type { UnifiedBootstrapReport } from "../bootstrap/report/UnifiedBootstrapReport";
/**
 * MysticOS Bootstrap Evidence Collector
 *
 * MXA-AUTO-002.B.2
 *
 * Collects read-only evidence.
 */


export class BootstrapEvidenceCollector {



    collect(
        bootstrapReport:ReturnType<UnifiedBootstrapReport["generate"]>
    ){


        return {


            source:
                "BOOTSTRAP_RUNTIME",


            timestamp:
                new Date().toISOString(),


            evidence:
            {

                systemHealth:
                    bootstrapReport.systemHealth,


                checks:
                    bootstrapReport.checks,


                council:
                    bootstrapReport.council

            }


        };


    }


}
