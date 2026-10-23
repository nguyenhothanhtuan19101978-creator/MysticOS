import type {
    GovernanceReflection
}
from "./GovernanceReflection";




export class ReflectionRegistry {



    private reflections:
        GovernanceReflection[] = [];





    register(
        reflection:GovernanceReflection
    ):void {


        this.reflections.push(
            reflection
        );

    }





    getAll():
        GovernanceReflection[] {


        return [
            ...this.reflections
        ];

    }





    findByDecision(
        decisionId:string
    ) {


        return this.reflections.filter(

            item =>
                item.decisionId === decisionId

        );

    }



}





export const reflectionRegistry =
    new ReflectionRegistry();

