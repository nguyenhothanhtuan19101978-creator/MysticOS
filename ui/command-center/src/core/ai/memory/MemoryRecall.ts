import { memorySearch } from "./search/MemorySearch";

class MemoryRecall {
  recall(
    agentId: string,

    context: string,
  ) {
    return memorySearch.search(
      agentId,

      context,
    );
  }
}

export const memoryRecall = new MemoryRecall();
