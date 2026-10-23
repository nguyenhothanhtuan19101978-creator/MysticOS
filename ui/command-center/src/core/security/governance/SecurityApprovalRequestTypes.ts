import type {

    DefenseRecommendation

}
from "../policy/DefenseRecommendationTypes";





export type SecurityApprovalStatus =


    | "PENDING"

    | "APPROVED"

    | "REJECTED";





export interface SecurityApprovalRequest {


    id:string;


    recommendation:DefenseRecommendation;


    status:SecurityApprovalStatus;


    requestedAt:number;


    decidedAt?:number;


}
