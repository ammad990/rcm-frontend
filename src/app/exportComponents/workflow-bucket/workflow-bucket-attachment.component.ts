import {
  AfterViewInit,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnInit,
  OnDestroy,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ViewChild, TemplateRef } from '@angular/core';

import { CommonFunctions } from '../../@core/data/common';
import { NbDialogRef, NbDialogService } from '@nebular/theme';
import { ArDetailsTableService } from '../../@core/mock/ar-details-table.service';
import { Cell } from 'angular2-smart-table';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-workflow-bucket-attachment',
  templateUrl: './workflow-bucket-attachment.component.html',
  styleUrls: ['./workflow-bucket-attachment.component.scss'],
})
export class WorkflowBucketAttachmentComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() value;
  @Input() rowData;
  @Output() cellClick: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editDialogTask') editDialogTask: TemplateRef<any>;
  @Output() onEditTask: EventEmitter<any> = new EventEmitter<any>();
  @Output() balancePop: EventEmitter<any> = new EventEmitter();
  noteChanged: boolean = false;
  taskWidth;
  taskOpen;
  maxCharLimit: number = 10;
  isTaskRefOpen: boolean = false;
  taskRef: NbDialogRef<any>;
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };

  static componentInit(instance: WorkflowBucketAttachmentComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(
    public commonServices: CommonFunctions,
    private dialogService: NbDialogService,
    private ArService: ArDetailsTableService,
  ) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  getWorkflow(workflow) {
    if (workflow && workflow.length > 0) {
      if (workflow[0].name.length > this.maxCharLimit) {
        return workflow[0].name.substring(0, this.maxCharLimit) + '...';
      }
      return workflow[0].name;
    }
  }
  onTaskEdit(wfIndex, taskIndex, task) {
    this.noteChanged = false;
    task.workflow_index = wfIndex;
    task.task_index = taskIndex;
    this.taskOpen = task;
    this.taskRef = this.dialogService.open(this.editDialogTask, {
      ...this.config,
      closeOnBackdropClick: false,
      closeOnEsc: false,
    });
    this.isTaskRefOpen = true;
    this.subscriptions$.add(
      this.taskRef.onBackdropClick.subscribe(event => {
        this.commonServices.openChangesModal(this.noteChanged, this.taskRef);
      }),
    );
    this.subscriptions$.add(
      this.taskRef.onClose.subscribe(event => {
        this.isTaskRefOpen = false;
      }),
    );
  }
  onEditClose(ref) {
    this.commonServices.openChangesModal(this.noteChanged, this.taskRef);
  }
  onTaskEditData(event, track) {
    event.track = track;
    event.bucket = { name: this.value.bucketName, balance_id: this.rowData.id };
    this.ArService.onEditTask.next(event);
  }
  getStatus(status: number): string {
    let className: string;

    switch (status) {
      case 1:
        className = 'stuck_status';
        break;
      case 2:
        className = 'working_status';
        break;
      case 3:
        className = 'done_status';
        break;
      case 4:
        className = 'no_needed_status';
        break;
      default:
        className = '';
        break;
    }
    return className;
  }
  openPopup() {
    if (this.value.bucketName !== 'balance') {
      this.cellClick.emit({
        ...this.value,
        id: this.rowData.id,
        payer: this.rowData.payer,
        resident: this.rowData.resident,
      });
    } else {
      this.balancePop.emit(this.rowData.id);
    }
  }

  onNewEditTaskNote($event) {
    this.noteChanged = false;
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent) {
    if (this.isTaskRefOpen) {
      this.commonServices.openChangesModal(this.noteChanged, this.taskRef);
    }
  }
}
