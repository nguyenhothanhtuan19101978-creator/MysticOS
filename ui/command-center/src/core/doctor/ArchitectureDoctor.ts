import { BuildReport } from "./BuildReport";
import { ImportValidator } from "./ImportValidator";

export class ArchitectureDoctor {

    async scan() {

        const report = new BuildReport();

        console.log("🔍 Architecture Scan...");

        const validator = new ImportValidator();

        await validator.validate(report);

        return report;

    }

}