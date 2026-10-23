export interface DemandCandidate {
  readonly candidateId: string;
  readonly issue: string;
  readonly target: string;
  readonly provenance: string;
  readonly evidencePath: string;
  readonly objective: string;
  readonly question: string;
  readonly checkpoint: string;
}

export function createDemandCandidate(
  candidate: DemandCandidate,
): DemandCandidate {
  return candidate;
}
