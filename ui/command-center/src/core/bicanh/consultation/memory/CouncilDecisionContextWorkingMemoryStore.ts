import type {
  CouncilDecisionContextWorkingMemory,
  CouncilDecisionContextWorkingMemoryEntry,
} from "./CouncilDecisionContextWorkingMemoryContract";


export class CouncilDecisionContextWorkingMemoryStore
  implements CouncilDecisionContextWorkingMemory
{

  private readonly entries:
    CouncilDecisionContextWorkingMemoryEntry[] = [];


  remember(
    entry:
      CouncilDecisionContextWorkingMemoryEntry,
  ): void {

    this.entries.push(entry);

  }


  recall(
    checkpoint?:
      string,
  ):
    readonly CouncilDecisionContextWorkingMemoryEntry[] {

    if (!checkpoint) {

      return [
        ...this.entries,
      ];

    }


    return this.entries.filter(
      (entry) =>
        entry.checkpoint === checkpoint,
    );

  }


  size(): number {

    return this.entries.length;

  }


  clear(): void {

    this.entries.length = 0;

  }

}