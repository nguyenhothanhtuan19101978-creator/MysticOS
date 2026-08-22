import {
describe,
it,
expect
} from "vitest";


import {
MemoryIndex
}
from "../query/MemoryIndex";


describe(
"MCK-MEMORY-CIVILIZATION-003",
()=>{


it(
"recalls indexed memory",
()=>{


const index =
new MemoryIndex();


index.add({

id:"MEM-001",

category:
"checkpoint",

source:
"git",

subject:
"MCK-REALITY-3D-VISUAL-016",

timestamp:
Date.now(),

payload:
{
commit:"f4b99618"
}

});



const result =
index.find(
"MCK-REALITY-3D-VISUAL-016"
);



expect(
result.length
)
.toBe(1);


});


});
