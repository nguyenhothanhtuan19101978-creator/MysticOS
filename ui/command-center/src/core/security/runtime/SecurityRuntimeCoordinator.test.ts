import { describe, expect, it, vi } from "vitest";

import { SecurityRuntimeCoordinator } from "./SecurityRuntimeCoordinator";
import { runtimeEnforcementBridge } from "../response/RuntimeEnforcementBridge";

describe("SecurityRuntimeCoordinator runtime enforcement boundary", () => {

    it("blocks deferred governance from dispatching runtime enforcement", () => {

        const dispatchSpy =
            vi.spyOn(
                runtimeEnforcementBridge,
                "dispatchAction"
            );

        const coordinator =
            new SecurityRuntimeCoordinator();

        const result =
            coordinator.process({
                 id: crypto.randomUUID(),
                type: "SUSPICIOUS_ACTIVITY",
                source: "TEST",
                severity: "HIGH",
                description: "Test security event",
                timestamp: Date.now(),
            });

        expect(result.decision.status)
            .toBe("DEFERRED");

        expect(result.responsePlan.approved)
            .toBe(false);

        expect(result.enforcementRequest.status)
            .toBe("BLOCKED");

        expect(dispatchSpy)
            .not.toHaveBeenCalled();

        dispatchSpy.mockRestore();
    });

});


