export interface MysticIntelligenceSurface {

    state:
        string;


    confidence:
        number;


    observations:
        number;

}



export function adaptIntelligenceSurface(

    intelligence: { state?: string | null; confidence?: number | null; observations?: number | null }

):
    MysticIntelligenceSurface {


    return {


        state:

            intelligence.state
            ??
            "DORMANT",



        confidence:

            intelligence.confidence
            ??
            0,



        observations:

            intelligence.observations
            ??
            0,


    };

}