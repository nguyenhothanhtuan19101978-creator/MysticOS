import {
describe,
expect,
it
}
from "vitest";


import {
CivilizationNeuralField
}
from "../CivilizationNeuralField";



describe(
"MCK-CIV-VIS-012 Civilization Neural Network Field",
()=>{


it(
"should render neural network field",
()=>{


const field =
CivilizationNeuralField();



expect(
field.props["data-testid"]
)
.toBe(
"civilization-neural-field"
);


});


});
