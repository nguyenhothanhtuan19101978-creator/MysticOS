import type {
    MysticOSArchitectImprovementOpportunity
} from "./MysticOSArchitectImprovementOpportunity";

export class MysticOSArchitectImprovementOpportunityDetector {

    detect(
        pairId:string,
        capabilityId:string,
        inputs:{
            regressions:number;
            dissentCount:number;
            confidence:number;
            performanceGap:number;
            successCount:number;
        }
    ):MysticOSArchitectImprovementOpportunity[] {

        const opportunities:
            MysticOSArchitectImprovementOpportunity[] = [];

        if (
            inputs.regressions > 0
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-regression",

                pairId,

                capabilityId,

                type:
                    "REGRESSION",

                description:
                    "Observed regression requires architectural improvement.",

                evidenceIds:[],

                confidence:
                    90,

                priority:
                    100,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        if (
            inputs.dissentCount >= 2
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-dissent",

                pairId,

                capabilityId,

                type:
                    "REPEATED_DISSENT",

                description:
                    "Repeated architect disagreement indicates an unresolved architectural issue.",

                evidenceIds:[],

                confidence:
                    85,

                priority:
                    80,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        if (
            inputs.confidence < 60
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-confidence",

                pairId,

                capabilityId,

                type:
                    "LOW_CONFIDENCE",

                description:
                    "Architect confidence is insufficient for reliable autonomous decisions.",

                evidenceIds:[],

                confidence:
                    90,

                priority:
                    70,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        if (
            inputs.performanceGap > 0
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-performance",

                pairId,

                capabilityId,

                type:
                    "PERFORMANCE_GAP",

                description:
                    "Observed capability performance remains below target.",

                evidenceIds:[],

                confidence:
                    80,

                priority:
                    60,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        if (
            inputs.successCount >= 3
        ){

            opportunities.push({

                opportunityId:
                    pairId +
                    "-" +
                    capabilityId +
                    "-success",

                pairId,

                capabilityId,

                type:
                    "REPEATED_SUCCESS",

                description:
                    "Repeated verified success indicates an opportunity to formalize an improvement pattern.",

                evidenceIds:[],

                confidence:
                    85,

                priority:
                    50,

                createdAt:
                    Date.now(),

                sealed:true

            });

        }

        return opportunities.sort(
            (
                a,
                b
            ) =>
                b.priority -
                a.priority
        );

    }

}
