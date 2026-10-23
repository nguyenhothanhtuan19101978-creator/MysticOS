import type { ArchitectureRepairSimulation } from "./ArchitectureRepairSimulation";



export type ApprovalDecision =
    | "APPROVED"
    | "REJECTED"
    | "WAITING";



export class ArchitectureRepairApprovalGate {



    evaluate(
        simulation:
        ArchitectureRepairSimulation
    ):
    ApprovalDecision {



        if(
            simulation.status ===
            "PASSED"
        ){

            return "APPROVED";

        }



        if(
            simulation.status ===
            "REQUIRES_APPROVAL"
        ){

            return "WAITING";

        }



        return "REJECTED";

    }

}