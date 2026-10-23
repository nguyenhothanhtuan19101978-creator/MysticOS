export interface MysticCommandSpaceContext {


    runtime:

        unknown;



    intelligence:

        unknown;



    constitution:

        unknown;



    founder:

        unknown;

}



export function createMysticCommandSpaceContext(

    source: Record<string, unknown>

):MysticCommandSpaceContext {


    return {


        runtime:

            source.runtime ?? {},



        intelligence:

            source.intelligence ?? {},



        constitution:

            source.constitution ?? {},



        founder:

            source.founder ?? {}

    };

}