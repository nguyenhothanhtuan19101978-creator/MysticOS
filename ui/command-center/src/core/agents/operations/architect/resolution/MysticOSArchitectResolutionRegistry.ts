import type {
    MysticOSArchitectDissentResolution
} from "./MysticOSArchitectDissentResolution";

export class MysticOSArchitectResolutionRegistry {

    private readonly resolutions =
        new Map<
            string,
            MysticOSArchitectDissentResolution
        >();

    register(
        resolution:MysticOSArchitectDissentResolution
    ){

        if (
            !resolution.sealed
        ){

            throw new Error(
                "Only sealed resolutions may be registered."
            );

        }

        this.resolutions.set(
            resolution.resolutionId,
            resolution
        );

        return resolution;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.resolutions.values()
        ].filter(
            resolution =>
                resolution.pairId ===
                pairId
        );

    }

    getArbitrationRequired(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            resolution =>
                resolution.arbitrationRequired
        );

    }

}
