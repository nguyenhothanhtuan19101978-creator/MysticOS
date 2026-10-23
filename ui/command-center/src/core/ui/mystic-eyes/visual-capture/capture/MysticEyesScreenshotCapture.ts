export class MysticEyesScreenshotCapture {


capture(){


return {


viewport:

typeof window !== "undefined"

?

window.innerWidth +
"x" +
window.innerHeight

:

"UNKNOWN",



timestamp:

new Date().toISOString(),



source:

"Browser Visual Reality",



status:

"CAPTURE_REQUESTED"


};


}


}

