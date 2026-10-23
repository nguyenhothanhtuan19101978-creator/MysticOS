import {

    governanceAuthorityManager

}
from "../../../governance/guardian/GovernanceAuthorityManager";



export class MemoryAuthorityBridge {



    canAccess(

        actor:string

    ):boolean {



        const state =

            governanceAuthorityManager.get(

                actor

            );



        return (

            state.level !== "READ_ONLY"

        );


    }


}



export const memoryAuthorityBridge =

    new MemoryAuthorityBridge();
