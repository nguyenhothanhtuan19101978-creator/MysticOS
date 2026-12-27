import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";
import { REQUIRED_PIPELINE_ADAPTER_ROLES } from "./DeterministicResearch";
import type {
  ExperimentAdapterProvenance,
  ExperimentRunConfiguration,
} from "./ExperimentRunContracts";

export interface VerifiedPipelineAdapterManifestBinding {
  readonly pipelineManifestHash: string;
  readonly adapters: readonly ExperimentAdapterProvenance[];
}

/** Verifies the full five-role pipeline manifest; registry hashes are separate fingerprints. */
export async function verifyCompletePipelineAdapterManifestBinding(
  configuration: ExperimentRunConfiguration,
): Promise<VerifiedPipelineAdapterManifestBinding> {
  if (!configuration.adapterManifestHash) {
    throw new Error(
      "Run adapterManifestHash is required for production registry binding.",
    );
  }
  const adapters = configuration.adapters;
  if (!Array.isArray(adapters) || adapters.length === 0) {
    throw new Error(
      "Run configuration must declare the complete pipeline adapter provenance manifest.",
    );
  }
  const pipelineManifestHash = await hashExperimentSnapshotPayload(adapters);
  if (
    pipelineManifestHash.toLowerCase() !==
    configuration.adapterManifestHash.toLowerCase()
  ) {
    throw new Error(
      "Run adapterManifestHash does not match the complete pipeline adapter manifest.",
    );
  }
  const adapterIds = new Set(adapters.map((adapter) => adapter.adapterId));
  if (
    adapters.length !== REQUIRED_PIPELINE_ADAPTER_ROLES.length ||
    adapterIds.size !== REQUIRED_PIPELINE_ADAPTER_ROLES.length ||
    REQUIRED_PIPELINE_ADAPTER_ROLES.some((role) => !adapterIds.has(role))
  ) {
    throw new Error(
      "Pipeline adapter manifest must identify each of the five pipeline roles exactly once.",
    );
  }
  return Object.freeze({
    pipelineManifestHash,
    adapters: Object.freeze(
      adapters.map((adapter) => Object.freeze({ ...adapter })),
    ),
  });
}
