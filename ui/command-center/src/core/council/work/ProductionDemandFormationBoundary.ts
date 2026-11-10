import type { StrategicAwarenessSurface } from "../../world/constitution/StrategicAwarenessSurfaceContract";
import type { CouncilWorkIntent } from "./CouncilWorkIntentSource";
import type { DemandCandidate } from "./DemandCandidate";
import {
  qualifyDemandCandidate,
} from "./DemandCandidateQualification";

export type ProductionDemandFormationResult =
  | {
      readonly status: "WAIT";
      readonly reason:
        | "INSUFFICIENT_DEMAND_SEMANTICS"
        | "DUPLICATE_DEMAND";
    }
  | {
      readonly status: "FORM";
      readonly intent: CouncilWorkIntent;
    };

interface CouncilWorkIntentPublisher {
  publish(intent: CouncilWorkIntent): void | boolean | Promise<void | boolean>;
}

type DemandFields = {
  readonly issue: string;
  readonly target: string;
  readonly provenance: string;
  readonly evidencePath: string;
  readonly objective: string;
  readonly question: string;
  readonly checkpoint: string;
};

export class ProductionDemandFormationBoundary {
  private readonly formedCandidateIds = new Set<string>();
  private readonly inFlightCandidateIds = new Set<string>();

  form(
    surface: StrategicAwarenessSurface,
  ): ProductionDemandFormationResult {
    const signal = surface.signals.find(
      (candidate) =>
        candidate.message.trim().length > 0 &&
        candidate.source.trim().length > 0 &&
        candidate.level !== "DORMANT",
    );

    if (!signal) {
      return {
        status: "WAIT",
        reason: "INSUFFICIENT_DEMAND_SEMANTICS",
      };
    }

    const fields = this.parseDemandFields(signal.message);

    if (!fields) {
      return {
        status: "WAIT",
        reason: "INSUFFICIENT_DEMAND_SEMANTICS",
      };
    }

    return {
      status: "FORM",
      intent: {
        intentId: signal.signalId,
        requester: signal.source,
        objective: fields.objective,
        question: fields.question,
        checkpoint: fields.checkpoint,
        resource: fields.evidencePath,
      },
    };
  }

  submit(
    surface: StrategicAwarenessSurface,
    queue: CouncilWorkIntentPublisher,
  ): ProductionDemandFormationResult {
    const result = this.form(surface);

    if (result.status === "FORM") {

      console.log(
  "[TRACE DEMAND BOUNDARY] PUBLISH INTENT",
  result.intent,
);
      queue.publish(result.intent);
      console.log(
  "[TRACE DEMAND BOUNDARY] PUBLISH COMPLETE",
);
    }

    return result;
  }

  submitCandidate(
    candidate: DemandCandidate,
    queue: CouncilWorkIntentPublisher,
  ): ProductionDemandFormationResult {
    const result = qualifyDemandCandidate(candidate);

    if (result.status !== "FORM") {
      return result;
    }

    if (this.formedCandidateIds.has(candidate.candidateId)) {
      return {
        status: "WAIT",
        reason: "DUPLICATE_DEMAND",
      };
    }

    this.formedCandidateIds.add(candidate.candidateId);
    queue.publish(result.intent);

    return result;
  }

  async submitCandidateAsync(
    candidate: DemandCandidate,
    queue: CouncilWorkIntentPublisher,
  ): Promise<ProductionDemandFormationResult> {
    const result = qualifyDemandCandidate(candidate);
    if (result.status !== "FORM") return result;

    if (this.formedCandidateIds.has(candidate.candidateId) ||
        this.inFlightCandidateIds.has(candidate.candidateId)) {
      return {
        status: "WAIT",
        reason: "DUPLICATE_DEMAND",
      };
    }

    this.inFlightCandidateIds.add(candidate.candidateId);
    try {
      await queue.publish(result.intent);
      this.formedCandidateIds.add(candidate.candidateId);
      return result;
    } finally {
      this.inFlightCandidateIds.delete(candidate.candidateId);
    }
  }

  private parseDemandFields(
    message: string,
  ): DemandFields | null {
    const values = new Map<string, string>();

    for (const part of message.split(";")) {
      const separator = part.indexOf("=");

      if (separator <= 0) {
        continue;
      }

      const key = part.slice(0, separator).trim();
      const value = part.slice(separator + 1).trim();

      if (key && value) {
        values.set(key, value);
      }
    }

    const issue = values.get("issue");
    const target = values.get("target");
    const provenance = values.get("provenance");
    const evidencePath = values.get("evidencePath");
    const objective = values.get("objective");
    const question = values.get("question");
    const checkpoint = values.get("checkpoint");

    if (
      !issue ||
      !target ||
      !provenance ||
      !evidencePath ||
      !objective ||
      !question ||
      !checkpoint
    ) {
      return null;
    }

    return {
      issue,
      target,
      provenance,
      evidencePath,
      objective,
      question,
      checkpoint,
    };
  }
}
