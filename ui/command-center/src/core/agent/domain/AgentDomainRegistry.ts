import type { AgentDomainMetadata } from "./AgentDomainMetadata";

export class AgentDomainRegistry {

    private readonly domains =
        new Map<string, AgentDomainMetadata>();

    register(
        metadata: AgentDomainMetadata,
    ): void {

        this.domains.set(
            metadata.id,
            metadata,
        );

    }

    get(
        id: string,
    ): AgentDomainMetadata | undefined {

        return this.domains.get(
            id,
        );

    }

    list():
        readonly AgentDomainMetadata[] {

        return Array.from(
            this.domains.values(),
        );

    }

}