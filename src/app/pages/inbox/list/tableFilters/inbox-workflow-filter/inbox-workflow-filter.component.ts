import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { TableFilterService } from '../../table-filter.service';
import { CommonFunctions } from '../../../../../@core/data/common';
import { InboxData, InboxStorageEnum } from '../../../../../@core/data/inbox';

@Component({
  standalone: false,
  selector: 'ngx-inbox-workflow-filter',
  templateUrl: './inbox-workflow-filter.component.html',
  styleUrls: ['./inbox-workflow-filter.component.scss'],
})
export class InboxWorkflowFilterComponent extends DefaultFilter implements OnInit, OnChanges {
  public availableWorkflows: ChoiceFilterElement[] = [];
  public checkedWorkflows: any[] = [];
  public sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];

  public sorted: any = null;

  constructor(
    private inboxService: InboxData,
    private commonFunctions: CommonFunctions,
    private filterService: TableFilterService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initFilter();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.commonFunctions.isPatientDetailPage()) {
      return;
    }
    const sortSettings = this.inboxService.getStorageKeyByName(InboxStorageEnum.SORT_SETTINGS);
    if (sortSettings && sortSettings.length > 0) {
      const sortData = this.commonFunctions.isJSON(sortSettings) ? JSON.parse(sortSettings) : sortSettings;
      this.inboxService
        .getInboxFilter('workflows-filter', sortData)
        .then(res => {
          this.availableWorkflows = res;
        })
        .finally(() => {
          this.checkedWorkflows = this.column.filter['checkedValues'];
        });
    }
  }

  onWorkflowChecked($event: any) {
    this.checkedWorkflows = this.availableWorkflows.length === $event.length ? [] : $event;
    this.filterService.onFilterChange.next(
      this.filterService.setDataToFilters(
        this.column.id,
        JSON.stringify(this.checkedWorkflows),
        this.filterService.onFilterChange.getValue(),
      ),
    );
  }

  onSorting(sort: 'asc' | 'desc') {
    let filterData = JSON.stringify(['workflows.name', sort]);
    if (this.sorted && this.sorted.type == sort) filterData = null;
    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(
        'order_by_workflow',
        filterData,
        this.filterService.onFilterChange.getValue(),
      ),
    );
    this.initFilter();
  }

  private initFilter() {
    if (this.inboxService.inboxFilter.order_by_workflow) {
      const orderByWorkflow = JSON.parse(this.inboxService.inboxFilter.order_by_workflow.toString());
      if (orderByWorkflow) {
        this.sorted = { type: orderByWorkflow[1] };
      }
    }
  }
}
