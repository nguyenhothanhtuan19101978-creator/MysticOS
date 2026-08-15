import type {
    MysticOSArchitectCapabilityVersion
} from "./MysticOSArchitectCapabilityVersion";

export class MysticOSArchitectCapabilityRegistry {

    private readonly versions =
        new Map<
            string,
            MysticOSArchitectCapabilityVersion
        >();

    register(
        version:MysticOSArchitectCapabilityVersion
    ){

        if (
            !version.sealed
        ){

            throw new Error(
                "Only sealed capability versions may be registered."
            );

        }

        this.versions.set(
            version.versionId,
            version
        );

        return version;

    }

    get(
        versionId:string
    ){

        return this.versions.get(
            versionId
        );

    }

    getCapabilityHistory(
        architectId:string,
        capabilityId:string
    ){

        return [
            ...this.versions.values()
        ]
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
                a.version -
                b.version
        );

    }

    getActive(
        architectId:string,
        capabilityId:string
    ){

        return [
            ...this.versions.values()
        ]
        .find(
            version =>
                version.architectId ===
                architectId &&
                version.capabilityId ===
                capabilityId &&
                version.status ===
                "ACTIVE"
        );

    }

}
