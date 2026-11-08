import type {
  CouncilEvidenceWorkingMemory,
  CouncilEvidenceWorkingMemoryEntry,
  CouncilEvidenceWorkingMemoryQuery,
} from "./CouncilEvidenceWorkingMemoryContract";


export class CouncilEvidenceWorkingMemoryStore
  implements CouncilEvidenceWorkingMemory
{

  private readonly entries:
    CouncilEvidenceWorkingMemoryEntry[] = [];


  remember(
    entry:
      CouncilEvidenceWorkingMemoryEntry,
  ): void {

    const existingIndex = this.entries.findIndex(
      (current) => current.id === entry.id,
    );

    if (existingIndex >= 0) {
      this.entries[existingIndex] = entry;
      return;
    }

    this.entries.push(entry);
  }


  recall(
    query:
      CouncilEvidenceWorkingMemoryQuery,
  ):
    readonly CouncilEvidenceWorkingMemoryEntry[] {

    return this.entries.filter(
      (entry) => {

        if (
          query.checkpoint &&
          entry.checkpoint !== query.checkpoint
        ) {
          return false;
        }


        if (
          query.assessment &&
          entry.assessment !== query.assessment
        ) {
          return false;
        }


        return true;
      },
    );
  }


  size(): number {
    return this.entries.length;
  }


  clear(): void {
    this.entries.length = 0;
  }
}