/**
 * Runtime Healing Governance Memory v1.0
 *
 * Stores governance decisions
 * for constitutional audit.
 */


export interface RuntimeHealingGovernanceRecord {


    id:string;


    timestamp:number;


    decision:string;


    allowed:boolean;


    reason:string;


    pattern:string;


    authority:string;


}





export class RuntimeHealingGovernanceMemory {



    private records:
        RuntimeHealingGovernanceRecord[] = [];





    add(
        record:
        RuntimeHealingGovernanceRecord
    ):void {


        this.records.push(

            record

        );



        if(
            this.records.length > 200
        ){

            this.records.shift();

        }


    }







    list():

    RuntimeHealingGovernanceRecord[]{


        return [

            ...this.records

        ];


    }







    latest(
        count:number = 20
    ):


    RuntimeHealingGovernanceRecord[]{


        return this.records.slice(

            -count

        );


    }







    count():

    number {


        return this.records.length;


    }



}