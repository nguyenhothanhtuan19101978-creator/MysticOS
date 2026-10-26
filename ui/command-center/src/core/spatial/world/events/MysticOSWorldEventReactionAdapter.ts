import type {
MysticOSWorldReactionContract
}
from "./MysticOSWorldReactionContract";


export class MysticOSWorldEventReactionAdapter {



react(
 event:{ id: string; payload: { worldId: string }; type: string }
)
:MysticOSWorldReactionContract {


return {


eventId:
event.id,


worldId:
event.payload.worldId,


lightingChange:
event.type === "presence-change"
?
0.2
:
0,


atmosphereChange:
event.type === "environment-change"
?
0.3
:
0,


zoneMutation:
event.type


};


}


}
