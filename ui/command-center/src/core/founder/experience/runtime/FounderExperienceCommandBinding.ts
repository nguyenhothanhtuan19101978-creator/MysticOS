import { FounderRuntimeCommandIntegration } from "../../integration/FounderRuntimeCommandIntegration";

export class FounderExperienceCommandBinding {

    private readonly integration =
        new FounderRuntimeCommandIntegration();

    bind(decision: unknown) {
        return this.integration.process(
            decision as never
        );
    }
}
