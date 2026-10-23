/**
 * MysticOS Runtime Protocol Evidence Surface
 *
 * MCK-029A.5.15
 *
 * Exposes read-only evidence snapshot
 * for Awareness and Intelligence layers.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - healing logic
 * - governance decision logic
 */


import type {
    RuntimeProtocolEvidence
} from "./RuntimeProtocolEvidence";


import {
    RuntimeProtocolEvidenceQuery
} from "./RuntimeProtocolEvidenceQuery";




export interface RuntimeProtocolEvidenceSnapshot {


    /**
     * Total evidence count
     */
    totalEvidence:
        number;



    /**
     * Latest captured evidence
     */
    latestEvidence:
        RuntimeProtocolEvidence | undefined;



    /**
     * Evidence grouped by source
     */
    sourceSummary:
        Record<string, number>;

}




export class RuntimeProtocolEvidenceSurface {


    private readonly query:
        RuntimeProtocolEvidenceQuery;



    constructor(
        query: RuntimeProtocolEvidenceQuery
    ) {

        this.query = query;

    }



    /**
     * Build read-only evidence snapshot.
     */
    getSnapshot():
        RuntimeProtocolEvidenceSnapshot {


        const records =
            this.query
                .getBySource("RuntimeProtocol")
                .concat();



        const sourceSummary:
            Record<string, number> = {};



        for (const evidence of records) {

            sourceSummary[evidence.source] =
                (
                    sourceSummary[evidence.source] ?? 0
                ) + 1;

        }



        return {

            totalEvidence:
                this.query.count(),


            latestEvidence:
                this.query.getLatest(),


            sourceSummary

        };

    }

}