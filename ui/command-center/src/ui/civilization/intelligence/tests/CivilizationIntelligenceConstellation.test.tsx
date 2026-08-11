import {describe,expect,it} from "vitest";


import {
CivilizationIntelligenceConstellation
}
from "../CivilizationIntelligenceConstellation";


describe(
"MCK-CIV-VIS-009 Intelligence Constellation",
()=>{


it(
"should render intelligence constellation",
()=>{


const surface =
CivilizationIntelligenceConstellation();


expect(
surface.props["data-testid"]
)
.toBe(
"civilization-intelligence-constellation"
);


});


});
