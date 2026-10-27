import { CouncilCommand } from "./CouncilCommand";


const council =
    new CouncilCommand();


console.log(
    "🧭 MysticOS Council Status"
);


console.log(
    JSON.stringify(
        council.status(),
        null,
        2
    )
);
