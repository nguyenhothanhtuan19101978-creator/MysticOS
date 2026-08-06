import type { AgentDomainLifecycleSnapshot }
    from "./AgentDomainLifecycleSnapshot";

export class AgentDomainLifecycleRegistry {

    private readonly snapshots =
        new Map<
            string,
            AgentDomainLifecycleSnapshot
        >();

    register(
        snapshot:
            AgentDomainLifecycleSnapshot,
    ): void {

        this.snapshots.set(
            snapshot.domainId,
            snapshot,
        );

    }

    get(
        domainId: string,
    ):
        | AgentDomainLifecycleSnapshot
        | undefined {

        return this.snapshots.get(
            domainId,
        );

    }

    list():
        readonly AgentDomainLifecycleSnapshot[] {

        return Array.from(
            this.snapshots.values(),
        );

    }

}