import {
    FounderRuntimeCommandIntegration,
} from "../../integration/FounderRuntimeCommandIntegration";

import type {
    FounderCommandDecision,
} from "../../kernel/FounderSovereigntyCommandKernel";

export class FounderExperienceCommandBinding {

    private readonly integration =
        new FounderRuntimeCommandIntegration();

    bind(
        decision:
            FounderCommandDecision
    ) {
        return this.integration.process(
            decision
        );
    }
}
