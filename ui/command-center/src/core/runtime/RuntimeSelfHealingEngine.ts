import type {
    RuntimeHealthReport
} from "./RuntimeHealthMonitor";

import {
    RuntimeFailureDetector
} from "./RuntimeFailureDetector";

import type {
    RuntimeFailureReport
} from "./RuntimeFailureDetector";

import {
    RuntimeRecoveryStrategy
} from "./RuntimeRecoveryStrategy";

import type {
    RuntimeRecoveryPlan
} from "./RuntimeRecoveryStrategy";

import {
    RuntimeRegistry
} from "./RuntimeRegistry";

import {
    securityContextManager
} from "../security/context/SecurityContextManager";

import {
    securityEnforcementChain
} from "../security/enforcement/SecurityEnforcementChain";



/**
 * Healing execution status
 */
export type HealingStatus =
    | "SUCCESS"
    | "FAILED"
    | "SKIPPED";



/**
 * Healing report
 */
export interface RuntimeHealingReport {
    runtime: string;
    action: string;
    success: boolean;
    status: HealingStatus;
    attempt: number;
    reason: string;
    governanceDecisionId?: string | null;
    completedAt: number;
}



/**
 * Runtime Self Healing Engine
 *
 * Detect -> Decide -> Security Enforcement -> Recover -> Verify
 */
export class RuntimeSelfHealingEngine {

    private readonly detector:
        RuntimeFailureDetector;

    private readonly strategy:
        RuntimeRecoveryStrategy;

    private readonly registry:
        RuntimeRegistry;

    private history:
        RuntimeHealingReport[] = [];



    constructor(
        registry: RuntimeRegistry
    ) {
        this.registry = registry;

        this.detector =
            new RuntimeFailureDetector();

        this.strategy =
            new RuntimeRecoveryStrategy();
    }



    /**
     * Execute healing from reports.
     *
     * Runtime mutation is protected by the authoritative
     * SecurityEnforcementChain.
     */
    async heal(
        reports: RuntimeHealthReport[],
        governanceDecisionId?: string
    ): Promise<RuntimeHealingReport[]> {

        const failures =
            this.detector.detectAll(
                reports
            );

        const results:
            RuntimeHealingReport[] = [];

        for (
            const failure
            of failures
        ) {
            const result =
                await this.recover(
                    failure,
                    governanceDecisionId
                );

            results.push(result);
        }

        return results;
    }



    /**
     * Recover one runtime.
     *
     * RuntimeRegistry.restart() remains a lifecycle primitive.
     * Security authorization is enforced here, immediately before
     * the machine mutation can occur.
     */
    private async recover(
        failure: RuntimeFailureReport,
        governanceDecisionId?: string
    ): Promise<RuntimeHealingReport> {

        const plan:
            RuntimeRecoveryPlan =
            this.strategy.createPlan(
                failure
            );

        if (
            !this.strategy.canRecover(
                plan
            )
        ) {
            return this.record({
                runtime: failure.name,
                action: plan.action,
                success: false,
                status: "SKIPPED",
                attempt: 0,
                reason: plan.reason,
                governanceDecisionId: null,
                completedAt: Date.now()
            });
        }



        const securityContext =
            securityContextManager.getContext();

        const enforcement =
            securityEnforcementChain.enforce({
                context: securityContext,
                capability: "MACHINE_INTERVENTION",
                resource: `runtime:${failure.id}`,
                governanceDecisionId
            });

        if (!enforcement.allowed) {
            return this.record({
                runtime: failure.name,
                action: plan.action,
                success: false,
                status: "SKIPPED",
                attempt: 0,
                reason: enforcement.reason,
                governanceDecisionId:
                    enforcement.governanceDecisionId ??
                    null,
                completedAt: Date.now()
            });
        }



        let attempt = 0;

        try {
            while (
                attempt < plan.retry
            ) {
                attempt++;

                if (
                    plan.action === "RESTART"
                ) {
                    await this.registry.restart(
                        failure.id
                    );

                    break;
                }
            }

            const runtime =
                this.registry.get(
                    failure.id
                );

            const success =
                runtime !== undefined &&
                runtime.descriptor.state === "RUNNING";

            return this.record({
                runtime: failure.name,
                action: plan.action,
                success,
                status:
                    success
                        ? "SUCCESS"
                        : "FAILED",
                attempt,
                reason: plan.reason,
                governanceDecisionId:
                    enforcement.governanceDecisionId ??
                    governanceDecisionId ??
                    null,
                completedAt: Date.now()
            });

        } catch (error) {
            return this.record({
                runtime: failure.name,
                action: plan.action,
                success: false,
                status: "FAILED",
                attempt,
                reason: String(error),
                governanceDecisionId:
                    enforcement.governanceDecisionId ??
                    governanceDecisionId ??
                    null,
                completedAt: Date.now()
            });
        }
    }



    /**
     * Runtime healing statistics.
     *
     * Compatibility API preserved for RuntimeHealingManager.
     */
    stats() {
        return {
            total: this.history.length,
            success: this.history.filter(
                report => report.status === "SUCCESS"
            ).length,
            failed: this.history.filter(
                report => report.status === "FAILED"
            ).length,
            skipped: this.history.filter(
                report => report.status === "SKIPPED"
            ).length,
        };
    }

    /**
     * Return healing history.
     *
     * Compatibility API preserved for RuntimeHealingManager.
     */
    getHistory(): RuntimeHealingReport[] {
        return [...this.history];
    }

    /**
     * Record healing history.
     */
    private record(
        report: RuntimeHealingReport
    ): RuntimeHealingReport {

        this.history.push(
            report
        );

        return report;
    }
}

