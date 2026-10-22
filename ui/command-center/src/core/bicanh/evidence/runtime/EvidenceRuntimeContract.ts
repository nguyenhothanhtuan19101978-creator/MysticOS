export type EvidenceDocumentReadyState = "loading" | "interactive" | "complete";

export interface EvidenceRuntimeSnapshot {
  readonly capturedAt: string;

  readonly source: {
    readonly url: string;
    readonly route: string;
    readonly title: string;
  };

  readonly document: {
    readonly readyState: EvidenceDocumentReadyState;
    readonly hasBody: boolean;
    readonly bodyChildCount: number;
  };

  readonly runtime: {
    readonly userAgent: string;
    readonly online: boolean;
  };

  readonly rendering: {
    readonly hasRenderableSurface: boolean;

    readonly reality3D: {
      readonly canvasPresent: boolean;
      readonly ready: boolean;
      readonly livingScenePresent: boolean;
    };
  };

  readonly health: {
    readonly errors: readonly string[];
    readonly warnings: readonly string[];
  };
}

export interface EvidenceRuntimeSource {
  capture(): EvidenceRuntimeSnapshot;
}
