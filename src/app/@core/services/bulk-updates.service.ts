import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class BulkUpdatesService {
  constructor() {}

  inbox: { total: number; checkedTasks: number[]; perPage: number } = {
    total: 0,
    checkedTasks: [],
    perPage: 0,
  };

  workflow: { total: number; checkedWorkflows: number[]; perPage: number } = {
    total: 0,
    checkedWorkflows: [],
    perPage: 0,
  };
}
