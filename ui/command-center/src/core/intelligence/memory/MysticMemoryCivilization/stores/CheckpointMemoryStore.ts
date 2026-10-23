import {MemoryStore}
from "./MemoryStore";


export class CheckpointMemoryStore
extends MemoryStore{


rememberCheckpoint(
commit:string,
module:string
){

this.remember({

id:
crypto.randomUUID(),

category:
"checkpoint",

source:
"git",

subject:
module,

timestamp:
Date.now(),

payload:{
commit
}

});

}


}
