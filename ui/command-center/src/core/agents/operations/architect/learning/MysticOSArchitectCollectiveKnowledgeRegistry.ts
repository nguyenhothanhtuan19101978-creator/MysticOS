import type {
    MysticOSArchitectCollectiveKnowledge
} from "./MysticOSArchitectCollectiveKnowledge";

export class MysticOSArchitectCollectiveKnowledgeRegistry {

    private readonly knowledge =
        new Map<
            string,
            MysticOSArchitectCollectiveKnowledge
        >();

    register(
        entry:MysticOSArchitectCollectiveKnowledge
    ){

        if (
            !entry.sealed
        ){

            throw new Error(
                "Only sealed collective knowledge may be registered."
            );

        }

        this.knowledge.set(
            entry.knowledgeId,
            entry
        );

        return entry;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.knowledge.values()
        ].filter(
            entry =>
                entry.pairId === pairId
        );

    }

    getForCapability(
        pairId:string,
        capabilityId:string
    ){

        return [
            ...this.knowledge.values()
        ].filter(
            entry =>
                entry.pairId === pairId &&
                entry.capabilityId === capabilityId
        );

    }

}
