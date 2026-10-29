export interface MysticConstitutionSurface {

    state:
        string;


    evidence:
        string;


    approved:
        boolean;

}



export function adaptConstitutionSurface(

    constitution:any

):
    MysticConstitutionSurface {


    return {


        state:

            constitution.state
            ??
            "PENDING",



        evidence:

            String(
                constitution.evidence
                ??
                0
            ),



        approved:

            constitution.approved
            ??
            false,


    };

}