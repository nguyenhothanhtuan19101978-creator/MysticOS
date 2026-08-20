/**
 * MCK-ARCHITECT-AUTO-003-A
 *
 * Architecture Auto Repair Contract
 */


export type RepairPriority =

  | "LOW"

  | "MEDIUM"

  | "HIGH";




export interface ArchitectureRepairRecommendation {


  id:
    string;


  issue:
    string;


  affectedModule:
    string;


  suggestedAction:
    string;


  priority:
    RepairPriority;


  confidence:
    number;


  automated:
    boolean;


  createdAt:
    string;


}