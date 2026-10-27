import {
    SessionReviewer
}
from "./SessionReviewer";


import {
    LessonExtractor
}
from "./LessonExtractor";


import {
    ConstitutionUpdater
}
from "./ConstitutionUpdater";


import fs from "fs";


const reviewer =
    new SessionReviewer();


const review =
    reviewer.review();



const extractor =
    new LessonExtractor();


const lessons =
    extractor.extract(
        review
    );



const updater =
    new ConstitutionUpdater();


const proposal =
    updater.generateProposal(
        lessons
    );



fs.writeFileSync(

    "tools/council/reports/session-review.json",

    JSON.stringify(
        {
            review,
            lessons,
            proposal
        },
        null,
        4
    ),

    "utf8"

);



console.log(
    "🏛️ Council Self Review Completed"
);


console.log(
    "📜 Constitution Update Proposal Generated"
);
