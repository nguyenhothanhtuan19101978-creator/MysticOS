/**
 * MysticOS Constitution Command Surface
 *
 * Constitution Command Service v1.0
 *
 * Responsibility:
 * - Expose readonly Constitution state
 * - Convert Audit Timeline into Command State
 *
 * Boundary:
 * - Query only
 * - No mutation
 * - No authority
 * - No execution
 */


import type {
    ConstitutionCommandState
} from "./ConstitutionCommandState";


import type {
    ConstitutionAuditTimelineService
} from "../audit/ConstitutionAuditTimelineService";



export class ConstitutionCommandService {


    private readonly auditService:
        ConstitutionAuditTimelineService;



    constructor(
        auditService:
            ConstitutionAuditTimelineService
    ) {

        this.auditService =
            auditService;
    }




    public getState():
        ConstitutionCommandState {


        const timeline =
            this.auditService.getTimeline();


        const latestAudit =
            this.auditService.getLatest();



        const currentObservation =
            latestAudit
                ? latestAudit.observation
                : null;



        return {


            module:
                "CONSTITUTION_COMMAND_SURFACE",


            currentObservation,


            latestAudit,


            auditCount:
                timeline.length,


            confidence:
                currentObservation
                    ? currentObservation.confidence
                    : 0,


            readonly:
                true,


            updatedAt:
                Date.now()
        };
    }
}