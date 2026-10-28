import { MXAReport } from "../types";

export class MXAReportGenerator {

  generate(
    report: MXAReport
  ): void {

    console.log(`
================================
 MysticOS MXA REPORT
================================

Module:
${report.module}

Generated:
${report.generated}

Validation:
${JSON.stringify(
  report.validations,
  null,
  2
)}

Time:
${report.timestamp}

================================
`);
  }
}
