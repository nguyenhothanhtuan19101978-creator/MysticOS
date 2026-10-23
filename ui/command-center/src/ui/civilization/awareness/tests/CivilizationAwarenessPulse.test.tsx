import {
describe,
expect,
it
}
from "vitest";


import {
CivilizationAwarenessPulse
}
from "../CivilizationAwarenessPulse";



describe(
"MCK-CIV-VIS-014 Civilization Awareness Pulse",
()=>{


it(
"should render awareness pulse",
()=>{


const pulse =
CivilizationAwarenessPulse();



expect(
pulse.props["data-testid"]
)
.toBe(
"civilization-awareness-pulse"
);


});


});
