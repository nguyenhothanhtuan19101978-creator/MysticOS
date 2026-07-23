export interface LanguageDashboardState {
  status: "ONLINE" | "OFFLINE";

  explanations: number;

  confidence: number;
}

export class LanguageDashboard {
  getState(): LanguageDashboardState {
    return {
      status: "ONLINE",
      explanations: 0,
      confidence: 1,
    };
  }
}