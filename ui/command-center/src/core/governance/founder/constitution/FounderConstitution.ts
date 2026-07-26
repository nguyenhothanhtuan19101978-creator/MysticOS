/**
 * Founder Security Constitution
 *
 * MCK-003.GOV.SEC.5.6
 */


import type {
    GovernanceRule
}
from "./GovernanceRule";







export class FounderConstitution {



    private rules:
        GovernanceRule[] = [];







    constructor(){


        this.initialize();

    }







    private initialize(){



        this.rules = [



            {


                action:
                    "UPDATE_FOUNDER",


                requireMFA:
                    true,


                requireAudit:
                    true,


                requireBackup:
                    true


            },



            {


                action:
                    "CHANGE_PERMISSION",


                requireMFA:
                    true,


                requireAudit:
                    true,


                requireBackup:
                    true


            },



            {


                action:
                    "GENESIS_RESTORE",


                requireMFA:
                    true,


                requireAudit:
                    true,


                requireBackup:
                    true


            },



            {


                action:
                    "EMERGENCY_ACTION",


                requireMFA:
                    true,


                requireAudit:
                    true,


                requireBackup:
                    false


            }



        ];


    }







    getRule(

        action:
        GovernanceRule["action"]

    ){


        return this.rules.find(

            rule =>

            rule.action === action

        );


    }







    getAllRules(){


        return [

            ...this.rules

        ];

    }



}