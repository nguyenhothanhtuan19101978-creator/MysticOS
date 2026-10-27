/**
 * MysticOS Constitution Version Manager
 *
 * MXA-AUTO-002.B.10
 */


export class ConstitutionVersionManager {



    createNextVersion(
        current:string,
        changeId:string
    ){


        const parts =
            current
            .replace("v","")
            .split(".");


        const major =
            Number(parts[0]);


        const minor =
            Number(parts[1])
            +
            1;



        return {


            version:
                `v${major}.${minor}`,


            previousVersion:
                current,


            changeId,


            approvedBy:
                "FOUNDER",


            status:
                "ACTIVE",


            createdAt:
                new Date()
                .toISOString()


        };


    }


}
