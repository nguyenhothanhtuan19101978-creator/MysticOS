import type {
    MysticOSArchitectCapabilityVersion
} from "./MysticOSArchitectCapabilityVersion";

export interface MysticOSArchitectCapabilityBoundary {

    architectId:string;

    capabilityId:string;

    activeVersionId:string | null;

    canaryVersionId:string | null;

    history:string[];

}

export class MysticOSArchitectCapabilityBoundaryBuilder {

    build(
        architectId:string,
        capabilityId:string,
        versions:MysticOSArchitectCapabilityVersion[]
    ):MysticOSArchitectCapabilityBoundary {

        const owned =
            versions
                .filter(
                    version =>
                        version.architectId ===
                        architectId &&
                        version.capabilityId ===
                        capabilityId
                )
                .sort(
                    (
                        a,
                        b
                    ) =>
                        b.version -
                        a.version
                );

        const active =
            owned.find(
                version =>
                    version.status ===
                    "ACTIVE"
            );

        const canary =
            owned.find(
                version =>
                    version.status ===
                    "CANARY"
            );

        return {

            architectId,

            capabilityId,

            activeVersionId:
                active
                    ? active.versionId
                    : null,

            canaryVersionId:
                canary
                    ? canary.versionId
                    : null,

            history:
                owned.map(
                    version =>
                        version.versionId
                )

        };

    }

}
