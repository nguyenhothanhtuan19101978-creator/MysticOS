/**
 * MysticOS Runtime Protocol History
 *
 * MCK-029A.5.3
 *
 * Stores Runtime Protocol evidence history.
 *
 * This file MUST NOT contain:
 * - execution logic
 * - transition logic
 * - domain logic
 * - event generation logic
 */



import type {
    RuntimeProtocolEvidence
} from "./RuntimeProtocolEvidence";







export class RuntimeProtocolHistory {





    private readonly records:
        RuntimeProtocolEvidence[] =
        [];









    record(

        evidence:
            RuntimeProtocolEvidence

    ):
    void {


        this.records.push(
            evidence
        );


    }









    get(

        operationId:
            string

    ):
    RuntimeProtocolEvidence[] {


        return this.records

            .filter(

                record =>

                    record.operationId === operationId

            )

            .map(

                record =>

                    ({
                        ...record
                    })

            );


    }









    all():
    RuntimeProtocolEvidence[] {


        return this.records

            .map(

                record =>

                    ({
                        ...record
                    })

            );


    }




}