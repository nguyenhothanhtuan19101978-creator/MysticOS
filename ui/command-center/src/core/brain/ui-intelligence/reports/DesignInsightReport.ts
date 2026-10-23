export interface DesignInsightReport {

  id: string;

  targetSurface: string;

  qualityScore: number;

  uxScore: number;

  constitutionScore: number;

  risks: string[];

  recommendations: string[];

}
