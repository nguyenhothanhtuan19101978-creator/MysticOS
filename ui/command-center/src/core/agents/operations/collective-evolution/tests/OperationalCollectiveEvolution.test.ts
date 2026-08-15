import {
    OperationalCollectiveEvolutionEngine
} from "../OperationalCollectiveEvolutionEngine";

export function OperationalCollectiveEvolutionTest(){

    const engine =
        new OperationalCollectiveEvolutionEngine();

    const result =
        engine.synchronize(3);

    if(
        result.value <= 0
    ){

        throw new Error(
            "Collective evolution value invalid"
        );

    }

    if(
        result.knowledgeId.length === 0
    ){

        throw new Error(
            "Collective evolution knowledge ID missing"
        );

    }

    if(
        result.sourceAgent !==
        "MYSTICOS-AGENT-OPERATION-001"
    ){

        throw new Error(
            "Collective evolution source agent invalid"
        );

    }

    if(
        result.pattern.length === 0
    ){

        throw new Error(
            "Collective evolution pattern missing"
        );

    }

    return
        "Operational Collective Evolution Network PASS";

}
