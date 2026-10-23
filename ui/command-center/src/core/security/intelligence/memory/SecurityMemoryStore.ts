// src/core/security/intelligence/memory/SecurityMemoryStore.ts

import type {

    SecurityMemoryRecord

}
from "./SecurityMemoryRecord";




export class SecurityMemoryStore {


    private records:
        SecurityMemoryRecord[] = [];



    save(
        record:SecurityMemoryRecord
    ):void {


        this.records.push(
            record
        );


    }



    getAll():

        SecurityMemoryRecord[] {


        return [

            ...this.records

        ];


    }



    findByThreatLevel(
        level:SecurityMemoryRecord["threatLevel"]
    ) {


        return this.records.filter(

            record =>

                record.threatLevel === level

        );


    }


}




export const securityMemoryStore =

    new SecurityMemoryStore();
