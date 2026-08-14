export interface MigrationSource {

    fileName:string;

    importedAt:number;

}


export interface MigrationResult {

    entity:string;

    records:number;

    success:boolean;

}
