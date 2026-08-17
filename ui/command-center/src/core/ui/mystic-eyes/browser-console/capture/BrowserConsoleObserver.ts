export class BrowserConsoleObserver {


private errors:string[] = [];

private warnings:string[] = [];

private logs:string[] = [];



start(){


const originalError =
console.error;


const originalWarn =
console.warn;


const originalLog =
console.log;



console.error =
(...args:any[])=>{


this.errors.push(

args.join(" ")

);


originalError(...args);


};



console.warn =
(...args:any[])=>{


this.warnings.push(

args.join(" ")

);


originalWarn(...args);


};



console.log =
(...args:any[])=>{


this.logs.push(

args.join(" ")

);


originalLog(...args);


};



}



capture(){


return {


errors:this.errors,


warnings:this.warnings,


logs:this.logs,


timestamp:

new Date().toISOString()


};


}


}

