export interface MysticIntelligenceSurfaceInput {
    state?: string;
    confidence?: number;
    observations?: number;
}
export interface MysticIntelligenceSurface {

    state:
        string;


    confidence:
        number;


    observations:
        number;

}



export function adaptIntelligenceSurface(

    intelligence: MysticIntelligenceSurfaceInput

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