import { CouncilReviewEngine } from "./CouncilReviewEngine";
import fs from "fs";
import path from "path";


const engine =
    new CouncilReviewEngine();



const report =
    engine.generate(
        "MXA-AUTO-001.A.4"
    );



const output =
    path.resolve(
        "docs/council/reviews",
        "latest-review.json"
    );



fs.writeFileSync(
    output,
    JSON.stringify(
        report,
        null,
        2
    ),
    "utf8"
);



console.log(
    "🧠 Council Self Review Completed"
);


console.log(
    JSON.stringify(
        report,
        null,
        2
    )
);


console.log(
    "Saved:",
    output
);
