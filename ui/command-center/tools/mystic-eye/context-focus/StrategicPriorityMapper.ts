export interface PriorityMapping {

    level: string;

    score: number;

}


export class StrategicPriorityMapper {


    map(
        insight: unknown
    ): PriorityMapping {

        return {

            level:
                "medium",

            score:
                0.5

        };

    }


}
