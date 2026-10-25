export type RealityGuardianStatus =
  "ACTIVE" | "LOST" | "RECOVERING" | "RESTORED" | "FAILED";

export interface RealityGuardianState {
  status: RealityGuardianStatus;

  timestamp: string;
}
