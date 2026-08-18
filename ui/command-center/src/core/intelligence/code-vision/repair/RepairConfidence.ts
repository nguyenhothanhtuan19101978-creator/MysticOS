export interface RepairConfidence {

  score: number;

  level:
    | "LOW"
    | "MEDIUM"
    | "HIGH";

}