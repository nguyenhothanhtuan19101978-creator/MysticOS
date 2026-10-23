/**
 * MCK-BRIDGE-002.2.3
 * State Sync Evidence Collector
 */

import type {
    StateSyncEvidenceContract
} from "./StateSyncEvidenceContract";


export class StateSyncEvidenceCollector {


    private records:
        StateSyncEvidenceContract[] = [];


    collect(
        evidence: StateSyncEvidenceContract
    ): void {

        this.records.push(evidence);

    }


    list():
        StateSyncEvidenceContract[] {

        return [
            ...this.records
        ];

    }

}