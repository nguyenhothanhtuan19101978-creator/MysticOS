export type SpatialCommandCenterId =
  "MYSTIC_COMMAND_CENTER";


export type SpatialCompositionSpace =
  | "RUNTIME_SPACE"
  | "INTELLIGENCE_SPACE"
  | "CONSTITUTION_SPACE"
  | "MEMORY_SPACE"
  | "AGENT_SPACE"
  | "UNKNOWN";


export interface SpatialCommandSurfaceReference {

  file: string;

  space: SpatialCompositionSpace;

  artifactType?: string;

  metadata?: Record<string, unknown>;

}


export interface SpatialCommandCompositionZone {

  space: SpatialCompositionSpace;

  surfaces: SpatialCommandSurfaceReference[];

}


export interface SpatialCommandCenterComposition {

  id: SpatialCommandCenterId;

  generatedAt: string;

  zones: SpatialCommandCompositionZone[];

  totalSurfaces: number;

}


export interface SpatialCommandCenterComposerInput {

  surfaces: SpatialCommandSurfaceReference[];

}
