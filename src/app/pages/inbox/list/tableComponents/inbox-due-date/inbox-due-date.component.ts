import { Component, ElementRef, EventEmitter, Inject, Input, OnInit, Output, ViewChild } from '@angular/core';

import { CommonFunctionsService } from './../../../../../@core/mock/common-functions.service';
import { Cell } from 'angular2-smart-table';
import { NbDatepickerComponent, NbDateService, NbToastrService } from '@nebular/theme';
import { APP_CONFIG, AppConfig } from '../../../../../app-config.module';
import { DatePipe } from '@angular/common';
import { InboxService } from '../../../../../@core/mock/inbox.service';

@Component({
  standalone: false,
  selector: 'ngx-inbox-due-date',
  templateUrl: './inbox-due-date.component.html',
  styleUrls: ['./inbox-due-date.component.scss'],
})
export class InboxDueDateComponent implements OnInit {
  public renderValue: string;
  public isOverdue: boolean = false;
  public dueOpacity = 1;
  public background;
  public color = '226, 68, 92,';
  public tooltipText: string;
  public daysLength: number = -1;
  public value: string;
  public rowData: any;
  public today: Date;
  public selectedDate: Date | null = null;
  public allowEditDueDate: boolean = true;
  @ViewChild('editTaskDueDate') datepicker!: NbDatepickerComponent<Date>;
  @ViewChild('hiddenInput') hiddenInput!: ElementRef<HTMLInputElement>;
  @Output() onEditTask = new EventEmitter();
  @Input() emitData: any;
  public loading: boolean = false;
  @Output() openTask: EventEmitter<{ id: number; facility: number }> = new EventEmitter();

  static componentInit(instance: InboxDueDateComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(
    private commonService: CommonFunctionsService,
    private dateService: NbDateService<Date>,
    @Inject(APP_CONFIG) public config: AppConfig,
    private datePipe: DatePipe,
    private inboxService: InboxService,
    private toastrService: NbToastrService,
  ) {}

  ngOnInit(): void {
    this.today = this.dateService.addDay(this.dateService.today(), 0);
    this.formatDueDateValue();
    const currentUser = this.commonService.currentUser;
    this.allowEditDueDate = this.inboxService.getEditTaskPermissions(this.rowData.owner?.id, currentUser.id);
  }

  formatDueDateValue() {
    if (this.value) {
      const date1 = new Date(this.value);
      const date2 = new Date();
      const daysLag: number = this.date_diff_indays(date1, date2);
      const isSing: number = Math.sign(daysLag) > 0 ? 1 : Math.sign(daysLag) === 0 ? 0 : -1;
      this.daysLength = Math.abs(daysLag);

      this.selectedDate = date1;

      this.isOverdue = isSing > 0;
      if (daysLag <= 0) {
        const days = Math.abs(daysLag);
        if (daysLag === 0) {
          this.tooltipText = 'due today';
        }
        if (days === 1) {
          this.tooltipText = 'due in 1 day';
        }
        if (days > 1) {
          this.dueOpacity = days >= 8 ? 0 : (10 - days) / 10;
          this.tooltipText = `due in ${days} days`;
        }
      }
      if (daysLag > 0) {
        this.tooltipText = `due ${daysLag} days ago`;
        this.dueOpacity = 1;
      }
      this.background = `rgba(${this.color} ${this.dueOpacity})`;
    } else {
      this.selectedDate = null;
      this.value = '-';
    }
  }

  date_diff_indays(d1, d2) {
    const diff = Date.parse(d2) - Date.parse(d1);
    return Math.floor(diff / 86400000);
  }

  openDueDatePicker() {
    if (this.allowEditDueDate) {
      this.hiddenInput.nativeElement.focus();
    } else {
      this.openTask.emit({ id: this.rowData?.id, facility: this.rowData?.facility?.id });
    }
  }

  setDueDate(dueDate) {
    this.loading = true;
    const taskId = this.rowData?.id;
    const data: Record<string, any> = {};

    const dueDateString = this.datePipe.transform(dueDate, 'yyyy-MM-dd');
    if (dueDateString) {
      const isToday = new Date(dueDate).toDateString() === new Date().toDateString();
      if (this.commonService.isDueDate(dueDate) < 0 || isToday) {
        data.due_date = dueDateString;
      }
    }

    if (!data.due_date) {
      this.resetDueDateUI();
      return;
    }

    this.inboxService.inboxEditTask(taskId, data).then(
      async () => {
        this.value = this.datePipe.transform(this.selectedDate, 'MM/dd/yy') || '-';
        this.formatDueDateValue();
        this.resetDueDateUI();
        this.toastrService.show('', 'Task was updated successfully!', {
          duration: 2000,
          status: 'success',
        });
      },
      error => {
        this.resetDueDateUI();
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }

  resetDueDateUI() {
    this.loading = false;
    this.hiddenInput.nativeElement.blur();
  }
}
