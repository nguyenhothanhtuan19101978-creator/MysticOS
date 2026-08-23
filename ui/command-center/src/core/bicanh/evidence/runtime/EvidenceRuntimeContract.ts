export interface EvidenceRuntimeHealth {
  errors: string[];
  warnings: string[];
}

export interface EvidenceRuntimeDocumentState {
  readyState: DocumentReadyState;
  hasBody: boolean;
  bodyChildCount: number;
}

export interface EvidenceRuntimeRenderingState {
  hasRenderableSurface: boolean;
}

export interface EvidenceRuntimeSnapshot {
  capturedAt: string;

  source: {
    url: string;
    route: string;
    title: string;
  };

  document: EvidenceRuntimeDocumentState;

  runtime: {
    userAgent: string;
    online: boolean;
  };

  rendering: EvidenceRuntimeRenderingState;

  health: EvidenceRuntimeHealth;
}

export interface EvidenceRuntimeSource {
  capture(): EvidenceRuntimeSnapshot;
}
