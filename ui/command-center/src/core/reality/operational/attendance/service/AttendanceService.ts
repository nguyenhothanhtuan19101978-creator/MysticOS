import { AttendanceRepository } from "../repository/AttendanceRepository";
import { DriverAttendanceRecord } from "../domain/DriverAttendanceRecord";


export class AttendanceService {


    constructor(
        private repository:AttendanceRepository
    ){}


    register(
        record:DriverAttendanceRecord
    ){

        this.repository.save(record);

        return record;

    }


    isAvailable(
        record:DriverAttendanceRecord
    ){

        return record.status==="WORKING";

    }


}
