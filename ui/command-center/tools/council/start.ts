import { CouncilCommand } from "./CouncilCommand";


const council =
    new CouncilCommand();


console.log(
    "🚀 MysticOS Council Started"
);


console.log(
    JSON.stringify(
        council.execute(),
        null,
        2
    )
);
