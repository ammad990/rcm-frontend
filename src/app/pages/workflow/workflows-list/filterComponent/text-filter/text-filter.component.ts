import { AfterViewInit, Component, ElementRef, EventEmitter, OnChanges, OnDestroy,
    OnInit, Output, SimpleChanges, ViewChild, ViewChildren } from '@angular/core';
    import { UntypedFormControl } from '@angular/forms';
    import { WorkflowData } from '../../../../../@core/data/workflow';
    import { WorkflowFiltersService } from '../../workflow-filters.service';
    import { DefaultFilter } from 'angular2-smart-table';
    import { TableFilterService } from '../../../../inbox/list/table-filter.service';
    import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
    import { CommonFunctions } from '../../../../../@core/data/common';
import { Subscription } from 'rxjs';

    @Component({
  standalone: false,
      selector: 'ngx-wf-text-filter',
      templateUrl: './text-filter.component.html',
      styleUrls: ['./text-filter.component.scss'],
    })
    export class WFTextFilterComponent  extends DefaultFilter implements OnInit, OnChanges, AfterViewInit, OnDestroy {
      private subscriptions$ = new Subscription();
      inputControl = new UntypedFormControl();
      placeholder: string;
      arTableSorting: string;
      sorted: any = null;

      @Output() onResidentOpen: EventEmitter<number> = new EventEmitter();
      @ViewChild('textSearch') textSearch: ElementRef;

      constructor(
        private workflowService: WorkflowData,
        private filterService: WorkflowFiltersService,
        private inboxFilters: TableFilterService,
        private commonFunctions: CommonFunctions,
        ) {
        super();
      }

      ngOnInit() {
        this.initFilter();

        if (this.column.id === 'facility') {
          this.placeholder = this.column.title;
          this.inputControl.setValue(
            this.filterService.onFilterChange.getValue().find(i => i.filter === 'facility')?.value,
          );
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
        if (this.textSearch && this.inputControl.value !== null && this.inputControl?.value?.length > 0) {
          setTimeout(() => this.textSearch[0]?.nativeElement.focus(), 0);
        }
      }
      ngOnChanges(changes: SimpleChanges) {}

     initFilter() {
        this.sorted = null;
        if (this.column.id == 'facility' && this.workflowService.workflowFilter.order_by_facility) {
          const orderByFacility = JSON.parse(this.workflowService.workflowFilter.order_by_facility.toString());
          if (orderByFacility) {
            this.sorted = {type: orderByFacility[1]};
          }
        }
      }

      toggleShowPassword() {
        this.inputControl.setValue('');
        this.textSearch.nativeElement.focus();
      }

      onSortSet(sort: 'asc' | 'desc') {
        let filter_data;
        let filter_key;
        switch (this.column.id) {
          case 'facility':
            filter_key = 'order_by_facility';
            filter_data = JSON.stringify(['facilities.name', sort]);
            break;
          default:
            filter_data = null;
            filter_key = null;
            break;
        }
        if (this.sorted && this.sorted.type == sort) filter_data = null;
        this.filterService.onFilterChange.next(this.commonFunctions.setDataToFilters(
          filter_key, filter_data,
          this.filterService.onFilterChange.getValue(),
        ));
        this.initFilter();
      }
    }
