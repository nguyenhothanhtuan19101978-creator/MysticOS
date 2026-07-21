import { ArchitectureDoctor } from "./ArchitectureDoctor";

export class DoctorEngine {

    async run() {

        const doctor =

            new ArchitectureDoctor();

        return doctor.scan();

    }

}

export const doctorEngine =

    new DoctorEngine();