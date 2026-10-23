export class AgentDomainEvidenceRegistry<
    TKey,
    TEvidence,
> {

    private readonly records =
        new Map<TKey, TEvidence>();

    register(
        key: TKey,
        evidence: TEvidence,
    ): void {

        this.records.set(
            key,
            evidence,
        );

    }

    get(
        key: TKey,
    ): TEvidence | undefined {

        return this.records.get(
            key,
        );

    }

    list():
        readonly TEvidence[] {

        return Array.from(
            this.records.values(),
        );

    }

}