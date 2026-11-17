import { pathToFileURL } from "node:url";
import {
  openOperatorIdentityRegistry,
  readOperatorInput,
} from "./FounderIdentityRegistryOperator.js";

export async function runFounderIdentityRevocation(): Promise<void> {
  if (process.argv.length > 2) {
    throw new Error("This command accepts no arguments; identity metadata must be entered interactively");
  }

  const identityId = await readOperatorInput("Founder identity ID to revoke: ");
  const operatorId = await readOperatorInput("Local operator ID: ");
  const reason = await readOperatorInput("Revocation incident / reason (minimum 8 characters): ");
  process.stdout.write(`Type exactly: REVOKE FOUNDER ${identityId}\n`);
  const confirmation = await readOperatorInput("Confirmation: ");
  if (confirmation !== `REVOKE FOUNDER ${identityId}`) {
    throw new Error("Founder identity revocation confirmation did not match");
  }

  const registry = openOperatorIdentityRegistry();
  try {
    const revoked = registry.revokeFounder({ identityId, operatorId, reason });
    if (!revoked) throw new Error("Founder identity was not found or was already revoked");
    process.stdout.write(
      `Founder identity ${identityId} has been revoked in the server registry. Re-provisioning this ID is disabled.\n`,
    );
  } finally {
    registry.close();
  }
}

const invokedPath = process.argv[1];
if (invokedPath && import.meta.url === pathToFileURL(invokedPath).href) {
  runFounderIdentityRevocation().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Unknown registry revocation failure";
    process.stderr.write(`Founder identity revocation failed: ${message}\n`);
    process.exitCode = 1;
  });
}
