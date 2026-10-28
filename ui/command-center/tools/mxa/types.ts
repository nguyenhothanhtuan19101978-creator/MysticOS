export interface MXAModuleBlueprint {
  name: string;
  layer: string;
  targetPath: string;
  files: string[];
}

export interface MXAValidationResult {
  name: string;
  status: "PASS" | "FAIL";
  message: string;
}

export interface MXAReport {
  module: string;
  generated: boolean;
  validations: MXAValidationResult[];
  timestamp: Date;
}
