import type {
    MysticRealityDecisionPriority
} from "../decision/MysticTempleRealityDecisionContract";


export type MysticRealityExecutionMode =
    | "AUTO_EXECUTE_ALLOWED"
    | "REQUIRE_FOUNDER_APPROVAL"
    | "BLOCKED";


export interface MysticTempleRealityExecutionRequest {


    realityId:
    string;


    action:
    string;


    priority:
    MysticRealityDecisionPriority;


    confidence:
    number;


    requiresFounderApproval:
    boolean;


}



export interface MysticTempleRealityExecutionDecision {


    realityId:
    string;


    mode:
    MysticRealityExecutionMode;


    executable:
    boolean;


    reason:
    string;


    createdAt:
    number;

}