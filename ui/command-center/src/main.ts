import { WorldManager }
from "./world/WorldManager";


import { SpaceManager }
from "./space/SpaceManager";



console.log(
"🚀 Starting MysticOS Core..."
);



const worldManager =
new WorldManager();



const spaceManager =
new SpaceManager();



// 🌌 Create Universe

const universe =
worldManager.createWorld(
    "mysticos-universe",
    "MysticOS Universe"
);



// 🏛 Create First Space

const commandCenter =
spaceManager.createSpace(
    "command-center",
    "MysticOS Command Center",
    "CONTROL"
);



// Link Space

worldManager.addSpaceToWorld(
    universe.id,
    commandCenter.id
);



// System Status

console.log(
"🌌 MysticOS Universe ONLINE"
);


console.log(
universe
);


console.log(
commandCenter
);