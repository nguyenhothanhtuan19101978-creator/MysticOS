/**
 * MysticOS Runtime Healing Constitution Command Center Provider v1.0
 *
 * Role:
 * - Provide constitution intelligence state to UI
 * - Read-only command center boundary
 */



import type {

    ConstitutionIntelligenceSurfaceState

}
from "./RuntimeHealingConstitutionIntelligenceSurfaceAdapter";







export interface ConstitutionCommandCenterState {


    available:boolean;


    surface:

        ConstitutionIntelligenceSurfaceState | null;


    updatedAt:number;


}







export class RuntimeHealingConstitutionCommandCenterProvider {





    private current:

        ConstitutionIntelligenceSurfaceState | null = null;







    update(

        surface:

            ConstitutionIntelligenceSurfaceState

    ){

        this.current = surface;

    }







    getState():

        ConstitutionCommandCenterState {



        return {


            available:

                this.current !== null,



            surface:

                this.current,



            updatedAt:

                Date.now()


        };

    }





}







export const runtimeHealingConstitutionCommandCenterProvider =

    new RuntimeHealingConstitutionCommandCenterProvider();