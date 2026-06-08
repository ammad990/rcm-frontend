import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'angular2-smart-table';
import { UntypedFormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { FilterItem, TableFilterService } from '../../table-filter.service';
import { InboxData } from '../../../../../@core/data/inbox';
import { Router } from '@angular/router';
import { CommonFunctions } from '../../../../../@core/data/common';
import { ChoiceFilterElement, SortingElement } from '../../../../../exportComponents/column-filter/models';
import { Subscription } from 'rxjs';
import { InboxTableService } from '../../../../../@core/mock/inbox-table.service';
import { StorageService } from '../../../../../@core/utils/storage.service';
@Component({
  standalone: false,
  selector: 'ngx-inbox-filter-text',
  templateUrl: './inbox-filter-text.component.html',
  styleUrls: ['./inbox-filter-text.component.scss'],
})
export class InboxFilterTextComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  private subscriptions$ = new Subscription();
  inputControl = new UntypedFormControl();
  showSortIcon = false;
  sorted: any = null;
  sortingElements: Array<SortingElement> = [
    { type: 'asc', title: 'Sort A to Z', icon: 'arrow-upward-outline' },
    { type: 'desc', title: 'Sort Z to A', icon: 'arrow-downward-outline' },
  ];
  choiceElements: ChoiceFilterElement[] = [];
  public showTextSearch: boolean = true;
  public checkedChoiceElements: any;
  isResident: boolean = false;
  filterText: string;
  constructor(
    private filterService: TableFilterService,
    private inboxService: InboxData,
    private route: Router,
    private commonFunctions: CommonFunctions,
    private inboxTableService: InboxTableService,
  ) {
    super();
  }
  reloadFilters(association?, isReload = false) {
    const filters = this.filterService.onFilterChange.getValue();
    const isFacilityOrResidentAssociation =
      this.column.id === 'facility' && (association === 'facility' || association !== 'facility');

    if (isReload) {
      if (association === 'facility' && this.column.id === 'facility') {
        this.initFacilityColumn(filters);
      }
      if (isFacilityOrResidentAssociation) {
        [this.initTaskNameColumn, this.initOwnerColumn, this.initAssociationColumn].forEach(fn =>
          fn.call(this, filters),
        );
      }
    }
  }
  ngOnInit() {
    this.subscriptions$.add(
      this.inboxTableService.filterReload$.subscribe(({ association, isReload }) => {
        this.reloadFilters(association, isReload);
      }),
    );
    this.initFilter();

    this.filterText = this.column.title;
    if (this.column.id === 'association') {
      this.filterText = '';
    }

    const filters = this.filterService.onFilterChange.getValue();
    if (this.column.id === 'createdby') {
      this.initCreatedByColumn(filters);
    }
    if (this.column.id === 'owner') {
      this.initOwnerColumn(filters);
    }
    if (this.column.id === 'association') {
      this.initAssociationColumn(filters);
    }
    if (this.column.id === 'resident') {
      if (this.route.url.includes('residents') && this.route.url.includes('id')) {
        this.column.isFilterable = false;
        return;
      }
      this.isResident = true;
      this.showSortIcon = true;
      const resident = filters.find(i => i.filter === 'resident');
      this.inputControl.setValue(
        this.route.url.includes('residents')
          ? resident
            ? resident.value
            : ''
          : this.inboxService.inboxFilter.resident,
      );
    }
    if (this.column.id === 'facility') {
      this.initFacilityColumn(filters);
    }
    if (this.column.id === 'detail') {
      this.initDetailColumn(filters);
    }
    if (this.column.id === 'description') {
      this.showSortIcon = true;
      const description = filters.find(i => i.filter === 'description');
      this.inputControl.setValue(
        this.route.url.includes('residents')
          ? description
            ? description.value
            : ''
          : this.inboxService.inboxFilter.description,
      );
    }
    if (this.column.id === 'task') {
      this.initTaskNameColumn(filters);
    }
    if (this.column.id === 'workflow') {
      this.showSortIcon = true;
      const workflow = filters.find(i => i.filter === 'workflow');
      this.inputControl.setValue(
        this.route.url.includes('residents')
          ? workflow
            ? workflow.value
            : ''
          : this.inboxService.inboxFilter.workflow,
      );
    }
    this.subscriptions$.add(
      this.inputControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(1000)).subscribe((value: string) => {
        this.filterService.onFilterChange.next(
          this.filterService.setDataToFilters(
            this.column.id,
            this.inputControl.value?.toString().trim(),
            this.filterService.onFilterChange.getValue(),
          ),
        );
      }),
    );
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.query) {
      this.inputControl.setValue(this.query);
    }
  }

  toggleShowPassword() {
    this.inputControl.setValue('');
  }

  initFilter() {
    this.sorted = null;
    if (this.column.id == 'facility' && this.inboxService.inboxFilter.order_by_facility) {
      const orderByFacility = JSON.parse(this.inboxService.inboxFilter.order_by_facility.toString());
      if (orderByFacility) {
        this.sorted = { type: orderByFacility[1] };
      }
    }

    if (this.column.id == 'resident' && this.inboxService.inboxFilter.order_by_resident) {
      const orderByResident = JSON.parse(this.inboxService.inboxFilter.order_by_resident.toString());
      if (orderByResident) {
        this.sorted = { type: orderByResident[1] };
      }
    }

    if (this.column.id == 'owner' && this.inboxService.inboxFilter.order_by_owner) {
      const orderByOwner = JSON.parse(this.inboxService.inboxFilter.order_by_owner.toString());
      if (orderByOwner) {
        this.sorted = { type: orderByOwner[1] };
      }
    }

    if (this.column.id == 'description' && this.inboxService.inboxFilter.order_by_description) {
      const orderByDescription = JSON.parse(this.inboxService.inboxFilter.order_by_description.toString());
      if (orderByDescription) {
        this.sorted = { type: orderByDescription[1] };
      }
    }

    if (this.column.id == 'detail' && this.inboxService.inboxFilter.order_by_detail) {
      const orderByDetail = JSON.parse(this.inboxService.inboxFilter.order_by_detail.toString());
      if (orderByDetail) {
        this.sorted = { type: orderByDetail[1] };
      }
    }

    if (this.column.id == 'task' && this.inboxService.inboxFilter.order_by_task) {
      const orderByTask = JSON.parse(this.inboxService.inboxFilter.order_by_task.toString());
      if (orderByTask) {
        this.sorted = { type: orderByTask[1] };
      }
    }

    if (this.column.id == 'createdby' && this.inboxService.inboxFilter.order_by_created_by) {
      const orderByCreatedBy = JSON.parse(this.inboxService.inboxFilter.order_by_created_by);
      if (orderByCreatedBy) {
        this.sorted = { type: orderByCreatedBy[1] };
      }
    }

    if (this.column.id == 'association' && this.inboxService.inboxFilter.order_by_association) {
      const orderByAssociation = JSON.parse(this.inboxService.inboxFilter.order_by_association);
      if (orderByAssociation) {
        this.sorted = { type: orderByAssociation[1] };
      }
    }
  }

  onSortSet(sort: 'asc' | 'desc') {
    let filter_data;
    let filter_key;
    switch (this.column.id) {
      case 'facility':
        filter_key = 'order_by_facility';
        filter_data = JSON.stringify(['facilities.name', sort]);
        break;
      case 'resident':
        filter_key = 'order_by_resident';
        filter_data = JSON.stringify(['residents.first_name', sort]);
        break;
      case 'owner':
        filter_key = 'order_by_owner';
        filter_data = JSON.stringify(['owners.first_name', sort]);
        break;
      case 'description':
        filter_key = 'order_by_description';
        filter_data = JSON.stringify(['tasks.description', sort]);
        break;
      case 'detail':
        filter_key = 'order_by_detail';
        filter_data = JSON.stringify(['workflows.description', sort]);
        break;
      case 'task':
        filter_key = 'order_by_task';
        filter_data = JSON.stringify(['tasks.name', sort]);
        break;
      case 'createdby':
        filter_key = 'order_by_created_by';
        filter_data = JSON.stringify(['creators.first_name', sort]);
        break;
      case 'association':
        filter_key = 'order_by_association';
        filter_data = JSON.stringify(['tasks.association', sort]);
        break;
      default:
        filter_data = null;
        filter_key = null;
        break;
    }
    if (this.sorted && this.sorted.type == sort) filter_data = null;
    filter_data != null
      ? this.inboxService.addSortingOrder(filter_key)
      : this.inboxService.deleteSortingOrder(filter_key);
    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(filter_key, filter_data, this.filterService.onFilterChange.getValue()),
    );
    this.initFilter();
  }

  onSelectionChange($event: any) {
    switch (this.column.id) {
      case 'facility':
        this.filterService.onFilterChange.next(
          this.commonFunctions.setDataToFilters(
            'facilities',
            JSON.stringify($event),
            this.filterService.onFilterChange.getValue(),
          ),
        );
        break;
      case 'createdby':
        this.filterService.onFilterChange.next(
          this.commonFunctions.setDataToFilters(
            'created_by_in',
            JSON.stringify($event),
            this.filterService.onFilterChange.getValue(),
          ),
        );
        break;
      case 'task':
        this.taskFilter($event);
        break;
      case 'owner':
        this.filterService.onFilterChange.next(
          this.commonFunctions.setDataToFilters(
            'owner_in',
            JSON.stringify($event),
            this.filterService.onFilterChange.getValue(),
          ),
        );
        break;
      case 'detail':
        this.detailFilter($event);
        break;
      case 'association':
        this.filterService.onFilterChange.next(
          this.commonFunctions.setDataToFilters(
            'association_in',
            JSON.stringify($event),
            this.filterService.onFilterChange.getValue(),
          ),
        );
        break;
    }
  }

  public initFacilityColumn(filters: Array<FilterItem>) {
    this.showSortIcon = true;
    this.showTextSearch = false;
    if (this.route.url.includes('residents') && this.route.url.includes('id')) {
      return;
    }
    const resident = filters.find(i => i.filter === 'facilities');
    this.inputControl.setValue(
      this.route.url.includes('residents') ? (resident ? resident.value : '') : this.inboxService.inboxFilter.facility,
    );
    this.inboxService
      .getInboxFilter('facilities', filters)
      .then(res => {
        this.choiceElements = res;
      })
      .finally(() => {
        this.checkedChoiceElements = resident ? JSON.parse(resident.value) : null;
      });
  }
  private initCreatedByColumn(filters: Array<FilterItem>) {
    this.showSortIcon = true;
    this.showTextSearch = false;
    if (this.route.url.includes('residents') && this.route.url.includes('id')) {
      return;
    }
    const createdby = filters.find(i => i.filter === 'createdby');
    this.inputControl.setValue(
      this.route.url.includes('residents')
        ? createdby
          ? createdby.value
          : ''
        : this.inboxService.inboxFilter.createdby,
    );
    this.inboxService
      .getInboxFilter('created_by', filters)
      .then(res => {
        this.choiceElements = res;
      })
      .finally(() => {
        const checkedCreatedBy = filters.find(i => i.filter === 'created_by_in');
        this.checkedChoiceElements = checkedCreatedBy ? JSON.parse(checkedCreatedBy.value) : null;
      });
  }
  private initTaskNameColumn(filters: Array<FilterItem>) {
    this.showSortIcon = true;
    this.showTextSearch = false;
    if (this.route.url.includes('residents') && this.route.url.includes('id')) {
      return;
    }
    const task = filters.find(i => i.filter === 'task');
    this.inputControl.setValue(
      this.route.url.includes('residents') ? (task ? task.value : '') : this.inboxService.inboxFilter.task,
    );
    this.inboxService
      .getInboxFilter('task_names', filters)
      .then(res => {
        this.choiceElements = res.map(el => ({
          id: el,
          code: el,
          name: el,
          toShow: el,
        }));
      })
      .finally(() => {
        const checkedTaskName = filters.find(i => i.filter === 'task_in');
        const checkedNotTaskName = filters.find(i => i.filter === 'task_not_in');
        if (checkedNotTaskName && checkedNotTaskName.value && JSON.parse(checkedNotTaskName.value).length > 0) {
          const checkedNotIn = JSON.parse(checkedNotTaskName.value);
          if (checkedNotIn) {
            this.checkedChoiceElements = this.choiceElements
              .filter(el => !checkedNotIn.includes(el.id))
              .map(el => el.id);
          }
        } else {
          this.checkedChoiceElements = checkedTaskName ? JSON.parse(checkedTaskName.value) : null;
        }
      });
  }
  private initDetailColumn(filters: Array<FilterItem>) {
    this.showSortIcon = true;
    this.showTextSearch = false;
    if (this.route.url.includes('residents') && this.route.url.includes('id')) {
      return;
    }
    const detail = filters.find(i => i.filter === 'detail');
    this.inputControl.setValue(
      this.route.url.includes('residents') ? (detail ? detail.value : '') : this.inboxService.inboxFilter.detail,
    );
    this.inboxService
      .getInboxFilter('detail-filter', filters)
      .then(res => {
        this.choiceElements = res.map(el => ({
          id: el.id,
          code: el.code,
          name: el.name,
          toShow: el.toShow,
        }));
      })
      .finally(() => {
        const checkedDetailName = filters.find(i => i.filter === 'detail_in');
        const checkedNotDetailName = filters.find(i => i.filter === 'detail_not_in');
        if (checkedNotDetailName && checkedNotDetailName.value && JSON.parse(checkedNotDetailName.value).length > 0) {
          const checkedNotIn = JSON.parse(checkedNotDetailName.value);
          if (checkedNotIn) {
            this.checkedChoiceElements = this.choiceElements
              .filter(el => !checkedNotIn.includes(el.id))
              .map(el => el.id);
          }
        } else {
          this.checkedChoiceElements = checkedDetailName ? JSON.parse(checkedDetailName.value) : null;
        }
      });
  }

  private initOwnerColumn(filters: Array<FilterItem>) {
    this.showSortIcon = true;
    this.showTextSearch = false;
    if (this.route.url.includes('residents') && this.route.url.includes('id')) {
      return;
    }
    const owner = filters.find(i => i.filter === 'owner_in');
    this.inputControl.setValue(
      this.route.url.includes('residents') ? (owner ? owner.value : '') : this.inboxService.inboxFilter.owner,
    );
    this.inboxService
      .getInboxFilter('owners', filters)
      .then(res => {
        this.choiceElements = res;
      })
      .finally(() => {
        this.checkedChoiceElements = owner ? JSON.parse(owner.value) : null;
      });
  }

  private initAssociationColumn(filters: Array<FilterItem>) {
    this.showSortIcon = true;
    this.showTextSearch = false;
    if (this.route.url.includes('residents') && this.route.url.includes('id')) {
      return;
    }
    const association = filters.find(i => i.filter === 'association_in');
    this.inputControl.setValue(
      this.route.url.includes('residents')
        ? association
          ? association.value
          : ''
        : this.inboxService.inboxFilter.association,
    );
    this.inboxService
      .getInboxFilter('association', filters)
      .then(res => {
        this.choiceElements = res;
      })
      .finally(() => {
        this.checkedChoiceElements = association ? JSON.parse(association.value) : null;
      });
  }

  private taskFilter($event: any) {
    const totalChecked = this.choiceElements.filter(el => el.isChecked);
    const totalUnchecked = this.choiceElements.filter(el => !el.isChecked);
    let filterKey: string = 'task_in';
    if (totalUnchecked.length < totalChecked.length) {
      this.commonFunctions.setDataToFilters(
        'task_in',
        JSON.stringify([]),
        this.filterService.onFilterChange.getValue(),
      );
      filterKey = 'task_not_in';
    } else {
      this.commonFunctions.setDataToFilters(
        'task_not_in',
        JSON.stringify([]),
        this.filterService.onFilterChange.getValue(),
      );
      filterKey = 'task_in';
    }
    const filterData =
      totalUnchecked.length < totalChecked.length ? totalUnchecked.map(el => el.name) : totalChecked.map(el => el.name);

    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(
        filterKey,
        JSON.stringify(filterData),
        this.filterService.onFilterChange.getValue(),
      ),
    );
  }
  private detailFilter($event: any) {
    const totalChecked = this.choiceElements.filter(el => el.isChecked);
    const totalUnchecked = this.choiceElements.filter(el => !el.isChecked);
    let filterKey: string = 'detail_in';
    if (totalUnchecked.length < totalChecked.length) {
      this.commonFunctions.setDataToFilters(
        'detail_in',
        JSON.stringify([]),
        this.filterService.onFilterChange.getValue(),
      );
      filterKey = 'detail_not_in';
    } else {
      this.commonFunctions.setDataToFilters(
        'detail_not_in',
        JSON.stringify([]),
        this.filterService.onFilterChange.getValue(),
      );
      filterKey = 'detail_in';
    }
    const filterData =
      totalUnchecked.length < totalChecked.length ? totalUnchecked.map(el => el.id) : totalChecked.map(el => el.id);
    this.filterService.onFilterChange.next(
      this.commonFunctions.setDataToFilters(
        filterKey,
        JSON.stringify(filterData),
        this.filterService.onFilterChange.getValue(),
      ),
    );
  }
  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }
}
