import { describe, expect, it } from "vitest";
import { parseStrictJson } from "./strictJson";

describe("parseStrictJson", () => {
  it("parses valid JSON objects, arrays, strings, numbers and literals", () => {
    expect(parseStrictJson('{"schemaVersion":1,"ok":true,"data":[null,-2.5e2,"text"]}')).toEqual({
      schemaVersion: 1, ok: true, data: [null, -250, "text"],
    });
  });

  it("rejects duplicate keys at the top level", () => {
    expect(() => parseStrictJson('{"requestId":"first","requestId":"second"}'))
      .toThrow(/Duplicate object key/);
  });

  it("rejects duplicate keys inside nested JWK objects", () => {
    expect(() => parseStrictJson('{"signingPublicJwk":{"x":"one","x":"two"}}'))
      .toThrow(/Duplicate object key/);
  });

  it("rejects equivalent escaped and literal duplicate key names", () => {
    expect(() => parseStrictJson('{"x":1,"\\u0078":2}'))
      .toThrow(/Duplicate object key/);
  });

  it.each([
    '{"a":1,}',
    '{"a":01}',
    '{"a":1} trailing',
    '{"a":"unterminated}',
    '{"a":"bad\\q"}',
    '[1,]',
    '{"a":NaN}',
  ])("rejects malformed JSON: %s", source => {
    expect(() => parseStrictJson(source)).toThrow();
  });

  it("rejects excessive nesting", () => {
    const source = `{"a":${"[".repeat(17)}0${"]".repeat(17)}}`;
    expect(() => parseStrictJson(source)).toThrow(/Maximum nesting depth/);
  });

  it("rejects excessively complex structures", () => {
    const source = `[${Array.from({ length: 520 }, () => "0").join(",")}]`;
    expect(() => parseStrictJson(source)).toThrow(/too complex/);
  });

  it("does not treat prototype-like keys as object mutations", () => {
    const parsed = parseStrictJson('{"__proto__":{"polluted":true}}') as Record<string, unknown>;
    expect(Object.getPrototypeOf(parsed)).toBeNull();
    expect(parsed.__proto__).toEqual({ polluted: true });
  });
});
