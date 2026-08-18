import {
    describe,
    expect,
    it
}
from "vitest";


import {
    SourceCodeReader
}
from "../reader/SourceCodeReader";



describe(

"MCK-EYE-INTELLIGENCE-005 Source Code Reader",

()=>{


it(

"reads component source structure",

()=>{


const reader =
    new SourceCodeReader();



const result =
reader.read({

    filePath:
    "MysticOSWorldComposition.tsx",


    extension:
    ".tsx",


    lines:
    10,


    content:
`
import React from "react";

export function MysticWorld(){

 return <Canvas />;

}
`

});



expect(
result.symbols.length
)
.toBeGreaterThan(0);



expect(
result.meaning.role
)
.toBe(
"RUNTIME"
);



});


});