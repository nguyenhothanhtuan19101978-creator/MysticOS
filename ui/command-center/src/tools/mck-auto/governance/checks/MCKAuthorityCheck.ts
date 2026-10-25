export interface AuthorityCheckResult {


    valid:
        boolean;


    authority:
        string;


}


export class MCKAuthorityCheck {


    verify(
        authority: string
    ):
        AuthorityCheckResult {


        return {


            valid:
                authority === "FOUNDER",


            authority

        };


    }

}