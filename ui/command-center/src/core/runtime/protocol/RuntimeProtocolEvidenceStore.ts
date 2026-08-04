/**
 * MysticOS Runtime Protocol Evidence Store
 *
 * MCK-029A.5.13
 *
 * Stores Runtime Protocol evidence records.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - mutation of evidence
 * - healing logic
 * - governance decision logic
 * - evidence interpretation
 */


import type {
    RuntimeProtocolEvidence
} from "./RuntimeProtocolEvidence";




export class RuntimeProtocolEvidenceStore {


    private readonly evidenceRecords:
        RuntimeProtocolEvidence[];



    constructor() {

        this.evidenceRecords = [];

    }



    /**
     * Append evidence record.
     *
     * Existing evidence is never modified.
     */
    add(
        evidence: RuntimeProtocolEvidence
    ): void {

        this.evidenceRecords.push(
            evidence
        );

    }



    /**
     * Return all evidence records.
     */
    getAll():
        RuntimeProtocolEvidence[] {

        return [
            ...this.evidenceRecords
        ];

    }



    /**
     * Find evidence by operation identifier.
     */
    findByOperation(
        operationId: string
    ):
        RuntimeProtocolEvidence[] {


        return this.evidenceRecords.filter(
            evidence =>
                evidence.operationId === operationId
        );

    }


}