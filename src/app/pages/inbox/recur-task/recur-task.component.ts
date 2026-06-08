import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { InboxData, InboxStorageEnum } from '../../../@core/data/inbox';
import { NbDialogService, NbToastrService } from '@nebular/theme';
@Component({
  standalone: false,
  selector: 'ngx-recur-task',
  templateUrl: './recur-task.component.html',
  styleUrls: ['./recur-task.component.scss'],
})
export class RecurTaskComponent implements OnInit {
  @Input() form!: UntypedFormGroup;
  @Input() isRecurringTask  = false;
  @Output() isRecurringChange = new EventEmitter<boolean>();
  @Input() showSaveBtn  = false;
  @Input() taskId  = null;
  
  recurOptions: string[] = [];
  private readonly recurBaseOptions: string[] = ['day', 'weekday', 'week', 'month', 'year'];

  constructor(
    private cdr: ChangeDetectorRef,
    private inboxService: InboxData,
    private dialogService: NbDialogService,
    private toastrService: NbToastrService,
  ) {}

  ngOnInit(): void {
    // initialize options
    this.updateRecurOption(this.recurCount);
  }

  get recurCount(): number {
    return this.form.get('recurCount')?.value || 1;
  }

  get recurSelectedOption(): string {
    return this.form.get('recurOption')?.value || 'day';
  }

  onChangeRecurCount(event: any): void {
    const value = Number(event.target.value || 1);
    this.form.get('recurCount')?.setValue(value, { emitEvent: true });

    const baseOption = this.recurSelectedOption.replace(/s$/, '');
    const computedOption =
    value > 1
      ? (baseOption === 'weekday' ? 'weekdays' : baseOption + 's')
      : baseOption;
    this.updateRecurOption(value);
    setTimeout(() => {
      this.form.get('recurOption')?.setValue(computedOption, { emitEvent: true });
      this.cdr.detectChanges();
    }, 150);

  }

  updateRecurOption(interval: number): void {
    const suffix = interval > 1 ? 's' : '';
    this.recurOptions = this.recurBaseOptions.map(u =>
      interval > 1 && u === 'weekday' ? 'weekdays' : u + suffix
    );
  }

  toggleRecurTask(checked: boolean, templateRef: any) {
    const shouldShowPopover = this.getOrInitTaskRecurPopover();

    if (!checked || !shouldShowPopover) {
      this.isRecurringTask  = checked;
      this.isRecurringChange.emit(this.isRecurringTask ); // 🔥 emit to parent
      return;
    }

    const ref = this.dialogService.open(templateRef);
    ref.onClose.subscribe((confirmed: boolean) => {
      this.isRecurringTask  = !!confirmed;
      this.isRecurringChange.emit(this.isRecurringTask );
    });
  }
  /**
   * Reads the storage key, initializes it if not set.
   */
  private getOrInitTaskRecurPopover(): boolean {
    let value = this.inboxService.getStorageKeyByName(InboxStorageEnum.TASK_RECUR_POPOVER);
    if (value === null || value === undefined) {
      this.inboxService.saveStorageKeyByName(InboxStorageEnum.TASK_RECUR_POPOVER, true);
      value = true;
    }
    return value;
  }

  saveRecurPopoverPreference($event) {
    this.inboxService.saveStorageKeyByName(InboxStorageEnum.TASK_RECUR_POPOVER, !$event);
  }

  saveRecurringTask(): void {
    if (this.form.invalid) {
      return;
    }

    if (this.taskId == null || typeof this.taskId !== 'number') {
      // handle gracefully: show error, create task first, or return
      return;
    }

    const recur_every = {
      count: this.form.get('recurCount')?.value,
      unit: this.form.get('recurOption')?.value
    };

    // Ensure due_date is a proper string (YYYY-MM-DD)
    let due_date = this.form.get('due_date')?.value;
    const payload = {
      taskId: this.taskId,
      due_date,
      recur_every: JSON.stringify(recur_every)
    };

    this.inboxService.upsertRecurringTask(payload).then(
        res => {
          this.toastrService.show('', 'Changes saved', { duration: 2000, status: 'success' });
          this.showSaveBtn = false; // hide save button after save
        },
        error => {
          this.toastrService.show('', error.message, {
            status: 'danger',
            destroyByClick: true,
            duration: 5000,
          });
        },
      );
  }

}
