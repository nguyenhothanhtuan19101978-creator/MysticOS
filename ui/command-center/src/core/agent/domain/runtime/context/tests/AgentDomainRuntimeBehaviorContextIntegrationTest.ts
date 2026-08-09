import {
    AgentDomainRuntimeBehaviorEvidenceFactory
}
from "../../evidence/AgentDomainRuntimeBehaviorEvidenceFactory";


import {
    AgentDomainRuntimeBehaviorInMemoryContextGateway
}
from "../adapters/AgentDomainRuntimeBehaviorInMemoryContextGateway";


import {
    AgentDomainRuntimeBehaviorContextMaterializer
}
from "../materialization/AgentDomainRuntimeBehaviorContextMaterializer";



const evidenceFactory =
    new AgentDomainRuntimeBehaviorEvidenceFactory();



const contextGateway =
    new AgentDomainRuntimeBehaviorInMemoryContextGateway();



const materializer =
    new AgentDomainRuntimeBehaviorContextMaterializer(
        contextGateway,
    );



const runtimeId =
    "runtime-context-test-001";



const behaviorResult = {

    approved:
        true,


    orchestrated:
        true,


    observed:
        true,


    timestamp:
        Date.now(),

};



const evidence =
    evidenceFactory.create(
        runtimeId,
        behaviorResult,
    );



materializer.materialize(
    evidence,
);



const context =
    contextGateway.latest(
        runtimeId,
    );



const evidenceCreated =
    Boolean(
        evidence.evidenceId,
    );



const materialized =
    context !== undefined;



const gatewayResolved =
    context?.runtimeId === runtimeId;



const evidenceLinked =
    context?.evidenceId === evidence.evidenceId;



const contextValid =
    context?.approved === true
    &&
    context?.orchestrated === true
    &&
    context?.observed === true;



console.log(
    "Agent Domain Runtime Behavior Context Integration",
);



console.log(
    "Evidence:",
    evidenceCreated
        ? "PASS"
        : "FAIL",
);



console.log(
    "Materialization:",
    materialized
        ? "PASS"
        : "FAIL",
);



console.log(
    "Gateway:",
    gatewayResolved
        ? "PASS"
        : "FAIL",
);



console.log(
    "Evidence Link:",
    evidenceLinked
        ? "PASS"
        : "FAIL",
);



console.log(
    "Context State:",
    contextValid
        ? "PASS"
        : "FAIL",
);



const success =
    evidenceCreated
    &&
    materialized
    &&
    gatewayResolved
    &&
    evidenceLinked
    &&
    contextValid;



if (!success) {

    throw new Error(
        "Agent Runtime Behavior Context Integration Failed",
    );

}



console.log(
    "SUCCESS",
);