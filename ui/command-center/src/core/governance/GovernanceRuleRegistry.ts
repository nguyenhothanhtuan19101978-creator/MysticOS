/**
 * MysticOS Governance Rule Registry v1.0
 *
 * Role:
 * - Store governance rules
 * - Maintain rule ordering
 * - Provide rules for Governance Engine
 *
 * Principle:
 * - Runtime may consume rules
 * - Runtime may not mutate governance law
 */





import type {
    GovernanceRule
} from "./GovernanceRule";







export class GovernanceRuleRegistry {





    private readonly rules:

        GovernanceRule[] = [];









    /**
     * Register governance rule
     */
    register(

        rule:
            GovernanceRule

    ):void {


        const exists =

            this.rules.some(

                item =>
                    item.id === rule.id

            );



        if(exists){

            return;

        }



        this.rules.push(

            rule

        );



        this.rules.sort(

            (
                a,
                b
            ) =>

                b.priority -
                a.priority

        );

    }









    /**
     * Return all rules
     */
    list():

        GovernanceRule[] {


        return [

            ...this.rules

        ];

    }









    /**
     * Find rule by identity
     */
    get(

        id:string

    ):

        GovernanceRule |
        undefined {


        return this.rules.find(

            rule =>

                rule.id === id

        );

    }









    /**
     * Remove rule
     *
     * Intended for controlled governance migration only
     */
    remove(

        id:string

    ):boolean {


        const index =

            this.rules.findIndex(

                rule =>

                    rule.id === id

            );



        if(index < 0){

            return false;

        }



        this.rules.splice(

            index,

            1

        );



        return true;

    }






    /**
     * Count rules
     */
    count():

        number {


        return this.rules.length;

    }



}