import type {
    ASTRealityTree
}
from "./ASTRealityTree";


export class ASTSemanticInterpreter {



analyze(
    tree:ASTRealityTree
){


    const hasCanvas =
        JSON.stringify(tree)
        .includes(
            "Canvas"
        );



    return {


        runtimeRisk:
            hasCanvas
            ?
            "3D_RUNTIME_DETECTED"
            :
            "NONE",


        confidence:
            90


    };


}


}