export type EvidenceSourceKind =
  | "mysticos-runtime"
  | "web"
  | "document"
  | "public-platform"
  | "api"
  | "unknown";

export interface EvidenceSourceLocator {
  readonly uri?: string;
  readonly route?: string;
  readonly resourceId?: string;
}

export interface EvidenceSourceProvenance {
  readonly capturedAt: string;
  readonly method: string;
  readonly operator?: string;
  readonly locator: EvidenceSourceLocator;
}

export interface EvidenceSourceDescriptor {
  readonly id: string;
  readonly kind: EvidenceSourceKind;
  readonly name: string;
  readonly provenance: EvidenceSourceProvenance;
}

export interface EvidenceSourceAdapter<TSnapshot = unknown> {
  readonly source: EvidenceSourceDescriptor;
  capture(): Promise<TSnapshot>;
}
