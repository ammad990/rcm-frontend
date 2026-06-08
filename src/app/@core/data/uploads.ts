export abstract class UploadsData {
  abstract uploadFile(file: File): Promise<any>;

}
