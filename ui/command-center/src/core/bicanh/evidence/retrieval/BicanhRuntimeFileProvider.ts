import type {
  BicanhRuntimeFileProvider,
  BicanhRuntimeFileProviderRequest,
} from "./BicanhRuntimeFileProviderContract";


export class DefaultBicanhRuntimeFileProvider
implements BicanhRuntimeFileProvider {


  provide(
    request:
      BicanhRuntimeFileProviderRequest,
  ):
    string | null {


    /*
      Runtime provider boundary.

      Ở môi trường hiện tại:
      Vite browser không có quyền
      đọc filesystem trực tiếp.

      Provider này là điểm cắm
      cho host runtime thật.
    */


    if (
      request.path === ""
    ) {
      return null;
    }


    return null;

  }

}