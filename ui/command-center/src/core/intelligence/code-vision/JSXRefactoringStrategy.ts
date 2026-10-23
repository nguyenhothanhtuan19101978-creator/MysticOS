import type { JSXRefactorProposal } from "./JSXRefactorProposal";



export function
isSafeRefactoring(
    proposal:JSXRefactorProposal
)
{

    return (
        proposal.safe === true
        &&
        proposal.confidence !== "LOW"
    );

}