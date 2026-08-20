/**
 * MCK-EYE-003.8
 *
 * Autonomous Architecture Evolution Engine
 */

import type { EvolutionCycle } from "./EvolutionCycle";
import type { EvolutionObservation } from "./EvolutionObservation";
import { ArchitectureEvolutionMemory } from "./ArchitectureEvolutionMemory";

interface EvolutionCycleContext {
  cycle: EvolutionCycle;
  sourceFile: string;
}

export class ArchitectureEvolutionEngine {
  private readonly memory =
    new ArchitectureEvolutionMemory();

  private readonly cycles =
    new Map<string, EvolutionCycleContext>();

  /**
   * Last generated numeric cycle ID.
   *
   * The public ID contract remains:
   *
   *   evolution-<digits>
   *
   * while guaranteeing uniqueness when multiple cycles are
   * started within the same millisecond.
   */
  private lastCycleId = 0;

  private createCycleId(): string {
    const timestamp = Date.now();

    this.lastCycleId = Math.max(
      timestamp,
      this.lastCycleId + 1,
    );

    return `evolution-${this.lastCycleId}`;
  }

  start(
    file: string,
    issue: string,
  ): EvolutionCycle {
    const now = new Date().toISOString();

    const cycle: EvolutionCycle = {
      id: this.createCycleId(),
      status: "OBSERVING",
      startedAt: now,
    };

    const observation: EvolutionObservation = {
      id: `${cycle.id}-initial`,
      sourceFile: file,
      detectedIssue: issue,
      improvement: "",
      confidence: 0,
      observedAt: now,
    };

    this.cycles.set(cycle.id, {
      cycle,
      sourceFile: file,
    });

    this.memory.remember(observation);

    return cycle;
  }

  observe(
    cycleId: string,
    observation: EvolutionObservation,
  ): EvolutionCycle | undefined {
    const cycleContext = this.cycles.get(cycleId);

    if (!cycleContext) {
      return undefined;
    }

    if (observation.sourceFile !== cycleContext.sourceFile) {
      return undefined;
    }

    /*
     * Fully-qualified observation IDs belong to the cycle
     * encoded in their ID.
     *
     * Example:
     *
     *   evolution-123-analysis-01
     *
     * belongs to:
     *
     *   evolution-123
     *
     * Therefore an observation carrying another cycle's
     * fully-qualified ID must be rejected.
     */
    const evolutionPrefix = "evolution-";

    const isFullyQualified =
      observation.id.startsWith(evolutionPrefix);

    if (
      isFullyQualified &&
      !observation.id.startsWith(`${cycleId}-`)
    ) {
      return undefined;
    }

    /*
     * Short observation IDs are local to the supplied cycle.
     *
     * Example:
     *
     *   analysis-01
     *
     * becomes:
     *
     *   evolution-123-analysis-01
     */
    const normalizedObservation: EvolutionObservation = {
      ...observation,
      id: isFullyQualified
        ? observation.id
        : `${cycleId}-${observation.id}`,
    };

    this.memory.remember(normalizedObservation);

    const nextCycle: EvolutionCycle = {
      ...cycleContext.cycle,
      status: "ANALYZING",
    };

    this.cycles.set(cycleId, {
      ...cycleContext,
      cycle: nextCycle,
    });

    return nextCycle;
  }

  getHistory(): EvolutionObservation[] {
    return this.memory.getHistory();
  }
}