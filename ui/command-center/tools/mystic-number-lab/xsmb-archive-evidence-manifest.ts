import { createXSMBArchiveEvidenceManifest } from "./xsmb-archive-reader.js";

async function main(): Promise<void> {
  const { manifest, manifestPath } =
    await createXSMBArchiveEvidenceManifest();
  const standard = manifest.entries.filter(
    (item) => item.archiveFormat === "STANDARD",
  ).length;
  const legacy = manifest.entries.filter(
    (item) => item.archiveFormat === "RECOVERY_LEGACY",
  ).length;

  process.stdout.write(
    "XSMB_ARCHIVE_EVIDENCE_MANIFEST=" +
      (manifest.quarantined.length === 0 ? "PASS" : "PARTIAL") +
      "\n",
  );
  process.stdout.write(
    "ARCHIVES=" +
      manifest.entries.length +
      ";STANDARD=" +
      standard +
      ";RECOVERY_LEGACY=" +
      legacy +
      ";QUARANTINED=" +
      manifest.quarantined.length +
      ";OBSERVED_ORIGINS=" +
      manifest.observedUpstreamOrigins.length +
      "\n",
  );
  process.stdout.write(
    "PROVENANCE=SINGLE_SOURCE_ARCHIVE;PRODUCTION_CONSENSUS=BLOCKED\n",
  );
  process.stdout.write("MANIFEST_HASH=" + manifest.manifestHash + "\n");
  process.stdout.write("MANIFEST=" + manifestPath + "\n");
  if (manifest.quarantined.length > 0) {
    process.exitCode = 1;
  }
}

await main();
