/**
 * MysticOS Runtime Protocol Evidence Query Layer
 *
 * MCK-029A.5.14
 *
 * Provides read-only access to Runtime Protocol evidence.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation logic
 * - evidence creation
 * - healing logic
 * - governance decision logic
 */


import type {
    RuntimeProtocolEvidence
} from "./RuntimeProtocolEvidence";


import {
    RuntimeProtocolEvidenceStore
} from "./RuntimeProtocolEvidenceStore";




export class RuntimeProtocolEvidenceQuery {


    private readonly store:
        RuntimeProtocolEvidenceStore;



    constructor(
        store: RuntimeProtocolEvidenceStore
    ) {

        this.store = store;

    }


    /**
     * Get latest evidence record.
     */
    getLatest():
        RuntimeProtocolEvidence | undefined {


        const records =
            this.store.getAll();


        return records.length > 0
            ? records[records.length - 1]
            : undefined;

    }



    /**
     * Query evidence by source.
     */
    getBySource(
        source: string
    ):
        RuntimeProtocolEvidence[] {


        return this.store
            .getAll()
            .filter(
                evidence =>
                    evidence.source === source
            );

    }



    /**
     * Query evidence by operation.
     */
    getByOperation(
        operationId: string
    ):
        RuntimeProtocolEvidence[] {


        return this.store
            .findByOperation(
                operationId
            );

    }



    /**
     * Count evidence records.
     */
    count():
        number {

        return this.store
            .getAll()
            .length;

    }


}