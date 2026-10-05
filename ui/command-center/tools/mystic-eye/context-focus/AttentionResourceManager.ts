export interface AttentionAllocation {

    resource: string;

    priority: number;

}


export class AttentionResourceManager {


    allocate(
        state: unknown
    ): AttentionAllocation {

        void state;

        return {

            resource:
                "reasoning-resource",

            priority:
                0.5

        };

    }


}