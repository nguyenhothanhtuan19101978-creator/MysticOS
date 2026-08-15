import type {
    MysticOSCollectiveLesson
} from "./MysticOSCollectiveLesson";

import type {
    MysticOSCollectiveMemory
} from "./MysticOSCollectiveMemory";

export class MysticOSCollectiveMemoryRegistry {

    private readonly lessons =
        new Map<
            string,
            MysticOSCollectiveLesson
        >();

    private readonly memories =
        new Map<
            string,
            MysticOSCollectiveMemory
        >();

    registerLesson(
        lesson:MysticOSCollectiveLesson
    ){

        if (
            !lesson.sealed
        ){

            throw new Error(
                "Only sealed collective lessons may be registered."
            );

        }

        this.lessons.set(
            lesson.collectiveLessonId,
            lesson
        );

        return lesson;

    }

    registerMemory(
        memory:MysticOSCollectiveMemory
    ){

        if (
            !memory.sealed
        ){

            throw new Error(
                "Only sealed collective memories may be registered."
            );

        }

        this.memories.set(
            memory.collectiveMemoryId,
            memory
        );

        return memory;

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

    getLessons(
        pairId:string
    ){

        return [
            ...this.lessons.values()
        ].filter(
            lesson =>
                lesson.pairId ===
                pairId
        );

    }

}
