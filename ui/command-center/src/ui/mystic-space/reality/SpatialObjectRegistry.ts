export interface SpatialObjectDescriptor {
  id: string;

  x: number;

  y: number;

  z: number;

  scale?: number;

  rotate?: number;
}

export class SpatialObjectRegistry {
  private objects: Map<string, SpatialObjectDescriptor> = new Map();

  register(object: SpatialObjectDescriptor) {
    this.objects.set(
      object.id,

      object,
    );
  }

  get(id: string) {
    return this.objects.get(id);
  }

  all() {
    return Array.from(this.objects.values());
  }
}

export const spatialObjectRegistry = new SpatialObjectRegistry();
