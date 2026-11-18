import { describe, expect, it } from "vitest";
import {
  decodeSyntheticNotePayload,
  encodeSyntheticNotePayload,
} from "./syntheticPayload";

describe("synthetic note payload codec", () => {
  it("encodes fabricated content with an explicit plaintext synthetic discriminator", () => {
    const encoded = encodeSyntheticNotePayload({
      title: "Synthetic fixture",
      content: "Non-sensitive test text",
    });
    expect(JSON.parse(encoded)).toEqual({
      schemaVersion: 1,
      protection: "synthetic-plaintext-v1",
      title: "Synthetic fixture",
      content: "Non-sensitive test text",
    });
  });

  it("round-trips an explicit synthetic payload", () => {
    const encoded = encodeSyntheticNotePayload({ title: "A", content: "B" });
    expect(decodeSyntheticNotePayload(encoded)).toEqual({
      schemaVersion: 1,
      protection: "synthetic-plaintext-v1",
      title: "A",
      content: "B",
    });
  });

  it.each([
    "not-json",
    "null",
    "[]",
    JSON.stringify({ schemaVersion: 1, protection: "e2ee-v1", title: "x", content: "y" }),
    JSON.stringify({ schemaVersion: 1, protection: "synthetic-plaintext-v1", title: "x", content: "y", extra: true }),
    JSON.stringify({ schemaVersion: 2, protection: "synthetic-plaintext-v1", title: "x", content: "y" }),
    JSON.stringify({ schemaVersion: 1, protection: "synthetic-plaintext-v1", title: 1, content: "y" }),
  ])("rejects malformed or non-synthetic payload %s", value => {
    expect(decodeSyntheticNotePayload(value)).toBeNull();
  });
});
