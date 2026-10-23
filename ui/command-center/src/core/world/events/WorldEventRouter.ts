import type {
    WorldEventContract,
    WorldIdentifier
} from "./WorldEventContract";


export interface WorldEventRouteResult {

    eventId: string;

    sourceWorld: WorldIdentifier;

    targetWorlds: WorldIdentifier[];

    routed: boolean;

}



export class WorldEventRouter {


    route(
        event: WorldEventContract
    ): WorldEventRouteResult {


        const targets =
            this.resolveTargets(event);


        return {

            eventId:
                event.eventId,


            sourceWorld:
                event.sourceWorld,


            targetWorlds:
                targets,


            routed:
                targets.length > 0
        };

    }



    private resolveTargets(
        event: WorldEventContract
    ): WorldIdentifier[] {


        if (
            event.targetWorld === "ALL_WORLDS"
        ) {

            return [

                "LIVING_WORLD",

                "CONSTITUTION_WORLD",

                "MACHINE_WORLD"

            ];

        }


        return [

            event.targetWorld

        ];

    }

}