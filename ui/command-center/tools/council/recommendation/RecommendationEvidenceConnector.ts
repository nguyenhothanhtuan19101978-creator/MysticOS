/**
 * MysticOS Recommendation Evidence Connector
 *
 * MXA-AUTO-002.B.2
 */


import {
    BootstrapEvidenceCollector
}
from "../evidence/BootstrapEvidenceCollector";


export class RecommendationEvidenceConnector {



    connect(
        bootstrapReport:any
    ){


        return new BootstrapEvidenceCollector()
            .collect(
                bootstrapReport
            );


    }


}
