import type { CouncilBicanhCodeEvidenceProvider } from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";

import { CouncilConsultationChannel } from "./CouncilConsultationChannel";

import type { CouncilBicanhRealityProofVerificationProvider } from "../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

export class CouncilConsultationChannelRuntime {
  private channel: CouncilConsultationChannel | null = null;

  private started = false;

  private readonly defaultCodeEvidenceProvider?: CouncilBicanhCodeEvidenceProvider;

  private readonly defaultRealityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider;

  constructor(
    defaultCodeEvidenceProvider?: CouncilBicanhCodeEvidenceProvider,

    realityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider,
  ) {
    this.defaultCodeEvidenceProvider = defaultCodeEvidenceProvider;

    this.defaultRealityProofVerificationProvider =
      realityProofVerificationProvider;
  }

  start(
    codeEvidenceProvider?: CouncilBicanhCodeEvidenceProvider,

    realityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider,
  ): CouncilConsultationChannel {
    if (!this.started) {
      this.channel = new CouncilConsultationChannel(
        codeEvidenceProvider ?? this.defaultCodeEvidenceProvider,

        realityProofVerificationProvider ??
          this.defaultRealityProofVerificationProvider,
      );

      this.channel.register();

      this.started = true;
    }

    return this.channel;
  }

  current(): CouncilConsultationChannel {
    if (!this.channel) {
      throw new Error("Council consultation channel has not started");
    }

    return this.channel;
  }

  isStarted(): boolean {
    return this.started;
  }
}

export const councilConsultationChannelRuntime =
  new CouncilConsultationChannelRuntime();
