import type {
 Department
} from "./Department";



class DepartmentRegistry {


 private departments:
 Record<string,Department> = {};



 register(
  department:Department
 ){

  this.departments[
   department.id
  ] = department;


  console.log(
   "🏢 Department Registered:",
   department.name
  );

 }



 get(
  id:string
 ){

  return this.departments[id];

 }



 getAll(){

  return Object.values(
   this.departments
  );

 }



}



export const departmentRegistry =
 new DepartmentRegistry();