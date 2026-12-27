import type { ExperimentRunConfiguration } from "./ExperimentRunContracts";
import type {
  P3MeasurementAdapterDescriptor,
  P3MeasurementAdapterRegistry,
  P3SourceBoundExecutorAttestation,
} from "./P3MeasurementAdapterRegistry";
import { verifyCompletePipelineAdapterManifestBinding } from "./PipelineAdapterManifestBinding";

export interface VerifiedP3MeasurementRunBinding {
  /** Hash of the P3 registry descriptors, not the complete pipeline manifest. */
  readonly manifestHash: string;
  readonly descriptor: P3MeasurementAdapterDescriptor;
  /** Declarative registration attestation; not proof of deployed executable bytes. */
  readonly sourceBoundAttestation: P3SourceBoundExecutorAttestation;
}

export async function verifyP3MeasurementRunBinding(
  configuration: ExperimentRunConfiguration,
  registry: P3MeasurementAdapterRegistry,
): Promise<VerifiedP3MeasurementRunBinding> {
  if (!configuration.pipelineVersion?.trim()) {
    throw new Error("P3 registry binding requires a pipelineVersion.");
  }
  registry.assertRegionalProductionExecutor();
  const descriptor = registry.resolveExecutorForStage().descriptor;
  if (descriptor.adapterId !== "runP3Measurements") {
    throw new Error(
      "The P3 registry adapterId must match the runP3Measurements pipeline role.",
    );
  }

  const pipelineManifest =
    await verifyCompletePipelineAdapterManifestBinding(configuration);
  const declared = pipelineManifest.adapters.find(
    (adapter) => adapter.adapterId === descriptor.adapterId,
  );
  if (
    !declared ||
    declared.adapterVersion !== descriptor.adapterVersion ||
    declared.implementationHash.toLowerCase() !==
      descriptor.implementationHash.toLowerCase() ||
    declared.sourceRevision !== descriptor.sourceRevision
  ) {
    throw new Error(
      "Run pipeline manifest does not match the registered P3 measurement adapter.",
    );
  }

  const deterministicMatches =
    configuration.deterministicProvenance?.adapters.filter(
      (adapter) => adapter.roleId === "runP3Measurements",
    ) ?? [];
  if (
    deterministicMatches.length !== 1 ||
    deterministicMatches[0]?.adapterId !== descriptor.adapterId ||
    deterministicMatches[0]?.implementationHash.toLowerCase() !==
      descriptor.implementationHash.toLowerCase()
  ) {
    throw new Error(
      "Deterministic provenance does not match the registered P3 measurement executor.",
    );
  }

  const request = {
    adapterId: descriptor.adapterId,
    adapterVersion: descriptor.adapterVersion,
    stage: descriptor.stage,
  } as const;
  const attestation = registry.sourceBoundAttestation(request);
  if (
    !attestation ||
    attestation.adapterId !== descriptor.adapterId ||
    attestation.adapterVersion !== descriptor.adapterVersion ||
    attestation.implementationHash.toLowerCase() !==
      descriptor.implementationHash.toLowerCase() ||
    attestation.entrypointId !== "regional-p3-consensus-verified-v1"
  ) {
    throw new Error(
      "P3 registry requires the reviewed regional production executor attestation.",
    );
  }

  return Object.freeze({
    manifestHash: await registry.manifestHash(),
    descriptor: Object.freeze({ ...descriptor }),
    sourceBoundAttestation: Object.freeze({ ...attestation }),
  });
}
