import { describe, expect, it } from "vitest";

import type { CouncilWorkResult } from "../../../council/work/CouncilWorkContract";
import { NodeCouncilBicanhEvidenceFileProvider } from "../../../bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import { createTestSecurityContext } from "../../../security/context/__tests__/createTestSecurityContext";
import { queryBus } from "../../../communication";
import { bootCommunication } from "../bootCommunication";

describe("bootCommunication Council Work fails closed without signed Reality Proof", () => {
  it("blocks unverified browser evidence instead of promoting it to decision-ready OBSERVED reality", async () => {
    document.body.innerHTML = `
      <main data-mystic-reality="true">
        <div>Reality Surface</div>
      </main>
    `;

    // Deliberately omit the trusted Reality Proof verification provider.
    await bootCommunication(new NodeCouncilBicanhEvidenceFileProvider());

    const result = await queryBus.executeAsync<CouncilWorkResult>({
      name: "GET_BICANH_COUNCIL_WORK",
      payload: {
        requester: "COUNCIL-INTEGRATION-FAIL-CLOSED",
        workId: "MCK-BI-CANH-CONSULTATION-016.3",
        objective:
          "Verify Council Work remains fail-closed without trusted Reality Proof.",
        question:
          "Can Council Work become decision-ready without an injected trusted Reality Proof provider?",
        resource:
          "http://localhost:5173/evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",
        checkpoint: "MCK-BI-CANH-CONSULTATION-016.3",
        securityContext: createTestSecurityContext(),
      },
    });

    expect(result).toBeDefined();
    expect(result.kind).toBe("COUNCIL_WORK");
    expect(result.workId).toBe("MCK-BI-CANH-CONSULTATION-016.3");

    // The canonical contract terminates before producing a Daily Work response.
    expect(result.status).toBe("BLOCKED");
    expect(result.failure?.code).toBe("DAILY_WORK_FAILED");
    expect(result.failure?.message).toContain(
      "requires authoritative evidence bundle",
    );
    expect(result.iterations).toHaveLength(0);
    expect(result.finalResponse).toBeNull();
  });
});
