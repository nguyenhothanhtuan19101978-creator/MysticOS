import {
describe,
expect,
it
}
from "vitest";


import {
ASTSourceReader
}
from "../ast-reader/ASTSourceReader";


import {
ASTSemanticInterpreter
}
from "../ast-reader/ASTSemanticInterpreter";



describe(

"MCK-EYE-INTELLIGENCE-005.1 AST Source Reality",

()=>{


it(

"builds architecture tree",

()=>{


const reader =
new ASTSourceReader();



const tree =
reader.read(

"Reality.tsx",

`

export function Reality(){

 return (

    <Canvas />

 );

}

`

);



expect(
tree.root.children.length
)
.toBeGreaterThan(0);



const brain =
new ASTSemanticInterpreter();



const result =
brain.analyze(tree);



expect(
result.runtimeRisk
)
.toBe(
"3D_RUNTIME_DETECTED"
);



});


});