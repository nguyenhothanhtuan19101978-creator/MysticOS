import {
describe,
expect,
it
}
from "vitest";


import {
FounderGenesisSeal
}
from "../FounderGenesisSeal";



describe(
"MCK-CIV-VIS-013 Founder Genesis Identity Seal",
()=>{


it(
"should render founder genesis identity",
()=>{


const seal =
FounderGenesisSeal();



expect(
seal.props["data-testid"]
)
.toBe(
"founder-genesis-seal"
);


});


});
