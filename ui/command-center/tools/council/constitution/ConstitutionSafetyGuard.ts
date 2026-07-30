/**
 * MysticOS Constitution Safety Guard
 *
 * MXA-AUTO-002.B.11
 */


export class ConstitutionSafetyGuard {



    validate(
        rollback:any
    ){


        return {


            safe:
                rollback.authority
                ===
                "FOUNDER_APPROVAL_REQUIRED",


            decision:
                "FOUNDER_REQUIRED"


        };


    }


}
