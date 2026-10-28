$path = "src/core/spatial/command/SpatialCommandCenterRuntimeIntegrationGateway.ts"

$directory = Split-Path $path

New-Item `
-Path $directory `
-ItemType Directory `
-Force | Out-Null


@"
import type {
  SpatialCommandCenterRuntimeBinding
}
from "./SpatialCommandCenterRuntimeBinding";


export interface SpatialCommandCenterRuntimeIntegrationGateway {


  connect(
    binding: SpatialCommandCenterRuntimeBinding
  ): SpatialCommandCenterRuntimeContext;


  disconnect(): void;

}


export interface SpatialCommandCenterRuntimeContext {

  commandCenterId: string;

  activeSpaces: string[];

  connectedAt: string;

}


export class DefaultSpatialCommandCenterRuntimeIntegrationGateway
implements SpatialCommandCenterRuntimeIntegrationGateway {


  private context:
    SpatialCommandCenterRuntimeContext | null = null;


  connect(
    binding: SpatialCommandCenterRuntimeBinding
  ): SpatialCommandCenterRuntimeContext {


    this.context = {

      commandCenterId:
        binding.commandCenterId,

      activeSpaces:
        binding.bindings.map(
          item => item.space
        ),

      connectedAt:
        new Date().toISOString()

    };


    return this.context;

  }


  disconnect(): void {

    this.context = null;

  }

}
"@ | Set-Content $path -Encoding UTF8


Write-Host "[PASS] SpatialCommandCenterRuntimeIntegrationGateway created"
