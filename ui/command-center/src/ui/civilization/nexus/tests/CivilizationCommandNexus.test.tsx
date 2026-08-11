import {
describe,
expect,
it
}
from "vitest";


import {
CivilizationCommandNexus
}
from "../CivilizationCommandNexus";


describe(
"MCK-CIV-VIS-010 Civilization Command Nexus",
()=>{


it(
"should render civilization nexus",
()=>{


const nexus =
CivilizationCommandNexus();


expect(
nexus.props["data-testid"]
)
.toBe(
"civilization-command-nexus"
);


});


});
