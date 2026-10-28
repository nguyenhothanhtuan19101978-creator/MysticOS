/**
 * MCK-EYE-003.7.2
 *
 * AST Mutation Test
 */


import {
 ASTMutationEngine
}
from "../../src/core/intelligence/eye/architecture/ast/ASTMutationEngine";



const engine =
new ASTMutationEngine();



const result =

engine.mutate({

 file:

 "src/core/intelligence/eye/architecture/mutation/TestMutationTarget.ts",


 operation:

 "CREATE_CLASS",


 name:

 "MysticRepairGenerated"


});



console.log(result);