export class LocalMemoryRepository {


    private storage = "";


    save(
        snapshot: unknown
    ) {

        this.storage =
            JSON.stringify(snapshot);

    }



    load(): unknown {

        if(!this.storage){

            return null;

        }


        return JSON.parse(
            this.storage
        );

    }

}
