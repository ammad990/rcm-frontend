export interface NoteTitle {
  title: string;
  value: string;
  icon: {
    pack: string;
    icon: string;
    color: string;
    tooltip?: string;
  };
  isDefault: boolean;
  isShow: boolean;
  isDisabled?: boolean;
}
export interface Log {
  task_name?: any;
  task_id?: number;
  balance_id?: number;
  type?: any;
  note?: any;

  category: string;
  created_by: string;
  created_at: string;
  deleted_at?: string;
  updated_at?: string;
  date: string;
  message: string;
  resident_first_name: string;
  resident_last_name: string;
  user_id: number;
  id: number;
  task_info?: any;
  is_recurring?: any;
}

export abstract class NotesData {
  abstract notesStatuses: Array<NoteTitle>;

  abstract addResidentNote(residentId, note, taskId?): Promise<string>;

  abstract addBalanceNote(balanceId, note, taskId?): Promise<{ message: string; note_id: string }>;

  abstract addTaskNote(taskId, note): Promise<any>;

  abstract addBucketNotes(
    balanceId: number,
    bucketName: string,
    note: string,
    bucketDate: string,
    taskId?,
  ): Promise<any>;

  abstract editNote(noteId: number, note: string, taskId?): Promise<any>;

  abstract deleteNote(noteId: number): Promise<any>;

  abstract editBucketNote(noteId: number, note: string, taskId?): Promise<any>;

  abstract deleteBucketNote(noteId: number): Promise<any>;

  abstract resizeNoteImage(message: string): string;

  abstract updateNotesStatus(balanceId: number, bucketName: string | null, type?: string | null, action?: string): Promise<any>;
}
