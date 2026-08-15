import type {
    MysticOSArchitectExperience
} from "./MysticOSArchitectExperience";

import type {
    MysticOSArchitectLesson
} from "./MysticOSArchitectLesson";

import type {
    MysticOSArchitectMemory
} from "./MysticOSArchitectMemory";

export class MysticOSArchitectMemoryRegistry {

    private readonly experiences =
        new Map<
            string,
            MysticOSArchitectExperience
        >();

    private readonly lessons =
        new Map<
            string,
            MysticOSArchitectLesson
        >();

    private readonly memories =
        new Map<
            string,
            MysticOSArchitectMemory
        >();

    registerExperience(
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

    registerLesson(
        lesson:MysticOSArchitectLesson
    ){

        if (
            !lesson.sealed
        ){

            throw new Error(
                "Only sealed lessons may be registered."
            );

        }

        this.lessons.set(
            lesson.lessonId,
            lesson
        );

        return lesson;

    }

    registerMemory(
        memory:MysticOSArchitectMemory
    ){

        if (
            !memory.sealed
        ){

            throw new Error(
                "Only sealed memory may be registered."
            );

        }

        this.memories.set(
            memory.memoryId,
            memory
        );

        return memory;

    }

    getArchitectMemory(
        architectId:string
    ){

        return [
            ...this.memories.values()
        ].filter(
            memory =>
                memory.architectId ===
                architectId
        );

    }

    getPairMemory(
        pairId:string
    ){

        return [
            ...this.memories.values()
        ].filter(
            memory =>
                memory.pairId ===
                pairId
        );

    }

}
