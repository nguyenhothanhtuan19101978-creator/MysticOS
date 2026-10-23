export class MemoryValidator {


validate(
memory:any
){

if(
memory &&
memory.source &&
memory.timestamp
){

return true;

}


return false;

}


}
