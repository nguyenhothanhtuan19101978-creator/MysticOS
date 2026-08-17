export type CodeFileType =
    | "COMPONENT"
    | "SERVICE"
    | "PROVIDER"
    | "RUNTIME"
    | "UNKNOWN";


export interface CodeFileRecord {

    path:string;

    name:string;

    type:CodeFileType;

    layer:string;

    size:number;

}



export class CodeFileRegistry {


    private files:CodeFileRecord[] = [];



    register(
        file:CodeFileRecord
    ){

        this.files.push(file);

    }



    getAll(){

        return this.files;

    }



    count(){

        return this.files.length;

    }



}