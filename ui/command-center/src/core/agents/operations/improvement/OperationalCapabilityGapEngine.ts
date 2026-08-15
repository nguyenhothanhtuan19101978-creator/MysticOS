import type {
    OperationalCapabilityGap
} from "./OperationalCapabilityGap";

export class OperationalCapabilityGapEngine {

    detect(
        capabilities:string[]
    ):OperationalCapabilityGap[] {

        const gaps:OperationalCapabilityGap[] = [];

        if (
            !capabilities.includes(
                "CROSS_WORKSHEET_CORRELATION"
            )
        ) {

            gaps.push({

                gapId:
                    "gap-cross-worksheet-correlation",

                capability:
                    "CROSS_WORKSHEET_CORRELATION",

                severity:
                    "HIGH",

                description:
                    "Agent cannot yet correlate operational data across worksheets."

            });

        }

        if (
            !capabilities.includes(
                "ANOMALY_DETECTION"
            )
        ) {

            gaps.push({

                gapId:
                    "gap-anomaly-detection",

                capability:
                    "ANOMALY_DETECTION",

                severity:
                    "MEDIUM",

                description:
                    "Agent lacks operational anomaly detection capability."

            });

        }

        return gaps;

    }

}
