import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

export class MysticOSArchitectExperienceRegistry {

    private readonly experiences =
        new Map<
            string,
            MysticOSArchitectExperience
        >();

    register(
        experience:MysticOSArchitectExperience
    ){

        if (
            !experience.sealed
        ){

            throw new Error(
                "Only sealed experiences may be registered."
            );

        }

        this.experiences.set(
            experience.experienceId,
            experience
        );

        return experience;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.experiences.values()
        ].filter(
            experience =>
                experience.pairId ===
                pairId
        );

    }

    getSuccessful(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            experience =>
                experience.outcome ===
                "SUCCESS"
        );

    }

    getFailed(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            experience =>
                experience.outcome ===
                "FAILED"
        );

    }

    getEscalated(
        pairId:string
    ){

        return this.getForPair(
            pairId
        ).filter(
            experience =>
                experience.outcome ===
                "ESCALATED"
        );

    }

}
