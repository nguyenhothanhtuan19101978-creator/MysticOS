import {
    describe,
    expect,
    it,
} from "vitest";

import {
    JSXSemanticAnalyzer,
} from "../JSXSemanticAnalyzer";

import {
    JSXSemanticDependencyAnalyzer,
} from "../JSXSemanticDependencyAnalyzer";

import {
    createJSXSemanticDependencyContext,
} from "../JSXSemanticDependencyContext";


describe(
"MCK-EYE-INTELLIGENCE-002.4 â€” JSX Semantic Dependency Intelligence",
()=>{

const source = `
export function MainScreen(){

return (
<RealityShell>
    <PresenceSurface
        visible={isActive}
        onOpen={handleOpen}
    >
        <CommandPanel/>
    </PresenceSurface>
</RealityShell>
)

}
`;


function analyze(){

return new JSXSemanticAnalyzer()
.analyze(
"MainScreen.tsx",
source,
);

}


it(
"builds valid dependency analysis",
()=>{

const result =
new JSXSemanticDependencyAnalyzer()
.analyze(
analyze().tree
);


expect(result.valid)
.toBe(true);


expect(
result.dependencies.length
)
.toBeGreaterThan(0);

});


it(
"creates semantic dependency context",
()=>{

const context =
createJSXSemanticDependencyContext(
    analyze().tree.file,
    [],
);


expect(
context.valid
)
.toBe(true);

});

});
