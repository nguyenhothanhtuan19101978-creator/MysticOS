export interface FileTransferRequest {


  from:string;


  to:string;


  filePath:string;


  fileType:string;


  purpose:string;


  createdAt:string;


}



export interface FileTransferResponse {


  accepted:boolean;


  message:string;


}