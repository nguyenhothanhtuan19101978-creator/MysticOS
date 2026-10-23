import type {
  EvidenceSourceDescriptor,
  EvidenceSourceKind,
} from './EvidenceSourceContract.js';

export const EVIDENCE_CONTRACT_VERSION = '1.0.0' as const;

export type EvidenceStatus = 'complete' | 'partial' | 'failed';
export type EvidenceCheckStatus = 'pass' | 'fail' | 'not-run';

export interface EvidenceCheckpoint {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
}

export interface EvidenceArtifactRef {
  readonly name: string;
  readonly relativePath: string;
  readonly mediaType: string;
  readonly sha256?: string;
}

export interface EvidenceCheck {
  readonly name: string;
  readonly status: EvidenceCheckStatus;
  readonly detail?: string;
}

export interface EvidenceCaptureRequest {
  readonly checkpoint: EvidenceCheckpoint;
  readonly source: EvidenceSourceDescriptor;
  readonly requestedArtifacts: readonly EvidenceArtifactKind[];
}

export type EvidenceArtifactKind =
  | 'content'
  | 'runtime-state'
  | 'screenshot'
  | 'metadata'
  | 'manifest';

export interface EvidenceCaptureResult {
  readonly evidenceId: string;
  readonly contractVersion: typeof EVIDENCE_CONTRACT_VERSION;
  readonly status: EvidenceStatus;
  readonly capturedAt: string;
  readonly checkpoint: EvidenceCheckpoint;
  readonly source: EvidenceSourceDescriptor;
  readonly artifacts: readonly EvidenceArtifactRef[];
  readonly checks: readonly EvidenceCheck[];
  readonly failures: readonly string[];
}

export interface EvidenceBundleManifest {
  readonly evidenceId: string;
  readonly contractVersion: typeof EVIDENCE_CONTRACT_VERSION;
  readonly status: EvidenceStatus;
  readonly capturedAt: string;
  readonly checkpoint: EvidenceCheckpoint;
  readonly source: EvidenceSourceDescriptor;
  readonly artifacts: readonly EvidenceArtifactRef[];
  readonly checks: readonly EvidenceCheck[];
}

export const EVIDENCE_SOURCE_KINDS: readonly EvidenceSourceKind[] = [
  'mysticos-runtime',
  'web',
  'document',
  'public-platform',
  'api',
  'unknown',
] as const;

export const EVIDENCE_ARTIFACT_KINDS: readonly EvidenceArtifactKind[] = [
  'content',
  'runtime-state',
  'screenshot',
  'metadata',
  'manifest',
] as const;

export function deriveEvidenceStatus(
  checks: readonly EvidenceCheck[],
  failures: readonly string[],
): EvidenceStatus {
  if (failures.length > 0 || checks.some((check) => check.status === 'fail')) {
    return 'failed';
  }

  if (checks.some((check) => check.status === 'not-run')) {
    return 'partial';
  }

  return 'complete';
}

export function isEvidenceBundleComplete(
  result: EvidenceCaptureResult,
): boolean {
  return (
    result.status === 'complete' &&
    result.failures.length === 0 &&
    result.artifacts.some((artifact) => artifact.name === 'content.txt') &&
    result.artifacts.some((artifact) => artifact.name === 'state.json') &&
    result.artifacts.some((artifact) => artifact.name === 'screenshot.png') &&
    result.artifacts.some((artifact) => artifact.name === 'metadata.json') &&
    result.artifacts.some((artifact) => artifact.name === 'manifest.txt')
  );
}