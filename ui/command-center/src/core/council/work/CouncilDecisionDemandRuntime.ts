import { securityContextManager } from "../../security/context/SecurityContextManager";
import type { SecurityContext } from "../../security/context/SecurityContextTypes";

import {
  councilDecisionDemandQueue,
  type CouncilDecisionDemandSource,
} from "./CouncilDecisionDemandSource";

import type { CouncilDecisionDemand } from "./CouncilDecisionDemandContract";

import { CouncilBicanhAutonomousEvidenceWorkInvocation } from "../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkInvocation";

import type { CouncilBicanhAutonomousEvidenceWorkResponse } from "../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkContract";

import {
  councilDecisionDemandAuthorizationInvocation,
  type CouncilDecisionDemandAuthorizationInvocationResponse,
} from "./CouncilDecisionDemandAuthorizationInvocation";

export interface CouncilDecisionDemandRuntimeOptions {
  readonly demandSource?: CouncilDecisionDemandSource;

  readonly evidenceWork?: CouncilBicanhAutonomousEvidenceWorkInvocation;

  readonly authorization?: typeof councilDecisionDemandAuthorizationInvocation;

  readonly securityContextProvider?: () => SecurityContext | null;
}

export interface CouncilDecisionDemandRuntimeResult {
  readonly demand: CouncilDecisionDemand;

  readonly evidenceWork: CouncilBicanhAutonomousEvidenceWorkResponse;

  readonly authorization: CouncilDecisionDemandAuthorizationInvocationResponse;
}

export class CouncilDecisionDemandRuntime {
  private readonly demandSource: CouncilDecisionDemandSource;

  private readonly evidenceWork: CouncilBicanhAutonomousEvidenceWorkInvocation;

  private readonly authorization: typeof councilDecisionDemandAuthorizationInvocation;

  private readonly securityContextProvider: () => SecurityContext | null;

  private running = false;

  private processing = false;

  private unsubscribe: (() => void) | undefined;

  constructor(options: CouncilDecisionDemandRuntimeOptions = {}) {
    this.demandSource = options.demandSource ?? councilDecisionDemandQueue;

    this.evidenceWork =
      options.evidenceWork ??
      new CouncilBicanhAutonomousEvidenceWorkInvocation();

    this.authorization =
      options.authorization ?? councilDecisionDemandAuthorizationInvocation;

    this.securityContextProvider =
      options.securityContextProvider ??
      (() => securityContextManager.getContext());
  }

  start(): void {
    if (this.running) {
      return;
    }

    this.running = true;

    this.unsubscribe = this.demandSource.subscribe?.(() => {
      if (!this.running) {
        return;
      }

      void Promise.resolve().then(() => this.process());
    });

    void this.process();
  }

  stop(): void {
    if (!this.running) {
      return;
    }

    this.running = false;

    if (this.unsubscribe) {
      this.unsubscribe();

      this.unsubscribe = undefined;
    }
  }

  isRunning(): boolean {
    return this.running;
  }

  private getValidatedSecurityContext(): SecurityContext | null {
    const context = this.securityContextProvider();

    if (context === null) {
      return null;
    }

    if (context.status !== "VALID") {
      return null;
    }

    if (context.authentication.status !== "AUTHENTICATED") {
      return null;
    }

    if (context.session.status !== "ACTIVE") {
      return null;
    }

    if (!context.authorization.capabilities.includes("EVIDENCE_READ")) {
      return null;
    }

    return context;
  }

  private async process(): Promise<void> {
    if (!this.running || this.processing) {
      return;
    }

    this.processing = true;

    try {
      while (this.running) {
        /*
         * Security MUST be validated before
         * consuming the Decision Demand.
         */
        const securityContext = this.getValidatedSecurityContext();

        if (securityContext === null) {
          break;
        }

        const demand = await this.demandSource.getNextDemand();

        if (demand === null) {
          break;
        }

        try {
          const evidenceWork = await this.evidenceWork.invoke({
            workId: demand.demandId,

            objective: "COUNCIL_DECISION_DEMAND",

            requester: demand.requester,

            checkpoint: "LIVE",

            question: demand.question,

            securityContext,
          });

          const authorization = this.authorization.invoke({
            demand,

            evidenceWork,

            securityContext,
          });

          this.handleResult({
            demand,

            evidenceWork,

            authorization,
          });
        } catch (error) {
          /*
           * The demand has already been consumed.
           *
           * Do not fabricate authorization or decision
           * state after evidence/authorization failure.
           */
          console.error("Council decision demand processing failed", error);
        }
      }
    } finally {
      this.processing = false;
    }
  }

  private handleResult(result: CouncilDecisionDemandRuntimeResult): void {
    /*
     * Intentionally empty for now.
     *
     * Authorization produces the canonical handoff.
     * Downstream Decision Actor / Execution remains
     * its own boundary.
     */
    void result;
  }
}

export const councilDecisionDemandRuntime = new CouncilDecisionDemandRuntime();
