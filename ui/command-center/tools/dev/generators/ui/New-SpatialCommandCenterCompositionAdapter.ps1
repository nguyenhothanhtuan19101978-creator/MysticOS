$path = "src/core/spatial/command/SpatialCommandCenterCompositionAdapter.ts"

New-Item `
Split-Path $path `
-ItemType Directory `
-Force | Out-Null


@"
import type {
  SpatialCommandCenterComposition,
  SpatialCommandCenterCompositionZone,
  SpatialCommandSurfaceReference
}
from "./SpatialCommandCenterContract";


export interface SpatialCommandCenterCompositionAdapter {

  compose(
    surfaces: SpatialCommandSurfaceReference[]
  ): SpatialCommandCenterComposition;

}


export class DefaultSpatialCommandCenterCompositionAdapter
implements SpatialCommandCenterCompositionAdapter {


  compose(
    surfaces: SpatialCommandSurfaceReference[]
  ): SpatialCommandCenterComposition {


    const zones =
      this.groupBySpace(surfaces);


    return {

      id: "MYSTIC_COMMAND_CENTER",

      generatedAt:
        new Date().toISOString(),

      zones,

      totalSurfaces:
        surfaces.length

    };

  }


  private groupBySpace(
    surfaces: SpatialCommandSurfaceReference[]
  ): SpatialCommandCenterCompositionZone[] {


    const map =
      new Map<string, SpatialCommandSurfaceReference[]>();


    for (const surface of surfaces) {

      const current =
        map.get(surface.space) ?? [];

      current.push(surface);

      map.set(surface.space, current);

    }


    return Array.from(map.entries())
      .map(([space, items]) => ({

        space: space as SpatialCommandCenterCompositionZone["space"],

        surfaces: items

      }));

  }

}
"@ | Set-Content $path -Encoding UTF8

Write-Host "[PASS] SpatialCommandCenterCompositionAdapter created"
