export class MysticEyesActivationObserver {


observe(state: { surface?: string; visible?: boolean; runtimeConnected?: boolean }){


return {


observed:true,


surface:
state.surface,


visualStatus:
state.visible
?
"VISIBLE"
:
"NOT_VISIBLE",


runtimeStatus:
state.runtimeConnected
?
"CONNECTED"
:
"DISCONNECTED"


};


}


}
