/**
 * MysticOS Kernel
 * Dependency Graph
 *
 * Responsibility:
 * - Maintain service dependency relationships
 * - Support dependency inspection
 * - Prepare circular dependency detection
 * - Provide runtime graph visibility
 */

export type DependencyNodeId = string;

export interface DependencyNode {
  id: DependencyNodeId;
  dependencies: Set<DependencyNodeId>;
  dependents: Set<DependencyNodeId>;
}

export class DependencyGraph {
  private readonly nodes = new Map<DependencyNodeId, DependencyNode>();

  register(nodeId: DependencyNodeId): void {
    if (this.nodes.has(nodeId)) {
      return;
    }

    this.nodes.set(nodeId, {
      id: nodeId,
      dependencies: new Set(),
      dependents: new Set(),
    });
  }

  addDependency(
    service: DependencyNodeId,
    dependency: DependencyNodeId
  ): void {
    this.register(service);
    this.register(dependency);

    const serviceNode = this.nodes.get(service);
    const dependencyNode = this.nodes.get(dependency);

    if (!serviceNode || !dependencyNode) {
      return;
    }

    serviceNode.dependencies.add(dependency);
    dependencyNode.dependents.add(service);
  }

  getDependencies(
    service: DependencyNodeId
  ): DependencyNodeId[] {
    return [
      ...(this.nodes.get(service)?.dependencies ?? []),
    ];
  }

  getDependents(
    service: DependencyNodeId
  ): DependencyNodeId[] {
    return [
      ...(this.nodes.get(service)?.dependents ?? []),
    ];
  }

  has(service: DependencyNodeId): boolean {
    return this.nodes.has(service);
  }

  remove(service: DependencyNodeId): void {
    const node = this.nodes.get(service);

    if (!node) {
      return;
    }

    for (const dependency of node.dependencies) {
      this.nodes
        .get(dependency)
        ?.dependents.delete(service);
    }

    for (const dependent of node.dependents) {
      this.nodes
        .get(dependent)
        ?.dependencies.delete(service);
    }

    this.nodes.delete(service);
  }

  entries(): DependencyNode[] {
    return Array.from(this.nodes.values());
  }

  clear(): void {
    this.nodes.clear();
  }
}