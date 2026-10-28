import { GovernanceEngine } from "./GovernanceEngine";
import { GovernanceRuntime } from "./GovernanceRuntime";
import { PolicyRegistry } from "./PolicyRegistry";

export const policyRegistry = new PolicyRegistry();

policyRegistry.register({

    id: "policy-001",

    name: "Continuous Evolution",

    enabled: true

});

policyRegistry.register({

    id: "policy-002",

    name: "Collective Decision",

    enabled: true

});

export const governanceEngine = new GovernanceEngine();

export const governance = governanceEngine.create(

    policyRegistry.list().length

);

export const governanceRuntime = new GovernanceRuntime();