export interface RepairSimulationResult {

  proposalId: string;

  success: boolean;


  architectureImpact:
    | "LOW"
    | "MEDIUM"
    | "HIGH";


  runtimeImpact:
    | "SAFE"
    | "WARNING"
    | "DANGER";


  affectedLayers: string[];


  explanation: string;

}