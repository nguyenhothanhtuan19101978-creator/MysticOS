/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Repair Plan
 *
 * Represents recommended healing actions.
 *
 * MCK-019.C.6.6.4
 */



import type {
    RepairStrategy
} from "./RepairStrategy";








export interface ArchitectureRepairPlan {



    strategy:
        RepairStrategy;



    priority:
        "LOW"
        |
        "MEDIUM"
        |
        "HIGH"
        |
        "CRITICAL";



    description:
        string;



    actions:
        string[];

}