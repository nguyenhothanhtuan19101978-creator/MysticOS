export class MemorySerializer {


    serialize(
        data: unknown
    ): string {

        return JSON.stringify(
            data,
            null,
            2
        );

    }



    deserialize(
        raw: string
    ): unknown {

        return JSON.parse(raw);

    }

}
