export class MysticEyesInteractionCapture {


private events:any[]=[];



start(){


window.addEventListener(

"click",

(event:any)=>{


this.events.push({


type:
"CLICK",


target:

event.target?.tagName
||
"UNKNOWN",


x:
event.clientX,


y:
event.clientY,


timestamp:

new Date().toISOString()


});


}

);



window.addEventListener(

"keydown",

(event:any)=>{


this.events.push({


type:
"KEYBOARD",


target:
event.key,


x:
0,


y:
0,


timestamp:

new Date().toISOString()


});


}

);


}



capture(){


return this.events;


}


}

