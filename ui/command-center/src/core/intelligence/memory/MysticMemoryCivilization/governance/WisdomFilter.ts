export class WisdomFilter {


filter(
memory:any
){

return {

wisdom:
`Validated insight from ${memory.subject}`,

source:
memory.source

};

}


}
