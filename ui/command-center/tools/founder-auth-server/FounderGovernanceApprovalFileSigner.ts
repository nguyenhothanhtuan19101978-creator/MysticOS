import {
  createPrivateKey,
  createPublicKey,
  sign as signBytes,
  timingSafeEqual,
  type KeyObject,
} from "node:crypto";
import { lstatSync, readFileSync } from "node:fs";
import { isAbsolute } from "node:path";
import type { FounderGovernanceApprovalSigner } from "../auth-contracts/FounderGovernanceApproval.js";

export interface FounderGovernanceApprovalFileSignerOptions {
  readonly keyId: string;
  readonly privateKeyFile: string;
  readonly trustedPublicKeyPem: string;
}

/**
 * Loads a provisioned Ed25519 private key and verifies its public-key identity
 * against independently trusted server configuration.
 */
export class FounderGovernanceApprovalFileSigner implements FounderGovernanceApprovalSigner {
  readonly keyId: string;
  private readonly privateKey: KeyObject;

  constructor(options: FounderGovernanceApprovalFileSignerOptions) {
    if (
      typeof options.keyId !== "string" ||
      !/^[A-Za-z0-9._-]{1,128}$/u.test(options.keyId) ||
      typeof options.privateKeyFile !== "string" ||
      !isAbsolute(options.privateKeyFile) ||
      typeof options.trustedPublicKeyPem !== "string" ||
      options.trustedPublicKeyPem.length === 0
    ) {
      throw new Error("Invalid Founder governance signer configuration");
    }

    let file;
    try {
      file = lstatSync(options.privateKeyFile);
    } catch {
      throw new Error("Founder governance private key file is unavailable");
    }
    if (!file.isFile() || file.isSymbolicLink()) {
      throw new Error("Founder governance private key must be a regular file");
    }

    let privateKeyPem: string;
    try {
      privateKeyPem = readFileSync(options.privateKeyFile, "utf8");
      const afterRead = lstatSync(options.privateKeyFile);
      if (
        !afterRead.isFile() ||
        afterRead.isSymbolicLink() ||
        afterRead.dev !== file.dev ||
        afterRead.ino !== file.ino
      ) {
        throw new Error(
          "Founder governance private key file changed during read",
        );
      }
    } catch {
      throw new Error("Founder governance private key file is unreadable");
    }

    try {
      this.privateKey = createPrivateKey(privateKeyPem);
    } catch {
      throw new Error("Founder governance private key PEM is invalid");
    }

    if (this.privateKey.asymmetricKeyType !== "ed25519") {
      throw new Error("Founder governance signing key must be Ed25519");
    }

    let trustedPublicKey: KeyObject;
    try {
      trustedPublicKey = createPublicKey(options.trustedPublicKeyPem);
    } catch {
      throw new Error("Founder governance trusted public key is invalid");
    }
    if (trustedPublicKey.asymmetricKeyType !== "ed25519") {
      throw new Error("Founder governance trusted public key must be Ed25519");
    }

    const derived = createPublicKey(this.privateKey).export({
      type: "spki",
      format: "der",
    });
    const trusted = trustedPublicKey.export({
      type: "spki",
      format: "der",
    });
    if (
      derived.byteLength !== trusted.byteLength ||
      !timingSafeEqual(derived, trusted)
    ) {
      throw new Error(
        "Founder governance private key does not match the trusted public key",
      );
    }

    this.keyId = options.keyId;
  }

  sign(payload: Uint8Array): Uint8Array {
    return new Uint8Array(
      signBytes(null, Buffer.from(payload), this.privateKey),
    );
  }
}
