import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  createWindowsObjectPublicationRequest,
  parseWindowsObjectPublicationResponse,
} from "./WindowsObjectPublicationPipeClient.js";

const bytes = new TextEncoder().encode("immutable publication fixture");
const digest = createHash("sha256").update(bytes).digest("hex");
const key = "sha256/" + digest.slice(0, 2) + "/" + digest;
const contentHash = "sha256:" + digest;

describe("WindowsObjectPublicationPipeClient protocol", () => {
  it("creates the exact v1 publication envelope with canonical base64", () => {
    const result = createWindowsObjectPublicationRequest({
      key,
      bytes,
      contentHash,
    });
    const [line, ...extra] = result.frame.toString("utf8").split("\n");
    const request = JSON.parse(line) as Record<string, unknown>;

    expect(extra).toEqual([""]);
    expect(Object.keys(request).sort()).toEqual([
      "bytesBase64",
      "contentHash",
      "key",
      "protocolVersion",
      "requestId",
      "type",
    ]);
    expect(request).toMatchObject({
      protocolVersion: 1,
      requestId: result.requestId,
      type: "object.publish",
      key,
      contentHash,
      bytesBase64: Buffer.from(bytes).toString("base64"),
    });
  });

  it("rejects payloads whose SHA-256 does not agree with the key", () => {
    expect(() =>
      createWindowsObjectPublicationRequest({
        key,
        bytes: new TextEncoder().encode("different bytes"),
        contentHash,
      }),
    ).toThrow("PUBLICATION_HASH_MISMATCH");
  });

  it("rejects noncanonical keys and oversized payloads before encoding", () => {
    expect(() =>
      createWindowsObjectPublicationRequest({
        key: "../outside",
        bytes,
        contentHash,
      }),
    ).toThrow("PUBLICATION_KEY_INVALID");
    expect(() =>
      createWindowsObjectPublicationRequest(
        { key, bytes, contentHash },
        bytes.byteLength - 1,
      ),
    ).toThrow("PUBLICATION_PAYLOAD_SIZE_REJECTED");
  });

  it("accepts only the matching successful response and storage key", () => {
    const response = Buffer.from(
      JSON.stringify({
        protocolVersion: 1,
        requestId: "request-1",
        ok: true,
        storageKey: key,
      }) + "\n",
    );
    expect(
      parseWindowsObjectPublicationResponse(response, "request-1", key),
    ).toBe(key);
    expect(() =>
      parseWindowsObjectPublicationResponse(response, "other-request", key),
    ).toThrow("PUBLICATION_RESPONSE_ENVELOPE_INVALID");
    expect(() =>
      parseWindowsObjectPublicationResponse(response, "request-1", "other-key"),
    ).toThrow("PUBLICATION_RESPONSE_STORAGE_KEY_MISMATCH");
  });

  it("surfaces only a validated publication error code", () => {
    const response = Buffer.from(
      JSON.stringify({
        protocolVersion: 1,
        requestId: "request-2",
        ok: false,
        error: { code: "PUBLICATION_HASH_MISMATCH" },
      }) + "\n",
    );
    expect(() =>
      parseWindowsObjectPublicationResponse(response, "request-2", key),
    ).toThrow("PUBLICATION_HASH_MISMATCH");
  });

  it("rejects malformed framing, invalid UTF-8 and extra response fields", () => {
    expect(() =>
      parseWindowsObjectPublicationResponse(
        Buffer.from('{"ok":true}\ntrailing\n'),
        "request-3",
        key,
      ),
    ).toThrow("PUBLICATION_RESPONSE_FRAME_INVALID");
    expect(() =>
      parseWindowsObjectPublicationResponse(
        Uint8Array.from([0xff, 0x0a]),
        "request-3",
        key,
      ),
    ).toThrow("PUBLICATION_RESPONSE_UTF8_INVALID");
    const response = Buffer.from(
      JSON.stringify({
        protocolVersion: 1,
        requestId: "request-3",
        ok: true,
        storageKey: key,
        path: "C:\\\\secret",
      }) + "\n",
    );
    expect(() =>
      parseWindowsObjectPublicationResponse(response, "request-3", key),
    ).toThrow("PUBLICATION_RESPONSE_STORAGE_KEY_MISMATCH");
  });
});
