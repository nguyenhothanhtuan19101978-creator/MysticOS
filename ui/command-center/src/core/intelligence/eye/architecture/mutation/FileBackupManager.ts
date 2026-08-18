export class FileBackupManager {


 async createBackup(
  targetFile:string
 ){


 return {


   source:
   targetFile,


   backup:
   `${targetFile}.mck-backup`,


   createdAt:
   new Date().toISOString()


 };


 }



 async restore(
  backup:string,
  target:string
 ){

 return {


  restored:true,


  source:
  backup,


  target,


  restoredAt:
  new Date().toISOString()


 };


 }


}