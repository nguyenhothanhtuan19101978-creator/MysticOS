import { BuildReport } from "./BuildReport";

export class ArchitectureDoctor {

    async scan() {

        const report = new BuildReport();

        console.log("Architecture Scan...");

        return report;

    }

}