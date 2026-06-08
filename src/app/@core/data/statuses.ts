import {BehaviorSubject, Observable} from 'rxjs';

export interface TaskStatus {
  id: number;
  name: string;
  code: number;
  color: string;
  enabled: number;
  description: string;
}

export interface TaskStatusUpdate {
  id: number;
  enabled: number;
  list_order: number;
}

export abstract class StatusesData {
  abstract statusList: BehaviorSubject<Array<any>>;
  abstract statusChanged: BehaviorSubject<Array<any>> | null;
  abstract getStatuses(enabledOnly?: boolean): Promise<TaskStatus[]>;
  abstract updateStatuses(statuses: TaskStatusUpdate[], taskStatuses: TaskStatus[]): Observable<any>;
}
