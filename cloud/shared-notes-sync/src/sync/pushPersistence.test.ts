import { describe, expect, it } from "vitest";
import type { PushOperation } from "./operationContract";
import { canonicalizePushOperationForIdempotency } from "./pushPersistence";

const prefix = "MYSTICOS-SHARED-NOTES-PUSH-OPERATION-CANONICAL-V1\n";

function operation(payload: Record<string, unknown>): PushOperation {
  return {
    operationId: "123e4567-e89b-42d3-a456-426614174000",
    schemaVersion: 1,
    workspaceId: "123e4567-e89b-42d3-a456-426614174010",
    deviceId: "123e4567-e89b-42d3-a456-426614174020",
    entityType: "note",
    entityId: "123e4567-e89b-42d3-a456-426614174030",
    operation: "CREATE",
    baseVersion: null,
    createdAt: "2026-11-19T05:00:00.000Z",
    payload,
  };
}

function canonicalJson(payload: Record<string, unknown>): string {
  return canonicalizePushOperationForIdempotency(operation(payload)).slice(prefix.length);
}

describe("Push JCS semantic idempotency canonicalization", () => {
  it("sorts object properties by UTF-16 code units, including non-BMP keys", () => {
    const payload = Object.fromEntries([
      ["😀", "emoji"],
      ["€", "euro"],
      ["1", "one"],
      ["\u000f", "control"],
      ["\r", "carriage"],
    ]);

    expect(canonicalJson(payload)).toBe(
      '{"\\r":"carriage","\\u000f":"control","1":"one","€":"euro","😀":"emoji"}',
    );
  });

  it("uses ECMAScript-compatible JCS number serialization and normalizes negative zero", () => {
    expect(canonicalJson({
      numbers: [333333333.33333329, 1e30, 4.50, 2e-3, 1e-27, -0],
    })).toBe(
      '{"numbers":[333333333.3333333,1e+30,4.5,0.002,1e-27,0]}',
    );
  });

  it("preserves array order and emits JSON literals without whitespace", () => {
    expect(canonicalJson({
      values: [true, null, "line\nbreak", { z: 1, a: 2 }],
    })).toBe(
      '{"values":[true,null,"line\\nbreak",{"a":2,"z":1}]}',
    );
  });

  it("rejects lone surrogate code units instead of hashing escaped invalid Unicode", () => {
    expect(() => canonicalJson({ title: "bad \uD800 value" })).toThrow(
      /valid Unicode scalar values/,
    );
    expect(() => canonicalJson({ title: "bad \uDC00 value" })).toThrow(
      /valid Unicode scalar values/,
    );
  });

  it("rejects non-finite numbers and values outside the JSON data model", () => {
    expect(() => canonicalJson({ value: Number.NaN })).toThrow(/finite/);
    expect(() => canonicalJson({ value: Number.POSITIVE_INFINITY })).toThrow(/finite/);
    expect(() => canonicalJson({ value: undefined })).toThrow(/not representable/);
  });

  it("accepts a valid surrogate pair and serializes it as the Unicode character", () => {
    expect(canonicalJson({ title: "😀" })).toBe('{"title":"😀"}');
  });

  it("keeps the canonicalization version prefix stable", () => {
    expect(canonicalizePushOperationForIdempotency(operation({ kind: "CREATE" })).startsWith(prefix))
      .toBe(true);
  });
});
