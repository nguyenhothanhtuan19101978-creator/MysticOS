import fs from "fs";


const file="package.json";


const pkg =
JSON.parse(
 fs.readFileSync(
  file,
  "utf8"
 )
);


pkg.scripts["council:constitution-approval"] =
"tsx tools/council/constitution-approval.ts";


fs.writeFileSync(
 file,
 JSON.stringify(
  pkg,
  null,
  2
 ),
 "utf8"
);


console.log(
"✅ council:constitution-approval added"
);
