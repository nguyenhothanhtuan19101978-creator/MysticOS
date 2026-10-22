export interface ContinuationSignal {
  completedTask: string;

  reflectionScore: number;

  detectedGap?: string;

  suggestedDirection?: string;
}
