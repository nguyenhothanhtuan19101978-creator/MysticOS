import { describe, expect, it } from "vitest";

import { queryBus } from "../../../communication";
import type { CouncilWorkResult } from "../../../council/work/CouncilWorkContract";
import { NodeCouncilBicanhEvidenceFileProvider } from "../../../bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import { createTestSecurityContext } from "../../../security/context/__tests__/createTestSecurityContext";
import { bootCommunication } from "../bootCommunication";

describe("bootCommunication Council Work fails closed without signed Reality Proof", () => {
  it("does not promote an unverified browser result to decision-ready OBSERVED reality", async () => {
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
    expect(result.iterations.length).toBeGreaterThanOrEqual(1);

    expect(result.finalResponse.reality).toBeDefined();
    expect(result.finalResponse.reality?.assessment).not.toBe("OBSERVED");
    expect(result.finalResponse.reality?.decisionReady).toBe(false);

    expect(result.finalResponse.evidenceContent).not.toBeNull();
    expect(result.finalResponse.evidenceSnapshot).not.toBeNull();
    expect(result.finalResponse.fileEvidenceContent).toContain(
      "COUNCIL_CUSTOM_RESOURCE_SENTINEL_001",
    );
  });
});
