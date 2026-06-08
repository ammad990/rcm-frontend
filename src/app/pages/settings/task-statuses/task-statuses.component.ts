import { Component, OnInit } from '@angular/core';
import { DragulaService } from 'ng2-dragula';
import { NbToastrService } from '@nebular/theme';
import { StatusesData, TaskStatus, TaskStatusUpdate } from '../../../@core/data/statuses';
import { CommonFunctions } from '../../../@core/data/common';
import { StorageService } from '../../../@core/utils/storage.service';

@Component({
  standalone: false,
  selector: 'ngx-task-statuses',
  templateUrl: './task-statuses.component.html',
  styleUrls: ['./task-statuses.component.scss'],
})
export class TaskStatusesComponent implements OnInit {
  originalTaskStatuses: TaskStatus[] = [];
  taskStatuses: TaskStatus[] = [];
  constructor(
    private dragulaService: DragulaService,
    private statusesService: StatusesData,
    private toastrService: NbToastrService,
    private commonFunctions: CommonFunctions,
  ) {
    if (!dragulaService.find('taskStatuses')) {
      dragulaService.createGroup('taskStatuses', {
        moves: (el, container, handle) => handle.hasAttribute('data-handle'),
      });
    }
  }
  ngOnInit() {
    this.statusesService
      .getStatuses()
      .then(statuses => {
        this.taskStatuses = statuses;
        this.originalTaskStatuses = JSON.parse(JSON.stringify(statuses));
      })
      .catch(err => {
        console.error('Failed to fetch statuses', err);
      });
  }

  isModified(): boolean {
    return JSON.stringify(this.taskStatuses) !== JSON.stringify(this.originalTaskStatuses);
  }

  trackByStatusCode(index: number, status: TaskStatus): number {
    return status.code;
  }

  getModifiedStatuses(): TaskStatusUpdate[] {
    return this.taskStatuses
      .map((current, newIndex) => {
        const originalIndex = this.originalTaskStatuses.findIndex(o => o.id === current.id);
        const original = this.originalTaskStatuses[originalIndex];

        const hasEnabledChanged = current.enabled !== original.enabled;
        const hasIndexChanged = originalIndex !== newIndex;

        if (hasEnabledChanged || hasIndexChanged) {
          return {
            id: current.id,
            enabled: current.enabled,
            list_order: newIndex,
          };
        }

        return null;
      })
      .filter((status): status is TaskStatusUpdate => status !== null);
  }

  saveStatuses() {
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.statusesService.updateStatuses(this.getModifiedStatuses(), this.taskStatuses).subscribe({
      next: response => {
        this.originalTaskStatuses = JSON.parse(JSON.stringify(this.taskStatuses));
        this.toastrService.show('', response.message, {
          duration: 2000,
          status: 'success',
        });
        const todoStatus = this.taskStatuses.find(status => status.code === 0);
        // If the todo status is disabled, we need to update the filters in workflows and inbox
        // to remove the todo status from the filters.
        // and if it is enabled, we need to add it to the filters.
        const { currentUser } = this.commonFunctions;
        this.updateWFSavedStatusesFilters(currentUser, todoStatus?.enabled);
        this.updateInboxSavedStatusesFilters(currentUser, todoStatus?.enabled);
        this.updateStatusList();
      },
      error: error => {
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    });
  }

  updateWFSavedStatusesFilters(currentUser, todoStatus: number | undefined) {
    const wfFilters = StorageService.getStorageDataByKey(
      'workflows-TableSortings',
      currentUser.id,
      currentUser.company.external_id,
      true,
    );

    if (!wfFilters) return;

    const updatedWfFilters = Object.entries(wfFilters).reduce((acc, [key, value]) => {
      if (key.startsWith('sortSetting-') && Array.isArray(value)) {
        value = value.map(filter => {
          if (filter.filter === 'statuses' && typeof filter.value === 'string') {
            let statuses = filter.value
              .split(',')
              .map(s => s.trim())
              .filter(s => s !== '');
            if (todoStatus === 0) {
              statuses = statuses.filter(s => s !== '0');
            } else if (todoStatus === 1 && !statuses.includes('0')) {
              statuses.push('0');
            }
            return {
              ...filter,
              value: statuses.join(','),
            };
          }
          return filter;
        });
      }
      acc[key] = value;
      return acc;
    }, {});
    StorageService.setStorageDataByKey(
      'workflows-TableSortings',
      updatedWfFilters,
      currentUser.id,
      currentUser.company.external_id,
      true,
    );
  }

  updateInboxSavedStatusesFilters(currentUser, todoStatus: number | undefined) {
    const key = `inboxSortSetting2-${currentUser.id}-${currentUser.company.external_id}`;
    let inboxFilters = StorageService.getItem(key, true);
    inboxFilters = JSON.parse(inboxFilters || '[]');
    if (!inboxFilters) return;
    const updatedInboxFilters = inboxFilters.map(filter => {
      if (filter.filter === 'status_code' && typeof filter.value === 'string') {
        let value = JSON.parse(filter.value || '[]');
        if (todoStatus === 0) {
          value = value.filter(status => status !== 0);
        } else if (todoStatus === 1 && !value.includes(0)) {
          value.push(0);
        }
        return { ...filter, value: JSON.stringify(value) };
      }
      return filter;
    });
    StorageService.setItem(key, JSON.stringify(updatedInboxFilters), true);
  }

  updateStatusList() {
    const statuses = this.taskStatuses.filter(s => s.enabled);
    this.statusesService.statusList.next(statuses);
  }
}
