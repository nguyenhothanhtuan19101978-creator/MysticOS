import { describe, expect, it } from "vitest";

import { CouncilBicanhInteractionBridge } from "../CouncilBicanhInteractionBridge.js";

describe("CouncilBicanhInteractionBridge", () => {
  it("allows council to request evidence from bicanh", () => {
    const bridge = new CouncilBicanhInteractionBridge();

    const response = bridge.handle({
      kind: "REQUEST_EVIDENCE",

      requestId: "REQ-001",

      requester: "COUNCIL",
    });

    expect(response.kind).toBe("EVIDENCE_RESPONSE");

    expect(response.requestId).toBe("REQ-001");

    expect(response.receiver).toBe("COUNCIL");

    expect(response.payload).toBeDefined();
  });

  it("allows council to submit review", () => {
    const bridge = new CouncilBicanhInteractionBridge();

    const response = bridge.handle({
      kind: "SUBMIT_REVIEW",

      requestId: "REV-001",

      requester: "COUNCIL",

      payload: {
        accepted: true,
      },
    });

    expect(response.kind).toBe("REVIEW_ACKNOWLEDGED");
  });
});
