import type {
    MysticOSArchitectDissent
} from "./MysticOSArchitectDissent";

export interface MysticOSArchitectAdversarialSummary {

    pairId:string;

    totalDissents:number;

    unresolved:number;

    arbitrationRequired:number;

    critical:number;

    high:number;

    medium:number;

    low:number;

    requiresConstitutionalReview:boolean;

}

export class MysticOSArchitectAdversarialSummaryAdapter {

    summarize(
        pairId:string,
        dissents:MysticOSArchitectDissent[]
    ):MysticOSArchitectAdversarialSummary {

        const relevant =
            dissents.filter(
                dissent =>
                    dissent.pairId ===
                    pairId
            );

        const critical =
            relevant.filter(
                dissent =>
                    dissent.severity ===
                    "CRITICAL"
            ).length;

        const high =
            relevant.filter(
                dissent =>
                    dissent.severity ===
                    "HIGH"
            ).length;

        const medium =
            relevant.filter(
                dissent =>
                    dissent.severity ===
                    "MEDIUM"
            ).length;

        const low =
            relevant.filter(
                dissent =>
                    dissent.severity ===
                    "LOW"
            ).length;

        return {

            pairId,

            totalDissents:
                relevant.length,

            unresolved:
                relevant.filter(
                    dissent =>
                        dissent.unresolved
                ).length,

            arbitrationRequired:
                relevant.filter(
                    dissent =>
                        dissent.requiresArbitration
                ).length,

            critical,

            high,

            medium,

            low,

            requiresConstitutionalReview:
                critical >
                0 ||
                high >
                0

        };

    }

}
