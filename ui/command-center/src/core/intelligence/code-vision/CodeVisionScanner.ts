import {
  CodeFileRegistry,
} from "./CodeFileRegistry";
import type { CodeFileRecord } from "./CodeFileRegistry";



export class CodeVisionScanner {



    private registry =
        new CodeFileRegistry();



    scan(
        files:string[]
    ){

        files.forEach(
            file=>{

                const record =
                    this.createRecord(file);


                this.registry.register(record);

            }
        );


        return this.registry;

    }




    private createRecord(
        file:string
    ):CodeFileRecord {


        const name =
            file.split(/[\\/]/).pop()
            ?? "unknown";


        return {

            path:file,

            name,

            type:
                this.detectType(name),

            layer:
                this.detectLayer(file),

            size:0

        };

    }





    private detectType(
        name:string
    ){

        if(
            name.includes("Provider")
        )
            return "PROVIDER";


        if(
            name.includes("Runtime")
        )
            return "RUNTIME";


        if(
            name.endsWith(".tsx")
        )
            return "COMPONENT";


        return "UNKNOWN";

    }





    private detectLayer(
        path:string
    ){

        if(
            path.includes("temple")
        )
            return "TEMPLE";


        if(
            path.includes("mystic-space")
        )
            return "SPATIAL";


        if(
            path.includes("core")
        )
            return "CORE";


        return "UNKNOWN";

    }


}