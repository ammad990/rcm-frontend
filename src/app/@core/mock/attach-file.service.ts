import { Injectable } from '@angular/core';
import { AttachFile } from '../data/attach-file';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
import { Subscription, Subject } from 'rxjs';
import { StorageService } from '../utils/storage.service';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { HttpHeaders, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { CommonFunctions } from '../data/common';

@Injectable({
  providedIn: 'root',
})
export class AttachFileService extends AttachFile {
  constructor(
    private httpClient: HttpClient,
    private router: Router,
    private commonFunctions: CommonFunctions,
  ) {
    super();
  }

  public uploadProgress: number | null = null;
  uploadSub: Subscription | null = null;
  onFail: Subject<void> | null = null;
  onFinish: Subject<void> | null = null;
  onCancel: Subject<void> | null = null;
  onDelete: Subject<void> | null = null;
  isFail: boolean | null = null;
  isCancel: boolean | null = null;

  attachFile(
    uploadType: string,
    balanceId: number,
    file: File,
    bucketName: string | null,
    bucketDate: string | null,
    id: number | null = null,
  ): void {
    let url;
    if (balanceId) {
      url = `${window['env'].baseUrl}attach-file-` + uploadType + `/${balanceId}`;
    } else {
      url = `${window['env'].baseUrl}attach-file-temp`;
    }
    if (id) url += '?id=' + id;
    const formData = new FormData();
    formData.append('file', file);
    if (bucketName) formData.append('bucket_name', bucketName);
    if (bucketDate) formData.append('bucket_date', bucketDate);
    const upload$ = this.httpClient
      .post(url, formData, {
        reportProgress: true,
        observe: 'events',
      })
      .pipe(
        finalize(() => {
          if (this.isFail) {
            this.onFail?.next();
          } else if (this.isCancel) {
            this.onCancel?.next();
          } else {
            this.onFinish?.next();
          }
          this.reset();
        }),
      );
    this.uploadSub = upload$.subscribe(
      event => {
        if (event.type === HttpEventType.UploadProgress && event.total !== undefined) {
          this.uploadProgress = Math.round(100 * (event.loaded / event.total));
        }
        if (event.type === HttpEventType.ResponseHeader) {
          if (event.status === 422) {
            this.isFail = true;
          }
        }
      },
      error => {
        this.isFail = true;
      },
    );
    this.onFail = new Subject<void>();
    this.onFinish = new Subject<void>();
    this.onCancel = new Subject<void>();
  }

  cancelUpload(): void {
    this.isCancel = true;
    this.uploadSub?.unsubscribe();
  }

  reset(): void {
    this.uploadSub = null;
    this.isFail = null;
    this.isCancel = null;
    this.onFail?.complete();
    this.onFail = null;
    this.onFinish?.complete();
    this.onFinish = null;
    this.onCancel?.complete();
    this.onCancel = null;
  }

  getURL(url: string): string {
    const baseUrl = new URL(window['env'].baseUrl);
    return baseUrl.protocol + '//' + baseUrl.hostname + '/' + url;
  }

  downloadFromBackend(url: string, redirectTo: string | null = null): void {
    this.downloadFile(this.getURL(url), redirectTo);
  }

  downloadFile(url: string, redirectTo: string | null = null, openInNewTab: boolean = false): void {
    this.httpClient
      .get(url)
      .toPromise()
      .then((data: any) => {
        if (data.accessDenied) {
          this.commonFunctions.setLastPage('/pages/access-denied');
          if (!redirectTo) {
            const currentToken = JSON.parse(StorageService.getItem('auth_app_token'));
            window.open(`/pages/access-denied?user-token=${btoa(JSON.stringify(currentToken))}`, '_blank');
          } else {
            this.router.navigate(['/pages/access-denied']);
          }
        } else {
          if (openInNewTab) {
            window.open(data.url, '_blank');
            return;
          }
          this.httpClient
            .get(data.url, { responseType: 'arraybuffer' })
            .toPromise()
            .then(function (content) {
              const file = new Blob([content]);
              const fileURL = URL.createObjectURL(file);

              const a = document.getElementById('download');
              if (a instanceof HTMLAnchorElement) {
                a.href = fileURL;
                a.download = data.fileName;
                a.click();
              }
              window.URL.revokeObjectURL(fileURL);
            })
            .finally(() => {
              if (redirectTo) {
                this.commonFunctions.setLastPage(redirectTo);
                this.router.navigate([redirectTo]);
              }
            });
        }
      });
  }

  copyLink(url: string): void {
    if (!navigator.clipboard) {
      const selBox = document.createElement('textarea');
      selBox.style.position = 'fixed';
      selBox.style.left = '0';
      selBox.style.top = '0';
      selBox.style.opacity = '0';
      selBox.value = url;
      document.body.appendChild(selBox);
      selBox.focus();
      selBox.select();
      document.execCommand('copy');
      document.body.removeChild(selBox);
    } else {
      navigator.clipboard.writeText(url);
    }
  }

  deleteFile(uploadType: string, id: number): void {
    const url = `${window['env'].baseUrl}attach-file-delete/${id}`;
    this.httpClient
      .delete(url)
      .pipe(
        finalize(() => {
          this.onDelete?.next();
          this.onDelete?.complete();
          this.onDelete = null;
        }),
      )
      .toPromise();
    this.onDelete = new Subject<void>();
  }
  uploadFile(
    file: File,
    url: string,
    formData: FormData,
  ): Observable<{ progress: number; response?: any; error?: any }> {
    const headers = new HttpHeaders();
    return this.httpClient
      .post(url, formData, {
        headers: headers,
        reportProgress: true,
        observe: 'events',
        responseType: 'json',
      })
      .pipe(
        map(event => {
          switch (event.type) {
            case HttpEventType.UploadProgress:
              return { progress: Math.round(100 * (event.loaded / (event.total || 1))) };
            case HttpEventType.Response:
              return { progress: 100, response: event.body };
            default:
              return { progress: 0 };
          }
        }),
        catchError((error: HttpErrorResponse) => {
          let errorMessage = '';
          if (error) {
            errorMessage = error.error.message;
          }
          return throwError({ progress: 0, error: errorMessage });
        }),
      );
  }
}
