import type {
  SpatialCommandCenterComposition,
  SpatialCommandCompositionZone,
  SpatialCommandSurfaceReference,
} from "./SpatialCommandCenterContract";


export class SpatialCommandCenterCompositionAdapter {


  public compose(
    surfaces: SpatialCommandSurfaceReference[],
  ): SpatialCommandCenterComposition {

    const zones = this.groupBySpace(surfaces);

    return {
      id: "MYSTIC_COMMAND_CENTER",
      generatedAt: new Date().toISOString(),
      zones,
      totalSurfaces: surfaces.length,
    };

  }



  private groupBySpace(
    surfaces: SpatialCommandSurfaceReference[],
  ): SpatialCommandCompositionZone[] {

    const grouped =
      new Map<string, SpatialCommandSurfaceReference[]>();


    for (const surface of surfaces) {

      const current =
        grouped.get(surface.space) ?? [];

      current.push(surface);

      grouped.set(
        surface.space,
        current,
      );

    }



    return Array.from(grouped.entries())
      .map(
        ([space, zoneSurfaces]) => ({
          space: space as SpatialCommandCompositionZone["space"],
          surfaces: zoneSurfaces,
        }),
      );

  }


}