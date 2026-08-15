import {
    MysticOSNPCArchitect
} from "../MysticOSNPCArchitect";

export function MysticOSNPCArchitectRuntimeTest(){

    const architect =
        new MysticOSNPCArchitect();

    const identity =
        architect.getIdentity();

    if (
        identity.agentId !==
        "MYSTICOS-NPC-ARCHITECT-001"
    ){

        throw new Error(
            "Architect identity is invalid"
        );

    }

    if (
        identity.role !==
        "ARCHITECT"
    ){

        throw new Error(
            "Architect role is invalid"
        );

    }

    const capabilities =
        architect.getCapabilities();

    if (
        capabilities.length !== 8
    ){

        throw new Error(
            "Architect capability registry is incomplete"
        );

    }

    const context =
        architect.createContext();

    if (
        context.agentId !==
        identity.agentId
    ){

        throw new Error(
            "Architect context identity mismatch"
        );

    }

    const observation =
        architect.observe(
            "Operational reality observation"
        );

    if (
        observation.action !==
        "OBSERVE"
    ){

        throw new Error(
            "Observation action failed"
        );

    }

    const recommendation =
        architect.recommend(
            "Capability improvement opportunity"
        );

    if (
        recommendation.action !==
        "RECOMMEND"
    ){

        throw new Error(
            "Recommendation action failed"
        );

    }

    const unauthorizedExecution =
        architect.execute(
            false,
            "Unauthorized execution attempt"
        );

    if (
        unauthorizedExecution.authorized !==
        false
    ){

        throw new Error(
            "Unauthorized execution boundary failed"
        );

    }

    const authorizedExecution =
        architect.execute(
            true,
            "Governance-approved execution"
        );

    if (
        authorizedExecution.authorized !==
        true
    ){

        throw new Error(
            "Authorized execution failed"
        );

    }

    const verification =
        architect.verify(
            "Verify operational reality after upgrade"
        );

    if (
        verification.action !==
        "VERIFY"
    ){

        throw new Error(
            "Verification action failed"
        );

    }

    const learning =
        architect.learn(
            "Store verified reality feedback"
        );

    if (
        learning.action !==
        "LEARN"
    ){

        throw new Error(
            "Learning action failed"
        );

    }

    return
        "MysticOS NPC Architect Runtime PASS";

}
