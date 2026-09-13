/**
 * Production browser boundary test:
 * GET_CONTENT and GET_RUNTIME execute through
 * the browser evidence boundary.
 */

import { describe, expect, it } from "vitest";

import { bootCommunication } from "./bootCommunication";
import { queryBus } from "../../communication";
import { createCouncilSecurityContext } from "../../security/context/CouncilSecurityContext";

describe("Council production evidence browser boundary", () => {
  it("captures GET_CONTENT through the browser evidence boundary", async () => {
    await bootCommunication();

    const securityContext =
      createCouncilSecurityContext();

    const result =
      await queryBus.executeAsync({
        name: "GET_CONTENT",
        payload: {
          requester: "COUNCIL-PRODUCTION-BOUNDARY",
          securityContext,
        },
      });

    expect(result).not.toBeNull();
    expect(result).toMatchObject({
      source: "BICANH",
      capability: "GET_CONTENT",
      available: true,
    });

    expect(
      result?.content?.source?.url,
    ).toBeDefined();
  });

  it("captures GET_RUNTIME through the browser evidence boundary", async () => {
    await bootCommunication();

    const securityContext =
      createCouncilSecurityContext();

    const result =
      await queryBus.executeAsync({
        name: "GET_RUNTIME",
        payload: {
          requester: "COUNCIL-PRODUCTION-BOUNDARY",
          securityContext,
        },
      });

    expect(result).not.toBeNull();
    expect(result).toMatchObject({
      available: true,
    });

    expect(
      result?.source?.url,
    ).toBeDefined();

    expect(
      result?.document?.hasBody,
    ).toBe(true);
  });
});
