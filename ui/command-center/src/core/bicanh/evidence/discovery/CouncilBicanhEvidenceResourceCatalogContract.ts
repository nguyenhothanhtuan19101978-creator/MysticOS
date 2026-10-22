export interface CouncilBicanhEvidenceResourceRecord {
  readonly resource: string;
  readonly description: string;
  readonly keywords: readonly string[];
}

export interface CouncilBicanhEvidenceResourceCatalog {
  listResources(): readonly CouncilBicanhEvidenceResourceRecord[];
}
