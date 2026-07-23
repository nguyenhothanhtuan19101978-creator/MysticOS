export interface RegistryItem {
  id: string;
  version?: string;
}

class MetadataRegistry {
  private readonly items = new Map<string, RegistryItem>();

  register(item: RegistryItem): void {
    this.items.set(item.id, item);
  }

  get(id: string): RegistryItem | undefined {
    return this.items.get(id);
  }

  list(): RegistryItem[] {
    return [...this.items.values()];
  }
}

export const registry = new MetadataRegistry();