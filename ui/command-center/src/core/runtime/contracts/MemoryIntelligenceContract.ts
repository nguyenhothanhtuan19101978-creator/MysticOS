/**
 * MysticOS Runtime Memory Intelligence Contract
 *
 * Boundary between:
 * Runtime Core
 * and
 * AI Memory Intelligence implementation
 *
 * Runtime depends on this contract only.
 * Runtime must not depend directly on:
 * - supervisor
 * - consolidation
 * - learning internals
 */

export interface MemoryIntelligenceContract {

  /**
   * Record runtime memory signal.
   */
  record(signal: unknown): Promise<void>;


  /**
   * Retrieve memory health state.
   */
  getHealth(): Promise<unknown>;


  /**
   * Synchronize memory intelligence cycle.
   */
  synchronize(): Promise<void>;

}
