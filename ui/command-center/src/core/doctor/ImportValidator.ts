import { BuildReport } from "./BuildReport";
import { ImportScanner } from "./ImportScanner";
import { ImportResolver } from "./ImportResolver";

export class ImportValidator {

    async validate(report: BuildReport) {

        const scanner = new ImportScanner();

        const resolver = new ImportResolver();

        const imports = await scanner.scan();

        for (const file of imports) {

            if (!resolver.exists(file)) {

                report.add({

                    id: "missing-import",

                    level: "error",

                    module: file,

                    message: "Import not found",

                });

            }

        }

    }

}