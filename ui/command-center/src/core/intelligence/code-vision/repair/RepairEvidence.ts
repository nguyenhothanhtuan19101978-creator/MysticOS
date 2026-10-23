export interface RepairEvidence {
  file: string;

  symbol?: string;

  description: string;

  detectedPattern: string;

  expectedPattern: string;
}