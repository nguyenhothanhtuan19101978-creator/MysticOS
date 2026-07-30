/**
 * Mystic Eye Cross Domain Mapper
 *
 * MXA-EYE-012.A.2
 */


import {
 CrossDomainAwarenessMap
}
from "./CrossDomainAwarenessMap";



export class CrossDomainMapper {



    map(
        domains:string[]
    ){



        const awarenessMap:any =
        {};



        domains.forEach(
            domain =>
            {

                awarenessMap[domain] =
                [];

            }

        );



        if(
            domains.includes(
                "SYSTEM_HEALTH"
            )
            &&
            domains.includes(
                "RISK"
            )
        ){

            awarenessMap[
                "SYSTEM_HEALTH"
            ].push(
                "RISK"
            );

        }



        if(
            domains.includes(
                "MEMORY"
            )
            &&
            domains.includes(
                "SYSTEM_HEALTH"
            )
        ){

            awarenessMap[
                "MEMORY"
            ].push(
                "SYSTEM_HEALTH"
            );

        }



        const result:
        CrossDomainAwarenessMap = {


            source:
                "MYSTIC_EYE",


            type:
                "CROSS_DOMAIN_AWARENESS_MAP",



            map:
                awarenessMap,



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
