import { DriverAttendanceRecord } from "../domain/DriverAttendanceRecord";

export class AttendanceRepository {


    private records:DriverAttendanceRecord[]=[];


    save(
        record:DriverAttendanceRecord
    ){

        this.records.push(record);

    }


    findByDriver(
        driverId:string
    ){

        return this.records.filter(
            item=>item.driverId===driverId
        );

    }


}
