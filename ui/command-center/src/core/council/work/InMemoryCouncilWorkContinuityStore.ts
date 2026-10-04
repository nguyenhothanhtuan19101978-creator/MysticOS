import type {
  CouncilWorkContinuityRecord,
  CouncilWorkContinuityStore,
} from "./CouncilWorkContinuityContract";

export class InMemoryCouncilWorkContinuityStore
  implements CouncilWorkContinuityStore
{
  private readonly records = new Map<
    string,
    CouncilWorkContinuityRecord
  >();

  async save(
    record: CouncilWorkContinuityRecord,
  ): Promise<void> {
    this.records.set(record.workId, record);
  }

  async load(
    workId: string,
  ): Promise<CouncilWorkContinuityRecord | null> {
    return this.records.get(workId) ?? null;
  }

  async loadActive(): Promise<CouncilWorkContinuityRecord | null> {
    const records = Array.from(this.records.values());

    return records.length > 0
      ? records[records.length - 1]
      : null;
  }

  async clear(
    workId: string,
  ): Promise<void> {
    this.records.delete(workId);
  }
}
