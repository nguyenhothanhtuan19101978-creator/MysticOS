/**
 * MCK-EYE-003.7.3
 *
 * Mutation Validation Test
 */


import {
 MutationValidationGate
}
from "../../src/core/intelligence/eye/architecture/validation/MutationValidationGate";



const gate =
new MutationValidationGate();



const source = `

export class MysticRepairGenerated {

}

`;



const result =

gate.validate(
 source
);



console.log(

JSON.stringify(
 result,
 null,
 2
)

);