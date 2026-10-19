import type {
  CouncilBicanhEvidenceResourceCatalog,
  CouncilBicanhEvidenceResourceRecord,
} from "./CouncilBicanhEvidenceResourceCatalogContract.js";

import type {
  CouncilBicanhEvidenceResourceDiscovery,
  CouncilBicanhEvidenceResourceDiscoveryRequest,
  CouncilBicanhEvidenceResourceDiscoveryResponse,
} from "./CouncilBicanhEvidenceResourceDiscoveryContract.js";

const GENERIC_TERMS = new Set([
  "council",
  "evidence",
  "autonomous",
  "runtime",
  "operational",
  "verification",
  "acquisition",
  "work",
  "implementation",
]);

export class DefaultCouncilBicanhEvidenceResourceDiscovery
  implements CouncilBicanhEvidenceResourceDiscovery
{
  private readonly catalog: CouncilBicanhEvidenceResourceCatalog;

  constructor(
    catalog: CouncilBicanhEvidenceResourceCatalog,
  ) {
    this.catalog = catalog;
  }

  async discover(
    request: CouncilBicanhEvidenceResourceDiscoveryRequest,
  ): Promise<CouncilBicanhEvidenceResourceDiscoveryResponse> {
    const query = [
      request.objective,
      request.question,
      request.checkpoint,
    ]
      .join(" ")
      .toLowerCase();

    const candidates = this.catalog
      .listResources()
      .map((record) => this.score(record, query))
      .filter(
        (
          candidate,
        ): candidate is {
          resource: string;
          relevance: number;
          reason: string;
        } => candidate !== null,
      )
      .sort((a, b) => b.relevance - a.relevance);

    return {
      source: "BICANH",
      capability: "DISCOVER_EVIDENCE_RESOURCE",
      available: candidates.length > 0,
      query,
      candidates,
      discoveredAt: new Date().toISOString(),
    };
  }

  private score(
    record: CouncilBicanhEvidenceResourceRecord,
    query: string,
  ) {
    const keywordTerms = [
      ...new Set(
        record.keywords
          .map((term) => term.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];

    const descriptionTerms = [
      ...new Set(
        record.description
          .split(/[-_.\s]+/)
          .map((term) => term.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];

    const matchedKeywords = keywordTerms.filter((term) =>
      query.includes(term),
    );

    const matchedDescriptionTerms =
      descriptionTerms.filter((term) =>
        query.includes(term),
      );

    if (
      matchedKeywords.length === 0 &&
      matchedDescriptionTerms.length === 0
    ) {
      return null;
    }

    const keywordScore = matchedKeywords.reduce(
      (score, term) =>
        score +
        (GENERIC_TERMS.has(term) ? 0.1 : 1),
      0,
    );

    const descriptionScore =
      matchedDescriptionTerms.reduce(
        (score, term) =>
          score +
          (GENERIC_TERMS.has(term) ? 0.05 : 0.2),
        0,
      );

    const rawScore =
      keywordScore +
      descriptionScore;

    
    const relevance = Math.min(
  1,
  rawScore,
);

    const matchedTerms = [
      ...new Set([
        ...matchedKeywords,
        ...matchedDescriptionTerms,
      ]),
    ];

    return {
      resource: record.resource,
      relevance,
      reason:
        `Matched evidence resource terms: ${matchedTerms.join(", ")}`,
    };
  }
}
