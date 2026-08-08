export interface ConstitutionAlignmentResult {


    aligned:
        boolean;


}



export class MCKConstitutionAlignmentCheck {


    verify(
        constitutionRule:
            boolean

    ):
        ConstitutionAlignmentResult {


        return {


            aligned:
                constitutionRule


        };


    }

}