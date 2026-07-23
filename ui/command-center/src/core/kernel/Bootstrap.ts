import { Kernel } from "./Kernel";
import {
  RuntimeService
} from "../services";


export async function bootstrap() {

  const kernel = new Kernel();


  kernel.register(
    new RuntimeService()
  );


  await kernel.boot();


  return kernel;

}