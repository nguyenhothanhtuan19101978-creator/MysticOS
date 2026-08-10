import fs from "fs";


export class UiSurfaceInventoryWriter {


    write(
        artifacts:any[]
    ){


        const report = {

            generatedAt:
                new Date()
                .toISOString(),


            totalArtifacts:
                artifacts.length,


            artifacts

        };


        fs.mkdirSync(
            "reports",
            {
                recursive:true
            }
        );


        fs.writeFileSync(

            "reports/ui-surface-inventory.json",

            JSON.stringify(
                report,
                null,
                2
            )

        );


        return report;
    }
}
