export type FounderRole =
    | "FOUNDER";


export interface FounderIdentity {

    id: string;

    name: string;

    role: FounderRole;

    createdAt: number;

}


export interface EmergencyAuthToken {

    founderId: string;

    issuedAt: number;

    expiresAt: number;

    signature: string;

}



export class FounderEmergencyAuth {


    private founder: FounderIdentity;


    constructor(founder: FounderIdentity){

        this.founder = founder;

    }



    /**
     * Xác thực Founder
     */
    authenticate(
        founderId:string,
        signature:string
    ): EmergencyAuthToken | null {


        if(founderId !== this.founder.id){

            return null;

        }


        if(signature.length < 10){

            return null;

        }



        return {

            founderId:this.founder.id,

            issuedAt:Date.now(),

            expiresAt:
                Date.now()
                +
                1000 * 60 * 30,

            signature

        };

    }




    /**
     * Kiểm tra token
     */
    verify(
        token:EmergencyAuthToken
    ):boolean{


        if(
            token.founderId
            !==
            this.founder.id
        ){

            return false;

        }


        if(
            Date.now()
            >
            token.expiresAt
        ){

            return false;

        }


        return true;

    }



    getFounder(){

        return this.founder;

    }

}