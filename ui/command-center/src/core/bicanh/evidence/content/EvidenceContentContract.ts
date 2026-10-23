export type EvidenceContentElementKind =
  | "heading"
  | "paragraph"
  | "button"
  | "link"
  | "input"
  | "status"
  | "other";

export interface EvidenceContentElement {
  kind: EvidenceContentElementKind;
  text: string;
  selector?: string;
  role?: string;
  accessibleName?: string;
}

export interface EvidenceContentSnapshot {
  capturedAt: string;
  source: {
    url: string;
    title: string;
    route: string;
  };
  visibleText: string;
  headings: string[];
  elements: EvidenceContentElement[];
  counts: {
    headings: number;
    interactive: number;
    totalElements: number;
  };
}

export interface EvidenceContentSource {
  capture(): EvidenceContentSnapshot;
}
