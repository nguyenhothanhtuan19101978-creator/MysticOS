import { describe, expect, it } from "vitest";
import { createCouncilSecurityContext } from "../CouncilSecurityContext";

describe("CouncilSecurityContext", () => {
    it("creates an autonomous Council execution context without Founder authentication", () => {
        const context = createCouncilSecurityContext();

        expect(context.identity?.type).toBe("COUNCIL");
        expect(context.authentication.status).toBe("AUTHENTICATED");
        expect(context.session.status).toBe("ACTIVE");
        expect(context.authorization.capabilities).toContain("EVIDENCE_READ");
        expect(context.status).toBe("VALID");
    });

    it("does not identify the Council execution context as Founder", () => {
        const context = createCouncilSecurityContext();

        expect(context.identity?.type).not.toBe("FOUNDER");
    });
});
