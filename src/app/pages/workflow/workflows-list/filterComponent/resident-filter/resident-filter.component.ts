import {AfterViewInit, Component, ElementRef, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChildren} from '@angular/core';
import {DefaultFilter} from 'angular2-smart-table';
import {UntypedFormControl} from '@angular/forms';
import {debounceTime, distinctUntilChanged} from 'rxjs/operators';
import {WorkflowFiltersService} from '../../workflow-filters.service';
import {TableFilterService} from '../../../../inbox/list/table-filter.service';
import {WorkflowData} from '../../../../../@core/data/workflow';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-resident-filter',
  templateUrl: './resident-filter.component.html',
  styleUrls: ['./resident-filter.component.scss'],
})
export class ResidentFilterComponent extends DefaultFilter implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  private subscriptions$ = new Subscription();
  inputControl = new UntypedFormControl();
  @ViewChildren('residentFilter') filterInput: ElementRef;
  constructor(
    private workflowService: WorkflowData,
    private filterService: WorkflowFiltersService,
    private inboxFilters: TableFilterService) {
    super();
  }

  ngOnInit() {
    if (this.filterService.onFilterChange.getValue().some(i => i.filter === 'resident' && i.value !== null)) {
      this.inputControl.setValue(this.filterService.onFilterChange.getValue().find(i => i.filter === 'resident').value);
    }
    this.subscriptions$.add(
      this.inputControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(600)).subscribe(() => {
        this.workflowService.workflowFilter.page = 1;
        this.filterService.onFilterChange.next(
          this.inboxFilters.setDataToFilters(
            this.column.id,
            this.inputControl.value.toString(),
            this.filterService.onFilterChange.getValue(),
          ),
        );
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  ngAfterViewInit() {
    if (this.filterInput && this.inputControl.value !== null && this.inputControl.value.length > 0) {
      setTimeout(() => this.filterInput['first'].nativeElement.focus(), 0);
    }
  }
  ngOnChanges(changes: SimpleChanges) {}
  toggleShowPassword() {
    this.inputControl.setValue('');
    this.filterInput['first'].nativeElement.focus();
  }
}

