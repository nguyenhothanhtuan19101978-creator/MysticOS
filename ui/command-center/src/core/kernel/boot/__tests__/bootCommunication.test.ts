import { describe, expect, it } from "vitest";

import { queryBus } from "../../../communication";
import { bootCommunication } from "../bootCommunication";

describe("Bicanh Evidence Query Operation", () => {
  it("provides GET_CONTENT through communication layer", async () => {
    await bootCommunication();

    const evidence = queryBus.execute({
      name: "GET_CONTENT",
    });

    expect(evidence).toBeDefined();
  });
});