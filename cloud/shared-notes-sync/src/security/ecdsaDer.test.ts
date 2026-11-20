import { describe, expect, it } from "vitest";
import { ecdsaP256DerToP1363 } from "./ecdsaDer";

function fromHex(value: string): Uint8Array {
  return Uint8Array.from(value.match(/.{2}/g) ?? [], byte => Number.parseInt(byte, 16));
}

function toHex(value: Uint8Array): string {
  return Array.from(value, byte => byte.toString(16).padStart(2, "0")).join("");
}

describe("ECDSA P-256 DER to IEEE-P1363 conversion", () => {
  it("converts a fixed public RFC 6979 P-256/SHA-256 signature and verifies it with WebCrypto", async () => {
    const der = fromHex(
      "3046022100efd48b2aacb6a8fd1140dd9cd45e81d69d2c877b56aaf991c34d0ea84eaf3716" +
      "022100f7cb1c942d657c41d436c7a1b6e29f65f3e900dbb9aff4064dc4ab2f843acda8",
    );
    const p1363 = ecdsaP256DerToP1363(der);
    expect(p1363.byteLength).toBe(64);
    expect(toHex(p1363)).toBe(
      "efd48b2aacb6a8fd1140dd9cd45e81d69d2c877b56aaf991c34d0ea84eaf3716" +
      "f7cb1c942d657c41d436c7a1b6e29f65f3e900dbb9aff4064dc4ab2f843acda8",
    );
    const publicKey = await crypto.subtle.importKey(
      "jwk",
      {
        kty: "EC", crv: "P-256",
        x: "YP7UuiVanTHJYet0xjVtaMBJuJI7Yfps5mliLmDyn7Y",
        y: "eQP-EAi4vJmkGunpVii8ZPLxsgwtfp9Rd6PClNRGIpk",
        ext: true, key_ops: ["verify"],
      },
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"],
    );
    await expect(crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      publicKey,
      p1363,
      new TextEncoder().encode("sample"),
    )).resolves.toBe(true);
  });

  it("rejects empty, truncated, oversized and trailing DER data", () => {
    for (const input of [
      new Uint8Array(),
      fromHex("3006020101020101"),
      fromHex("300602010102010101"),
      new Uint8Array(73),
    ]) {
      expect(() => ecdsaP256DerToP1363(input)).toThrow();
    }
  });

  it("rejects negative, zero and non-minimally padded INTEGER scalars", () => {
    for (const input of [
      fromHex("3006020180020101"),
      fromHex("3006020100020101"),
      fromHex("300702020001020101"),
    ]) {
      expect(() => ecdsaP256DerToP1363(input)).toThrow();
    }
  });

  it("rejects a scalar equal to the P-256 group order", () => {
    const order = "ffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551";
    const r = "00" + order;
    const s = "01";
    const body = "02" + "21" + r + "02" + "01" + s;
    const der = fromHex("30" + (body.length / 2).toString(16).padStart(2, "0") + body);
    expect(() => ecdsaP256DerToP1363(der)).toThrow(/outside the P-256 range/);
  });

  it("rejects non-sequence tags and inconsistent sequence lengths", () => {
    expect(() => ecdsaP256DerToP1363(fromHex("3106020101020101"))).toThrow(/sequence/);
    expect(() => ecdsaP256DerToP1363(fromHex("3007020101020101"))).toThrow(/sequence length/);
  });
});
