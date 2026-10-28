export interface KnowledgePacket {

    source: string;

    knowledge: unknown;

    timestamp: number;

}


export class KnowledgeExchangeProtocol {


    exchange(
        source: string,
        knowledge: unknown
    ): KnowledgePacket {

        return {

            source,

            knowledge,

            timestamp: Date.now()

        };

    }


}
