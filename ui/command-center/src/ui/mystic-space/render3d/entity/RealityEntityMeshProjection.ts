import type { RealityEntityMeshBinding } from "../contracts/RealityEntityMeshBinding";

export function projectEntityMesh(entity: RealityEntityMeshBinding) {
  return {
    id: entity.entityId,

    position: entity.position,

    scale: entity.scale,

    meshType: entity.entityType,
  };
}
