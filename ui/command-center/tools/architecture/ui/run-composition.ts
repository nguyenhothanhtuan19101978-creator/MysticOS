import fs from "node:fs";

import {
 buildSpatialComposition
} from "./UiSpatialCompositionBuilder";

import {
 writeSpatialCompositionReport
} from "./UiSpatialCompositionReport";


const inventory =
 JSON.parse(
  fs.readFileSync(
   "reports/ui-surface-inventory.json",
   "utf8"
  )
 );


const composition =
 buildSpatialComposition(
   inventory.artifacts
 );


const report =
 writeSpatialCompositionReport(
   composition
 );


console.log(
 JSON.stringify(
  report,
  null,
  2
 )
);