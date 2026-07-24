import { MysticRuntime } 
from "./MysticRuntime";

import { MysticCompanion }
from "../companion/MysticCompanion";

import { FounderAuthority }
from "../founder/FounderAuthority";
import {
StartObserver
}
from "../runtime/SystemObserver";


import {
ActivateAwareness
}
from "../companion/Awareness";


import {
RuntimeMonitor
}
from "../runtime/RuntimeMonitor";



export function GenesisBoot(){


const runtime =
new MysticRuntime();


const authority =
new FounderAuthority();


const companion =
new MysticCompanion();



console.log(
"🔱 Checking Founder..."
);


if(authority.verify()){

console.log(
"✅ Founder Verified"
);

}


runtime.boot();


companion.awaken();


console.log(
"🌌 MysticOS Genesis Complete"
);
StartObserver();


ActivateAwareness();


const monitor =
new RuntimeMonitor();


monitor.start();


}
