/**
 * MCK-AUTO-021.5
 *
 * Development Intelligence Runtime Surface Contract v0.1
 *
 * Defines read-only runtime intelligence surface.
 */


export type DevelopmentRuntimeSurfaceCommand =
  | "runtime.intelligence.status"
  | "runtime.intelligence.context"
  | "runtime.intelligence.observation"
  | "runtime.intelligence.audit";


export interface DevelopmentRuntimeSurfaceState {

  module: string;

  status: string;

  contextId: string;

  governance: string;

  payload: unknown;
}