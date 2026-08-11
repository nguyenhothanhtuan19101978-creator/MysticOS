import { describe,expect,it } from "vitest";


import {
CivilizationEvolutionTimeline
}
from "../CivilizationEvolutionTimeline";


describe(
"MCK-CIV-VIS-008 Civilization Evolution Timeline Horizon",
()=>{


it(
"should render evolution horizon",
()=>{


const timeline =
CivilizationEvolutionTimeline();



expect(
timeline.props["data-testid"]
)
.toBe(
"civilization-evolution-timeline"
);


}

);


});
