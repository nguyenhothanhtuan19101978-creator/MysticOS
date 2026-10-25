export interface RealityReconstructionContract {
  name: string;

  layers: string[];

  rules: string[];

  status: "DESIGN" | "RECONSTRUCTED";
}
