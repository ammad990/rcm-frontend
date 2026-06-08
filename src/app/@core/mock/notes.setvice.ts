import { NotesData, NoteTitle } from '../data/notes';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { HttpHelperService } from './http-helper.service';
import { catchError, map } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NoteService extends NotesData {
  constructor(
    private httpClient: HttpClient,
    private httpHelperService: HttpHelperService,
  ) {
    super();
  }
  baseUrl = window['env'].baseUrl;
  notesStatuses: Array<NoteTitle> = [
    {
      title: 'Balance Notes',
      value: 'Balance Notes',
      icon: {
        pack: 'eva',
        icon: 'file-text-outline',
        color: '#d24343',
        tooltip: 'Balance Note',
      },
      isDefault: true,
      isShow: true,
    },
    {
      title: 'Bucket Notes',
      value: 'Bucket Notes',
      icon: {
        pack: 'eva',
        icon: 'file-text-outline',
        color: '#3366ff',
        tooltip: 'Bucket Note',
      },
      isDefault: false,
      isShow: true,
    },
    {
      title: 'Patient Notes',
      value: 'Resident Notes',
      icon: {
        pack: 'eva',
        icon: 'file-text-outline',
        color: '#43c6d2',
        tooltip: 'Patient Note',
      },
      isDefault: true,
      isShow: true,
    },
    {
      title: 'EMR Notes',
      value: 'EMR Notes',
      icon: {
        pack: 'eva',
        icon: 'file-text-outline',
        color: '#a768e7',
        tooltip: 'EMR Note',
      },
      isDefault: true,
      isShow: true,
    },
    {
      title: 'Task Notes',
      value: 'Task Notes',
      icon: {
        pack: 'eva',
        icon: 'file-text-outline',
        color: '#0095ff',
        tooltip: 'Task Note',
      },
      isDefault: true,
      isShow: true,
    },
    {
      title: 'Bucket logs',
      value: 'Bucket logs',
      icon: {
        pack: 'eva',
        icon: 'arrow-circle-right-outline',
        color: '#3366ff',
        tooltip: 'Bucket Log',
      },
      isDefault: false,
      isShow: true,
    },
    {
      title: 'Task logs',
      value: 'Task logs',
      icon: {
        pack: 'eva',
        icon: 'arrow-circle-right-outline',
        color: '#3366ff',
        tooltip: 'Task Log',
      },
      isDefault: false,
      isShow: true,
    },
    {
      title: 'Workflow logs',
      value: 'Workflow logs',
      icon: {
        pack: 'eva',
        icon: 'keypad-outline',
        color: '#b3c827',
        tooltip: 'Workflow Log',
      },
      isDefault: false,
      isShow: true,
    },
    {
      title: 'Bucket attachments',
      value: 'Bucket attachments',
      icon: {
        pack: 'eva',
        icon: 'attach-outline',
        color: '#3366ff',
        tooltip: 'Bucket attachments',
      },
      isDefault: true,
      isShow: true,
    },
    {
      title: 'Balance attachments',
      value: 'Balance attachments',
      icon: {
        pack: 'eva',
        icon: 'attach-outline',
        color: '#3366ff',
        tooltip: 'Balance attachments',
      },
      isDefault: true,
      isShow: true,
    },
  ];
  addResidentNote(residentId, note, task_id?) {
    const url = `${this.baseUrl}residents/${residentId}`;
    let data = JSON.stringify({ note });
    if (task_id) {
      data = JSON.stringify({ note, task_id });
    }
    return this.httpClient
      .put(url, data)
      .pipe(
        map(res => res['message']),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
  addBalanceNote(balanceId, note, task_id?) {
    const url = `${this.baseUrl}balances/${balanceId}`;
    let data = JSON.stringify({ note });
    if (task_id) {
      data = JSON.stringify({ note, task_id });
    }
    return this.httpClient
      .put(url, data)
      .pipe(
        map(res => ({ message: res['message'], note_id: res['note_id'] })),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
  addTaskNote(taskId, note) {
    const url = `${this.baseUrl}tasks/${taskId}`;
    return this.httpClient
      .put(url, JSON.stringify({ note }))
      .pipe(
        map(res => res['data']),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
  addBucketNotes(balanceId: number, bucketName: string, note: string, bucketDate: string, task_id?) {
    const url = `${this.baseUrl}bucket-notes/${balanceId}`;
    let data = JSON.stringify({ note, bucket_name: bucketName, bucket_date: bucketDate });
    if (task_id) {
      data = JSON.stringify({ note, bucket_name: bucketName, bucket_date: bucketDate, task_id });
    }
    return this.httpClient
      .post(url, data)
      .pipe(
        map(res => ({ message: res['message'], note_id: res['note_id'] })),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
  editNote(noteId: number, note: string, taskId?): Promise<any> {
    const data = { message: note };
    if (taskId) {
      data['task_id'] = taskId;
    }
    return this.httpClient
      .put(`${this.baseUrl}notes/${noteId}`, data)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
  deleteNote(noteId: number): Promise<any> {
    return this.httpClient
      .delete(`${this.baseUrl}notes/${noteId}`)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
  editBucketNote(noteId: number, note: string, taskId?): Promise<any> {
    const data = { note: note };
    if (taskId) {
      data['task_id'] = taskId;
    }
    return this.httpClient
      .put(`${this.baseUrl}bucket-notes/${noteId}`, data)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
  deleteBucketNote(noteId: number): Promise<any> {
    return this.httpClient
      .delete(`${this.baseUrl}bucket-notes/${noteId}`)
      .pipe(
        map(res => res),
        catchError(err => {
          this.httpHelperService.errorToasterError(err);
          return throwError(this.httpHelperService.errorHandler(err));
        }),
      )
      .toPromise();
  }
  resizeNoteImage(message: string): string {
    return message.replace(/width="(\d+)"/gim, 'width="400"').replace(/<img src="(.*)">/, '<img width="400" src="$1">');
  }
  updateNotesStatus(balanceId: number, bucketName: string | null, type: string | null = null, action: string = 'mark_as_read'): Promise<any> {
    const url = `${this.baseUrl}update-notes-status/${balanceId}`;
    let bucket_name = bucketName;
    if (bucket_name) {
        if (bucket_name !== 'current' && !bucket_name.startsWith('bucket_')) {
            bucket_name = 'bucket_' + bucket_name;
        }
    }
    return this.httpClient
      .put(url, { bucket_name: bucket_name, type: type, action })
      .pipe(
        map((res) => res),
      catchError(err => { this.httpHelperService.errorToasterError(err);
        return throwError(this.httpHelperService.errorHandler(err)); }),
    ).toPromise();
  }
}
