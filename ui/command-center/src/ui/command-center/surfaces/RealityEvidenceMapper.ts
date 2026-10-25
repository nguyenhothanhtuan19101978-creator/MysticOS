/**
 * MysticOS Reality Evidence Mapper
 *
 * MCK-UI-REALITY-010
 *
 * Projects observable evidence into
 * the Living Reality visualization layer.
 *
 * IMPORTANT:
 *
 * Evidence does NOT mutate Reality.
 * Reality remains the source of truth.
 */

import type {
    CommandEvidenceItem,
} from "./CommandEvidenceMapper";


export interface RealityEvidenceSignal {

    id:
        string;

    action:
        string;

    status:
        string;

    source:
        string;

    message:
        string;

    timestamp:
        string;

    intensity:
        number;

    state:
        "QUIET"
        | "ACTIVE"
        | "SUCCESS"
        | "FAILED"
        | "DENIED";

}


export function mapEvidenceToRealitySignal(

    evidence:
        CommandEvidenceItem[]

):
RealityEvidenceSignal[] {

    return evidence.map(

        item => {

            const intensity =
                item.status === "SUCCESS"
                    ? 1
                    : item.status === "FAILED"
                        ? 0.85
                        : item.status === "DENIED"
                            ? 0.65
                            : 0.25;


            const state =
                item.status === "SUCCESS"
                    ? "SUCCESS"
                    : item.status === "FAILED"
                        ? "FAILED"
                        : item.status === "DENIED"
                            ? "DENIED"
                            : "ACTIVE";


            return {

                id:
                    item.id,

                action:
                    item.action,

                status:
                    item.status,

                source:
                    item.source,

                message:
                    item.message,

                timestamp:
                    item.timestamp,

                intensity,

                state,

            };

        }

    );

}