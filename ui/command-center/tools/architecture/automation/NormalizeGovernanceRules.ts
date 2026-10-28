import fs from "fs";

const file =
"tools/architecture/governance/ApprovedViolations.ts";


let content =
fs.readFileSync(
    file,
    "utf8"
);


content =
content.replace(
    /ruleId:\s*"LAYER-RULE"/g,
    'ruleId:\n        "RULE_CORE_TO_INTELLIGENCE"'
);


fs.writeFileSync(
    file,
    content,
    "utf8"
);


console.log(
    "✅ Governance rules normalized"
);

