/**
 * Artifact Permission Model
 *
 */


export interface ArtifactAccessPolicy {


    owner:string;


    viewers:string[];


    allowShare:boolean;


    allowModify:boolean;


}