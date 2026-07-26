import { FailureDetector } from "./FailureDetector";
import { HealthValidator } from "./HealthValidator";

import type { FailureEvent } from "./FailureDetector";
import type { RecoveryPlan } from "./RecoveryPlan";
import type { HealingAudit } from "./HealingAudit";

export class HealingEngine {

    private detector = new FailureDetector();

    private validator = new HealthValidator();

    private audits: HealingAudit[] = [];

    createRecoveryPlan(
        event: FailureEvent
    ): RecoveryPlan {

        if (event.severity === "CRITICAL") {

            return {

                action: "LOCK_SYSTEM",

                target: event.component,

                requiresFounderApproval: true

            };

        }

        if (event.severity === "HIGH") {

            return {

                action: "RESTORE_BACKUP",

                target: event.component,

                requiresFounderApproval: true

            };

        }

        if (event.severity === "MEDIUM") {

            return {

                action: "ROLLBACK",

                target: event.component,

                requiresFounderApproval: false

            };

        }

        return {

            action: "RESTART",

            target: event.component,

            requiresFounderApproval: false

        };

    }

    execute(event: FailureEvent) {

        if (!this.detector.detect(event)) {

            return this.validator.validate();

        }

        const plan = this.createRecoveryPlan(event);

        this.audits.push({

            id: "heal-" + Date.now(),

            action: plan.action,

            result: "EXECUTED",

            timestamp: Date.now()

        });

        return {

            plan,

            health: this.validator.validate()

        };

    }

    getAudits() {

        return [...this.audits];

    }

}