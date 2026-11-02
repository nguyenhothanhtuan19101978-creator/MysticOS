interface MysticEyesActivationState {
    surface: string;
    visible: boolean;
    runtimeConnected: boolean;
}

export class MysticEyesActivationObserver {


observe(state: MysticEyesActivationState){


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
