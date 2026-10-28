export interface IntelligenceSource {

    source: string;

    data: unknown;

}


export class IntelligenceSourceManager {


    collect(
        sources: unknown[]
    ): IntelligenceSource[] {


        return sources.map(source => ({

            source:
                "intelligence-source",

            data:
                source

        }));

    }


}
