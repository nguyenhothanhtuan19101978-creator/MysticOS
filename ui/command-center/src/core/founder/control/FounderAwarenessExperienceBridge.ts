import type { FounderWorkspaceAwarenessView }
from "./FounderAwarenessWorkspaceAdapter";


export interface FounderExperiencePayload {

    component:
        string;

    data:
        FounderWorkspaceAwarenessView;

    timestamp:
        number;
}



export class FounderAwarenessExperienceBridge {



    static create(
        view: FounderWorkspaceAwarenessView
    ): FounderExperiencePayload {


        return {

            component:
                "FounderAwarenessPanel",

            data:
                view,

            timestamp:
                Date.now()
        };
    }
}
