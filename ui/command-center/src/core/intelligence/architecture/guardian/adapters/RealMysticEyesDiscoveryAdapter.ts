import {
  ArchitectureAnalyzer
} from "../../code-vision/ArchitectureAnalyzer";

import {
  JSXSemanticAnalyzer
} from "../../code-vision/JSXSemanticAnalyzer";

import {
  RuntimeBehaviorSemanticAggregator
} from "../../eye/runtime/RuntimeBehaviorSemanticAggregator";


export interface MysticEyesDiscoveryArtifact {

  filePath:string;

  symbolName?:string;

  kind?:string;

  jsxRole?:string;

  runtimeCapabilities:string[];

  dependencies:string[];

}


export class RealMysticEyesDiscoveryAdapter {


  private architectureAnalyzer =
    new ArchitectureAnalyzer();


  private jsxAnalyzer =
    new JSXSemanticAnalyzer();


  private runtimeAggregator =
    new RuntimeBehaviorSemanticAggregator();



  discover(
    files:string[]
  ):MysticEyesDiscoveryArtifact[]{


    return files.map(file=>{


      const architecture =
        this.architectureAnalyzer.analyze(
          file
        );


      const jsx =
        this.jsxAnalyzer.analyze(
          file
        );


      const runtime =
        this.runtimeAggregator.aggregate(
          file
        );


      return {

        filePath:file,

        symbolName:
          architecture.name,

        kind:
          architecture.type,

        jsxRole:
          jsx.role,

        runtimeCapabilities:
          runtime.capabilities ?? [],

        dependencies:
          architecture.dependencies ?? []

      };

    });

  }

}