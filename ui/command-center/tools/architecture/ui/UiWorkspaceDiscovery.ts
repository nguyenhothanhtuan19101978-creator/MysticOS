import fs from "fs";
import path from "path";


export class UiWorkspaceDiscovery {


    private ignored = [
        "node_modules",
        "dist",
        ".git",
        "coverage"
    ];


    discover(
        root:string
    ):string[] {


        const result:string[] = [];


        const walk = (
            current:string
        )=>{


            const entries =
                fs.readdirSync(
                    current,
                    {
                        withFileTypes:true
                    }
                );


            for(
                const entry of entries
            ){


                if(
                    this.ignored.includes(
                        entry.name
                    )
                ){
                    continue;
                }


                const target =
                    path.join(
                        current,
                        entry.name
                    );


                if(
                    entry.isDirectory()
                ){

                    walk(target);

                }
                else
                {

                    if(
                        target.endsWith(".tsx") ||
                        target.includes("Surface") ||
                        target.includes("Dashboard") ||
                        target.includes("Provider") ||
                        target.includes("Adapter") ||
                        target.includes("Command")
                    )
                    {
                        result.push(target);
                    }
                }
            }
        };


        walk(root);


        return result;
    }
}
