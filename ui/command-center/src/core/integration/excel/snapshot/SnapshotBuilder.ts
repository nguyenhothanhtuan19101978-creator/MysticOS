import type { MysticOSSnapshot } from "./MysticOSSnapshot";

export class SnapshotBuilder {
  build(
    domain: string,
    records: Array<Record<string, unknown>>
  ): MysticOSSnapshot {
    return {
      generatedAt: new Date().toISOString(),
      domain,
      records,
    };
  }
}
