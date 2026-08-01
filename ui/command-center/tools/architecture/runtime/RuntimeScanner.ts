import fs from "fs";
import path from "path";


export interface RuntimeFileNode {

    fileName:string;

    fullPath:string;

    relativePath:string;

    extension:string;

    size:number;

}



export interface RuntimeScanResult {

    root:string;

    files:RuntimeFileNode[];

    totalFiles:number;

}



export interface RuntimeScannerOptions {

    root:string;

}



export class RuntimeScanner {



    scan(
        options:RuntimeScannerOptions
    ):RuntimeScanResult {


        const files =
            this.walk(
                options.root
            );



        return {

            root:
                options.root,


            files,


            totalFiles:
                files.length

        };

    }





    private walk(
        directory:string
    ):RuntimeFileNode[] {


        const result:RuntimeFileNode[] = [];



        if(
            !fs.existsSync(directory)
        ){

            return result;

        }





        const entries =
            fs.readdirSync(
                directory,
                {
                    withFileTypes:true
                }
            );




        for(
            const entry of entries
        ){


            const fullPath =
                path.join(
                    directory,
                    entry.name
                );



            if(
                entry.isDirectory()
            ){

                result.push(
                    ...this.walk(
                        fullPath
                    )
                );

            }
            else
            {

                if(
                    entry.name.endsWith(".ts")
                ){

                    const stat =
                        fs.statSync(
                            fullPath
                        );


                    result.push({

                        fileName:
                            entry.name,


                        fullPath,


                        relativePath:
                            path.relative(
                                process.cwd(),
                                fullPath
                            ),


                        extension:
                            path.extname(
                                entry.name
                            ),


                        size:
                            stat.size

                    });

                }

            }

        }



        return result;

    }


}
