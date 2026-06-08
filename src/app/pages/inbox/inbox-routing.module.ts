import { Routes } from '@angular/router';
import {InboxListComponent} from './list/list.component';
import {CreateTaskComponent} from './create-task/create-task.component';
import {EditTaskComponent} from './edit-task/edit-task.component';
export const INBOX_ROUTING: Routes = [
  {
    path: '',
    component: InboxListComponent,
  },
  {
    path: ':id',
    component: InboxListComponent,
  },
  {
    path: 'create',
    component: CreateTaskComponent,
  },
  {
    path: 'edit',
    component: EditTaskComponent,
  },
];
