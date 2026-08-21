import {
 MysticEyesRegistryAdapter
} from "./adapters/MysticEyesRegistryAdapter";

import {
 ArchitectureRegistryGenerator
} from "./ArchitectureRegistryGenerator";


const mockMysticEyesArtifacts = [

 {
  filePath:
  "src/ui/mystic-space/render3d/components/MysticReality3DRenderer.tsx",

  symbolName:
  "MysticReality3DRenderer",

  kind:
  "component",

  runtimeCapabilities:[
    "canvas",
    "three-runtime"
  ],

  dependencies:[
    "@react-three/fiber"
  ]
 }

];


const adapter =
 new MysticEyesRegistryAdapter();


const nodes =
 adapter.adapt(
   mockMysticEyesArtifacts
 );


const generator =
 new ArchitectureRegistryGenerator();


const registry =
 generator.generate(nodes);


console.log(
 JSON.stringify(
   registry,
   null,
   2
 )
);