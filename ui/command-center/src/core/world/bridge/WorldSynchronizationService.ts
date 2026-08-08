import type {
    ExecutionFeedbackEvent
} from "./ExecutionFeedbackEvent";


export interface WorldSynchronizationResult {

    eventId: string;

    synchronized: boolean;

    updatedWorlds: string[];

    timestamp: number;
}


export class WorldSynchronizationService {


    synchronize(
        event: ExecutionFeedbackEvent
    ): WorldSynchronizationResult {


        const updatedWorlds =
            this.resolveTargetWorlds(event);


        return {

            eventId:
                event.eventId,


            synchronized:
                true,


            updatedWorlds,


            timestamp:
                Date.now()
        };
    }



    private resolveTargetWorlds(
        event: ExecutionFeedbackEvent
    ): string[] {


        const worlds: string[] = [];


        worlds.push(
            event.targetWorld
        );


        if (
            event.eventType ===
            "EXECUTION_COMPLETED"
        ) {

            worlds.push(
                "LIVING_WORLD"
            );

        }


        return worlds;
    }

}