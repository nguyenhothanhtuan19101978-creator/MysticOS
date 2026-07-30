/**
 * MysticOS Governance Verification
 *
 * MXA-AUTO-002.A.4
 */


import {
    GovernanceStatusReader
}
from "./GovernanceStatusReader";


export class GovernanceVerification {


    verify(){


        const status =
            new GovernanceStatusReader()
                .read();



        return {


            status:
                status.founderBoundary === "PROTECTED"
                ?
                "PASS"
                :
                "BLOCK",


            details:
                status


        };


    }


}
