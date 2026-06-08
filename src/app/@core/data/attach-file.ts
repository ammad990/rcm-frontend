import {Subscription, Subject} from 'rxjs';

export abstract class AttachFile {
  abstract uploadProgress: number | null;
  abstract uploadSub: Subscription | null;
  abstract onFail: Subject<void> | null;
  abstract onFinish: Subject<void> | null;
  abstract onCancel: Subject<void> | null;
  abstract onDelete: Subject<void> | null;
  abstract isFail: boolean | null;
  abstract isCancel: boolean | null;

  abstract attachFile(
    uploadType: string,
    balanceId: number,
    file: File,
    bucketName: string | null,
    bucketDate: string | null,
    id: number | null,
  ): void;
  abstract cancelUpload(): void;
  abstract reset(): void;
  abstract getURL(url: string): string;
  abstract downloadFromBackend(url: string, redirectTo: string | null): void;
  abstract downloadFile(url: string, redirectTo: string | null): void;
  abstract copyLink(url: string): void;
  abstract deleteFile(uploadType: string, id: number): void;
}
