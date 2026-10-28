$path = "src/core/spatial/command/SpatialCommandCenterRuntimeBinding.ts"

$directory = Split-Path $path

New-Item `
-Path $directory `
-ItemType Directory `
-Force | Out-Null


@"
import type {
  SpatialCommandCenterComposition,
  SpatialCompositionSpace
}
from "./SpatialCommandCenterContract";


export interface SpatialRuntimeBinding {

  space: SpatialCompositionSpace;

  surfaceCount: number;

}


export interface SpatialCommandCenterRuntimeBinding {

  commandCenterId: string;

  bindings: SpatialRuntimeBinding[];

  generatedAt: string;

}


export interface SpatialCommandCenterRuntimeBinder {

  bind(
    composition: SpatialCommandCenterComposition
  ): SpatialCommandCenterRuntimeBinding;

}


export class DefaultSpatialCommandCenterRuntimeBinder
implements SpatialCommandCenterRuntimeBinder {


  bind(
    composition: SpatialCommandCenterComposition
  ): SpatialCommandCenterRuntimeBinding {


    return {

      commandCenterId:
        composition.id,

      generatedAt:
        new Date().toISOString(),

      bindings:
        composition.zones.map(zone => ({

          space: zone.space,

          surfaceCount:
            zone.surfaces.length

        }))

    };

  }

}
"@ | Set-Content $path -Encoding UTF8

Write-Host "[PASS] SpatialCommandCenterRuntimeBinding created"
