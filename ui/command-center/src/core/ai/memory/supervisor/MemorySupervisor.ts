import {
  memoryStore,
} from "../MemoryStore";

import {
  MemoryEvolutionEngine,
} from "../evolution/MemoryEvolutionEngine";

export class MemorySupervisor {
  private active = false;
  private readonly evolution = new MemoryEvolutionEngine();

  start(): void {
    this.active = true;
  }

  stop(): void {
    this.active = false;
  }

  inspect() {
    return memoryStore.getAll();
  }

  evolve() {
    const agentIds = new Set(
      memoryStore.getAll().map(memory => memory.agentId),
    );

    return Array.from(agentIds).flatMap(agentId =>
      this.evolution.evolve(agentId),
    );
  }

  status() {
    const memories = memoryStore.getAll();

    return {
      active: this.active,
      memoryCount: memories.length,
      agentCount: new Set(memories.map(memory => memory.agentId)).size,
    };
  }
}

export const memorySupervisor = new MemorySupervisor();