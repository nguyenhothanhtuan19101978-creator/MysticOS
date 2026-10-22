export class CompanionMemory {
  private memories: string[] = [];

  remember(data: string) {
    this.memories.push(data);
  }

  recall() {
    return this.memories;
  }
}
