export interface MysticConstitutionSurface {

    state:
        string;


    evidence:
        string;


    approved:
        boolean;

}



export function adaptConstitutionSurface(

    constitution: { state?: string | null; evidence?: string | number | null; approved?: boolean | null }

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