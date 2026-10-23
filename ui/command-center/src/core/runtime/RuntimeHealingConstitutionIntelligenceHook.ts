/**
 * MysticOS Runtime Healing Constitution Intelligence Hook v1.0
 *
 * Role:
 * - Bridge command center provider into UI consumption
 * - Read-only intelligence access
 */



import {

    runtimeHealingConstitutionCommandCenterProvider

}
from "./RuntimeHealingConstitutionCommandCenterProvider";





export class RuntimeHealingConstitutionIntelligenceHook {





    read(){

        return (

            runtimeHealingConstitutionCommandCenterProvider

                .getState()

        );

    }



}







export const runtimeHealingConstitutionIntelligenceHook =

    new RuntimeHealingConstitutionIntelligenceHook();