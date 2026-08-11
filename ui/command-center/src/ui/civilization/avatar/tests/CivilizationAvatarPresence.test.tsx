import {
describe,
expect,
it
}
from "vitest";


import {
CivilizationAvatarPresence
}
from "../CivilizationAvatarPresence";


describe(
"MCK-CIV-VIS-011 Civilization Avatar Consciousness",
()=>{


it(
"should render avatar presence layer",
()=>{


const avatar =
CivilizationAvatarPresence();



expect(
avatar.props["data-testid"]
)
.toBe(
"civilization-avatar-presence"
);


});


});
