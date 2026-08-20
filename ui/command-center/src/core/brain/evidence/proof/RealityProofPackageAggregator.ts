/**
 * MCK-BRAIN-EVIDENCE-003-A
 *
 * Reality Proof Package Aggregator
 */


import type {

 RealityProofPackage,

} from "./RealityProofPackageContract";




export class RealityProofPackageAggregator {



 create(

  id:
   string,


  commit:
   string,

 ):
 RealityProofPackage {


  return {


   id,


   createdAt:
    new Date().toISOString(),



   git:
   {

    commit,

   },



   build:
   {

    passed:false,

    command:"",

   },



   tests:
   {

    passed:false,

    command:"",

   },


  };


 }



 attachBuild(

  packageData:
   RealityProofPackage,


  command:
   string,

 ):


 RealityProofPackage {


  packageData.build = {


   passed:true,

   command,


  };


  return packageData;


 }



 attachTests(

  packageData:
   RealityProofPackage,


  command:
   string,

 ):


 RealityProofPackage {


  packageData.tests = {


   passed:true,

   command,


  };


  return packageData;


 }



 complete(

  packageData:
   RealityProofPackage,

 ):


 boolean {


  return (

   packageData.build.passed

   &&

   packageData.tests.passed

  );


 }


}