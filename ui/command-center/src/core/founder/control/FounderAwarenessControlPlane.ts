import type { FounderKnowledgeView }
from "../knowledge/FounderAwarenessKnowledgeProjection";


export interface AwarenessControlState {

    active: boolean;

    knowledgeCount: number;

    lastUpdate: number;
}



export class FounderAwarenessControlPlane {


    private knowledge:
        FounderKnowledgeView[] = [];



    update(
        view: FounderKnowledgeView
    ): void {

        this.knowledge.push(
            view
        );
    }



    getState():
        AwarenessControlState {


        return {

            active:
                true,

            knowledgeCount:
                this.knowledge.length,

            lastUpdate:
                Date.now()
        };
    }
}
