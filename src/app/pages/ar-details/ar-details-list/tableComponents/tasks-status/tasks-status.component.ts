import {Component, ElementRef, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild} from '@angular/core';

import {BalanceListItem} from '../../../../../@core/data/ar-details';
import {NbDialogService} from '@nebular/theme';
import {CommonFunctions} from '../../../../../@core/data/common';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-tasks-status',
  templateUrl: './tasks-status.component.html',
  styleUrls: ['./tasks-status.component.scss'],
})
export class TasksStatusComponent implements OnInit {
  value: string;
  rowData: BalanceListItem;
  @Output() onEditTask: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editDialogTask') editDialogTask: TemplateRef<any>;
  @ViewChild('statusRow') statusRow: ElementRef;

  taskWidth;
  taskOpen;
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };

  static componentInit(instance: TasksStatusComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  constructor(
    private dialogService: NbDialogService,
    public commonFunctions: CommonFunctions) { }

  ngOnInit(): void {
    if (this.rowData) {
      this.taskWidth = (100 - this.rowData.workflow.tasks?.length) / this.rowData.workflow.tasks?.length;
    }
  }
  taskColor(status) {
    return this.rowData.workflow.statusList.find(i => i.code === status).color;
  }
  onEditClose(ref) {
    ref.close();
  }
  onTaskEdit(task) {
    this.taskOpen = task;
    this.dialogService.open(this.editDialogTask, this.config);
  }
  onTaskEditData(event) {
    this.onEditTask.emit(event);
  }
}
