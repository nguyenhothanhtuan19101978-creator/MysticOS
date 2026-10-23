/**
 * MCK-EYE-003.7.2
 *
 * AST Mutation Request
 */


export interface ASTMutationRequest {


 file:string;


 operation:

 "CREATE_CLASS"

 |

 "CREATE_FUNCTION"

 |

 "ADD_EXPORT";



 name:string;



 payload?:string;


}