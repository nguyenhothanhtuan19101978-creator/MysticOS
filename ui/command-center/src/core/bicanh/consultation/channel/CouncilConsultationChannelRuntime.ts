import type {
  CouncilBicanhCodeEvidenceProvider,
} from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";

import {
  CouncilConsultationChannel,
} from "./CouncilConsultationChannel";

export class CouncilConsultationChannelRuntime {

  private channel:
    CouncilConsultationChannel | null = null;

  private started =
    false;

  private readonly defaultCodeEvidenceProvider?:
  CouncilBicanhCodeEvidenceProvider;

constructor(
  defaultCodeEvidenceProvider?:
    CouncilBicanhCodeEvidenceProvider,
) {
  this.defaultCodeEvidenceProvider =
    defaultCodeEvidenceProvider;
}

  start(
    codeEvidenceProvider?:
      CouncilBicanhCodeEvidenceProvider,
  ):
    CouncilConsultationChannel {

    if (!this.started) {

      this.channel =
        new CouncilConsultationChannel(
          codeEvidenceProvider ??
          this.defaultCodeEvidenceProvider,
        );

      this.channel.register();

      this.started =
        true;
    }

    return this.channel;
  }

  current():
    CouncilConsultationChannel {

    if (!this.channel) {
      throw new Error(
        "Council consultation channel has not started",
      );
    }

    return this.channel;
  }

  isStarted():
    boolean {

    return this.started;
  }
}

export const councilConsultationChannelRuntime =
  new CouncilConsultationChannelRuntime();