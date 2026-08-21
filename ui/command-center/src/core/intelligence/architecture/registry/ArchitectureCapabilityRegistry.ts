export interface CapabilityRecord {


    name:string;


    owner:string;


    location:string;


    tags:string[];


}



export class ArchitectureCapabilityRegistry {


    private records:
    CapabilityRecord[] = [];



    register(
        record:CapabilityRecord
    ){

        this.records.push(
            record
        );

    }



    search(
        keyword:string
    ){

        return this.records
        .filter(

            item=>

            item.name
            .toLowerCase()
            .includes(
                keyword.toLowerCase()
            )

            ||

            item.tags.some(

                tag=>

                tag
                .toLowerCase()
                .includes(
                    keyword.toLowerCase()
                )

            )

        );

    }


}