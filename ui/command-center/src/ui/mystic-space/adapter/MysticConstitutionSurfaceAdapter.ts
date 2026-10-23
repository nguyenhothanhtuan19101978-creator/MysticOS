export interface MysticConstitutionSurfaceInput {
    state?: string;
    evidence?: string | number;
    approved?: boolean;
}
export interface MysticConstitutionSurface {

    state:
        string;


    evidence:
        string;


    approved:
        boolean;

}



export function adaptConstitutionSurface(

    constitution: MysticConstitutionSurfaceInput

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