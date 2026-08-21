export interface MysticEyesDiscoveryArtifact {
  filePath: string;
  symbolName?: string;
  kind?: string;
  jsxRole?: string;
  runtimeCapabilities?: string[];
  dependencies?: string[];
}


export interface RegistryArchitectureNode {
  id: string;
  source: string;
  type: string;
  layer: string;
  capabilities: string[];
  dependencies: string[];
}


export class MysticEyesRegistryAdapter {

  adapt(
    artifacts: MysticEyesDiscoveryArtifact[]
  ): RegistryArchitectureNode[] {

    return artifacts.map((artifact) => ({
      id:
        artifact.symbolName ??
        artifact.filePath,

      source:
        artifact.filePath,

      type:
        artifact.kind ??
        "unknown",

      layer:
        this.detectLayer(
          artifact.filePath
        ),

      capabilities:
        artifact.runtimeCapabilities ?? [],

      dependencies:
        artifact.dependencies ?? []
    }));
  }


  private detectLayer(
    filePath:string
  ):string {

    if(filePath.includes("render3d")){
      return "reality-3d";
    }

    if(filePath.includes("command-center")){
      return "command-surface";
    }

    if(filePath.includes("core/intelligence")){
      return "brain";
    }

    return "unknown";
  }
}