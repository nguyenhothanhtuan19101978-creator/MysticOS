/**
 * MysticOS Kernel
 * Dependency Token
 *
 * Represents a type-safe identity
 * for resolving services inside Kernel Container.
 */

export interface DependencyToken<T = unknown> {
  readonly id: string;

  /**
   * Phantom type marker.
   *
   * Exists only for TypeScript type inference.
   * It has no runtime value.
   */
  readonly __type?: T;
}


export function createDependencyToken<T>(
  id: string
): DependencyToken<T> {
  return {
    id,
  };
}