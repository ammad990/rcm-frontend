import {Component, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import {DefaultFilter} from 'angular2-smart-table';
import {UntypedFormControl, UntypedFormGroup} from '@angular/forms';
import {NbPopoverDirective} from '@nebular/theme';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-inbox-filter-due-date',
  templateUrl: './inbox-filter-due-date.component.html',
  styleUrls: ['./inbox-filter-due-date.component.scss'],
})
export class InboxFilterDueDateComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  inputGroup: UntypedFormGroup;
  @ViewChild(NbPopoverDirective) dueDateFilter: NbPopoverDirective;
  constructor() {
    super();
  }

  ngOnInit() {
    this.inputGroup = new UntypedFormGroup({
      from: new UntypedFormControl(),
      to: new UntypedFormControl(),
    });
    this.subscriptions$.add(
      this.inputGroup.valueChanges.subscribe((value: number) => {
        // console.log(value);
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.query) {
      this.query = changes.query.currentValue;
    }
  }
  popoverOpen() {
    this.dueDateFilter.show();
  }
  popoverClose() {
    this.inputGroup.patchValue({from: '', to: ''});
    this.dueDateFilter.hide();
  }
  confirmFilter(value) {
    // TODO Convert data to format
    // TODO request to backend
    this.dueDateFilter.hide();

  }
}
