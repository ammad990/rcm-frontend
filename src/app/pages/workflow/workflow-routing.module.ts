import { Routes } from '@angular/router';
import {WorkflowsListComponent} from './workflows-list/workflows-list.component';

export const WORKFLOW_ROUTING: Routes = [
  {path: '', component: WorkflowsListComponent},
  {path: ':workflow', component: WorkflowsListComponent},
  ];
