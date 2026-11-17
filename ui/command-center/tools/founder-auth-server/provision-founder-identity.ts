import { pathToFileURL } from "node:url";
import {
  openOperatorIdentityRegistry,
  readOperatorInput,
} from "./FounderIdentityRegistryOperator.js";

export async function runFounderIdentityProvisioning(): Promise<void> {
  if (process.argv.length > 2) {
    throw new Error("This command accepts no arguments; identity metadata must be entered interactively");
  }

  const identityId = await readOperatorInput("Founder identity ID to provision: ");
  const operatorId = await readOperatorInput("Local operator ID: ");
  const reason = await readOperatorInput("Approval reference / reason (minimum 8 characters): ");
  process.stdout.write(`Type exactly: PROVISION FOUNDER ${identityId}\n`);
  const confirmation = await readOperatorInput("Confirmation: ");

  const registry = openOperatorIdentityRegistry();
  try {
    const record = registry.provisionFounder({
      identityId,
      operatorId,
      reason,
      confirmation,
    });
    process.stdout.write(
      `Operator attestation recorded for ${record.id}. This does not create a login session or grant capabilities.\n`,
    );
  } finally {
    registry.close();
  }
}

const invokedPath = process.argv[1];
if (invokedPath && import.meta.url === pathToFileURL(invokedPath).href) {
  runFounderIdentityProvisioning().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Unknown registry provisioning failure";
    process.stderr.write(`Founder identity provisioning failed: ${message}\n`);
    process.exitCode = 1;
  });
}
