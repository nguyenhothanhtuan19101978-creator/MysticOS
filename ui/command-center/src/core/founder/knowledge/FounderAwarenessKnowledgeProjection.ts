import type { AwarenessMemoryRecord }
from "../memory/FounderAwarenessMemoryBridge";


export interface FounderKnowledgeView {

    id: string;

    content: string;

    source: string;

    timestamp: number;
}



export class FounderAwarenessKnowledgeProjection {


    project(
        record: AwarenessMemoryRecord
    ): FounderKnowledgeView {


        return {

            id:
                record.id,

            content:
                record.insight,

            source:
                record.source,

            timestamp:
                record.timestamp
        };
    }
}
