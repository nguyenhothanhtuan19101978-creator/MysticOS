import type { ExcelExporter  } from "../ExcelExporter";

import type {
  MysticOSSnapshot
} from "./MysticOSSnapshot";


export class SnapshotExporter {

  private readonly exporter: ExcelExporter;


  constructor(
    exporter: ExcelExporter
  ) {

    this.exporter = exporter;

  }


  export(
    snapshot: MysticOSSnapshot
  ) {

    return this.exporter.export({
      source: "MysticOSSnapshot",
      data: [snapshot]
    });

  }

}
