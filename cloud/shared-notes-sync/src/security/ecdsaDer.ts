const P256_ORDER = BigInt("0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551");

/**
 * Converts strict ASN.1 DER ECDSA P-256 to WebCrypto IEEE-P1363 r || s.
 * Rejects non-canonical DER, negative/zero/out-of-range scalars and trailing bytes.
 */
export function ecdsaP256DerToP1363(der: Uint8Array): Uint8Array {
  if (!(der instanceof Uint8Array) || der.byteLength < 8 || der.byteLength > 72) {
    throw new Error("ECDSA DER signature has an invalid length.");
  }
  let offset = 0;
  const readLength = (): number => {
    if (offset >= der.byteLength) throw new Error("ECDSA DER length is truncated.");
    const first = der[offset++];
    if (first < 0x80) return first;
    const count = first & 0x7f;
    if (count === 0 || count > 2 || offset + count > der.byteLength) {
      throw new Error("ECDSA DER length encoding is invalid.");
    }
    if (der[offset] === 0) throw new Error("ECDSA DER length is not minimally encoded.");
    let length = 0;
    for (let i = 0; i < count; i++) length = (length * 256) + der[offset++];
    if (length < 0x80 || (count === 2 && length <= 0xff)) {
      throw new Error("ECDSA DER length is not minimally encoded.");
    }
    return length;
  };
  if (der[offset++] !== 0x30) throw new Error("ECDSA DER signature must be a sequence.");
  if (readLength() !== der.byteLength - offset) {
    throw new Error("ECDSA DER sequence length does not match the input.");
  }
  const readScalar = (): Uint8Array => {
    if (offset >= der.byteLength || der[offset++] !== 0x02) {
      throw new Error("ECDSA DER scalar must be an INTEGER.");
    }
    const length = readLength();
    if (length < 1 || length > 33 || offset + length > der.byteLength) {
      throw new Error("ECDSA DER scalar length is invalid.");
    }
    let scalar = der.slice(offset, offset + length);
    offset += length;
    if ((scalar[0] & 0x80) !== 0) throw new Error("ECDSA DER scalar must be positive.");
    if (scalar.length > 1 && scalar[0] === 0) {
      if ((scalar[1] & 0x80) === 0) throw new Error("ECDSA DER scalar has redundant padding.");
      scalar = scalar.slice(1);
    }
    if (scalar.length > 32) throw new Error("ECDSA DER scalar exceeds P-256 width.");
    const hex = Array.from(scalar, byte => byte.toString(16).padStart(2, "0")).join("");
    const value = BigInt("0x" + hex);
    if (value === 0n || value >= P256_ORDER) {
      throw new Error("ECDSA DER scalar is outside the P-256 range.");
    }
    const padded = new Uint8Array(32);
    padded.set(scalar, 32 - scalar.length);
    return padded;
  };
  const r = readScalar();
  const s = readScalar();
  if (offset !== der.byteLength) throw new Error("ECDSA DER signature has trailing data.");
  const result = new Uint8Array(64);
  result.set(r, 0);
  result.set(s, 32);
  return result;
}
