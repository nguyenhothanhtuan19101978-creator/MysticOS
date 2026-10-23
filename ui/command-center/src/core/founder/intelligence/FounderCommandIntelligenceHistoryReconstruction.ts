export interface FounderCommandHistoryEntry {

    commandId: string;

    stage: string;

    detail: string;

    timestamp: number;

}



export class FounderCommandIntelligenceHistoryReconstruction {


    static reconstruct(
        entries: FounderCommandHistoryEntry[]
    ): FounderCommandHistoryEntry[] {


        return entries
            .sort(
                (a,b) =>
                    a.timestamp - b.timestamp
            );

    }


}
