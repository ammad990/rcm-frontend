import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FilterItem, FilterService } from '../filter.service';
import { CustomFilterObject, FilterObject } from '../models';
import { CommonFunctionsService } from '../../../@core/mock/common-functions.service';
import { ActivatedRoute, Router } from '@angular/router';
import { StorageService } from '../../../@core/utils/storage.service';
import { NbToastrService } from '@nebular/theme';
import { Location } from '@angular/common';
import { ArDetailsService } from '../../../@core/mock/ar-details.service';
import { ColorObject } from '../../color-label/model';
import { SaveFilterComponent } from '../save-filter/save-filter.component';
import { AuthService } from '../../../@core/services/auth.service';
import { ARAgingStorageEnum, ArDetails } from '../../../@core/data/ar-details';
import { TableFilterService } from '../../../pages/inbox/list/table-filter.service';
import { InboxData, InboxStorageEnum } from '../../../@core/data/inbox';
import { CustomFilterService } from '../custom-filter/custom-filter.service';

@Component({
  standalone: false,
  selector: 'ngx-filter-menu',
  templateUrl: './filter-menu.component.html',
  styleUrls: ['./filter-menu.component.scss'],
})
export class FilterMenuComponent implements OnInit {
  @Input() loader: boolean = false;
  @Input() filterType: string;
  @Input() colorList: Array<ColorObject> = [];
  @Input() workflows: Array<{ id: number; name: string; attached_to: string }> = [];
  @Input() workflow: { id: number; name: string; attached_to: string } = null;
  @Output() onSelectFilter: EventEmitter<FilterObject> = new EventEmitter<FilterObject>();
  @Output() onClearFilter: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCustomFilterApply: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('saveFilter') saveFilter: SaveFilterComponent;
  isOpen: boolean = false;
  isSaveFilterOpen: boolean = false;
  public filters: FilterObject[];
  @Output() onFilterLoaded: EventEmitter<any> = new EventEmitter<any>();
  public loaderShareFilterView: boolean = false;
  public statusFilterTitle = {
    clear:
      'This will clear all the column filters, to show you all Tasks, in all statuses, ' +
      'for all users, for all of history. (May take a second to load.)',
  };
  inboxColumnStorageKey: string = '';
  tooltipText: string = '';
  filterTooltipText: string = '';
  cfToolTipContentInbox: string = `A custom filter is currently applied. So you're only viewing AR amounts from some payers.\n
  Click 'Clear all filters' to clear the custom filter`;
  cfToolTipContentAR: string = `A custom filter is currently applied. Click 'Clear all filters' to clear the custom filter.`;
  @Input() openCustomFilterOverlay: boolean;

  constructor(
    private filterService: FilterService,
    private commonService: CommonFunctionsService,
    private toastrService: NbToastrService,
    private route: ActivatedRoute,
    private _router: Router,
    private arDetailsService: ArDetailsService,
    private location: Location,
    private authService: AuthService,
    private arService: ArDetails,
    public tableFilterService: TableFilterService,
    private inboxService: InboxData,
    private customFilterService: CustomFilterService,
  ) {}

  ngOnInit(): void {
    const type = 'type=' + this.filterType;
    this.filterService
      .getFilters(type)
      .toPromise()
      .then(data => {
        this.filters = data;
        this.presetFilterByQueryString();
      });
    this.tooltipText = `Get a link to this filtered view of the ${
      this.filterType == 'ar-aging' ? 'AR Aging' : 'Task Inbox'
    }`;

    if (this.openCustomFilterOverlay) {
      this.toggleFilterMenu();
    }
  }

  openFilterView(saveTrigger) {
    this.saveFilter.toggleFilterMenu(saveTrigger);
  }

  toggleFilterMenu() {
    this.isOpen = !this.isOpen;
  }

  onBackDropClick() {
    this.isOpen = false;
  }

  onSaveFilterDropClick() {
    this.isSaveFilterOpen = false;
  }

  onSaveFilter($event) {
    this.filters.push($event);
    this.filters = this.filters.sort((a, b) => a.title.localeCompare(b.title));
    this.arDetailsService.setCustomFilterMeta({ id: $event.id, title: $event.title });
  }

  onDeleteFilter(filter: FilterObject) {
    this.filters.splice(this.filters.indexOf(filter), 1);
    const applyiedFilter = this.arDetailsService.getCustomFilterMeta();
    if (filter?.id == applyiedFilter?.id) {
      this.arDetailsService.setCustomFilterMeta(null);
    }
  }

  selectFilter(filter: FilterObject, emitFilterLoad: boolean = false) {
    let data = this.commonService.isJSON(filter.data) ? JSON.parse(filter.data) : filter.data;
    filter.sortOrders = filter.sortOrders ?? [];
    filter.customFilter = filter.customFilter ?? null;
    filter.columnSetting = filter.columnSetting ?? null;
    if (data.hasOwnProperty('filters')) {
      filter.data = data.filters;
    }

    if (data.hasOwnProperty('sortOrders')) {
      filter.sortOrders = data.sortOrders;
    }

    if (data.hasOwnProperty('customFilter') && filter.type === 'ar-aging') {
      filter.customFilter = JSON.parse(data.customFilter);
    }
    if (data.hasOwnProperty('customFilter') && filter.type === 'inbox') {
      filter.customInboxFilter = data.customFilter;
    }
    if (data.hasOwnProperty('columnSetting')) {
      filter.columnSetting = this.commonService.isJSON(data.columnSetting)
        ? JSON.parse(data.columnSetting)
        : data.columnSetting;
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS, filter.columnSetting);
    }

    if (filter.type == 'ar-aging') {
      data = this.commonService.isJSON(filter.data) ? JSON.parse(filter.data) : filter.data;
      filter = { ...filter, data };
      this.arDetailsService.setCustomFilter(filter.customFilter);
      this.arDetailsService.setCustomFilterMeta({ id: filter.id, title: filter.title });
      this.getTooltip();
      this.arDetailsService.setSortingOrders(filter.sortOrders);
      this.filterService.filterChange.next(filter);
      this.onSelectFilter.emit(filter);
      this.onBackDropClick();
      if (emitFilterLoad) {
        setTimeout(() => {
          this.onFilterLoaded.emit({});
        }, 1000);
      }
    } else if (filter.type == 'inbox') {
      data = JSON.parse(filter.data);
      filter = { ...filter, data };
      if (typeof filter.sortOrders != 'undefined' && typeof filter.sortOrders == 'string') {
        const currentUser = this.commonService.currentUser;
        this.inboxColumnStorageKey = `inboxColumnSetting2-${currentUser.id}-${currentUser.company.external_id}`;
        StorageService.setItem(this.inboxColumnStorageKey, filter.data, true);
        this.inboxService.saveStorageKeyByName(InboxStorageEnum.SORT_SETTINGS, filter.sortOrders);

        const sortOrdersArray = JSON.parse(filter.sortOrders);
        if (typeof filter.customInboxFilter != 'undefined') {
          const customFilterArray = JSON.parse(filter.customInboxFilter);
          const formattedCustomFilter = customFilterArray.map(filterData => ({
            ...filterData,
            filter: filterData.filter === 'payer_desc' ? 'payer_name' : filterData.filter, // Rename key
            value: JSON.stringify(filterData.value),
          }));

          formattedCustomFilter.forEach(newFilter => {
            const existingFilter = sortOrdersArray.find(f => f.filter === newFilter.filter);
            if (existingFilter) {
              existingFilter.value = newFilter.value;
            } else {
              sortOrdersArray.push(newFilter);
            }
          });

          this.tableFilterService.onFilterChange.next(sortOrdersArray);
        } else {
          this.tableFilterService.onFilterChange.next(sortOrdersArray);
        }
        this.onBackDropClick();
        if (this.inboxService.filterId != '') {
          this.inboxService.cachedUrl = null;
          this.inboxService.getInboxTableData();
          this.inboxService.filterId = '';
          this.inboxService.cachedUrl = 'temporary';
        }
        if (typeof filter.customInboxFilter != 'undefined') {
          this.inboxService.saveStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS, JSON.parse(filter.customInboxFilter));
        }
      }
    }
  }

  btnClearAllFilter($event) {
    this.arDetailsService.setCustomFilter(null);
    this.arDetailsService.setCustomFilterMeta(null);
    this.filterService.filterChange.next(null);
    this.customFilterService.customFilterDelete.next({ id: 0 });
    this.onClearFilter.emit($event);
    this.isOpen = false;
    StorageService.removeItem('admit_date');
    StorageService.removeItem('discharge_date');
  }

  btnOnShareFilterView($event) {
    $event.preventDefault();
    this.loaderShareFilterView = true;
    let sortData: any = JSON.stringify([]);
    let sortOrder: Array<string> = [];
    let customFilter: any = null;
    let dataArray: any = JSON.stringify([]);
    let columnSetting: any = null;
    switch (this.filterType) {
      case 'ar-aging':
        sortData = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
        sortOrder = this.arService.getSortingOrders();
        customFilter = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.CUSTOM_FILTERS);
        columnSetting = this.arService.getStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS);
        dataArray = JSON.stringify({
          filters: JSON.stringify(sortData),
          sortOrders: sortOrder,
          customFilter: JSON.stringify(customFilter),
          columnSetting: columnSetting,
        });
        break;
      case 'inbox':
        const currentUser = this.commonService.currentUser;
        this.inboxColumnStorageKey = `inboxColumnSetting2-${currentUser.id}-${currentUser.company.external_id}`;
        sortData = StorageService.getItem(this.inboxColumnStorageKey, true);
        sortOrder = this.inboxService.getStorageKeyByName(InboxStorageEnum.SORT_SETTINGS);
        customFilter = this.inboxService.getStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS);
        dataArray = JSON.stringify({
          filters: JSON.stringify(sortData),
          sortOrders: JSON.stringify(sortOrder),
          customFilter: JSON.stringify(customFilter),
        });
        break;
    }
    const data = {
      title: Math.random().toString(36).substring(2, 12),
      data: dataArray,
      availability: 'temporary',
      type: this.filterType,
    };
    const successMessage = `The recipient will be able to see the same ${
      this.filterType == 'ar-aging' ? 'AR Aging' : 'Task Inbox'
    } view as you can`;
    this.filterService
      .saveFilter(data)
      .toPromise()
      .then(res => {
        if (navigator.clipboard) {
          navigator.clipboard
            .writeText(this.filterService.getUrlToCopy(res.uuid, this.filterType))
            .then(() => {
              this.toastrService.success(
                'Paste the link to this view in an email or chat message.' +
                  successMessage +
                  '(if they have the same access permissions).',
                'Link copied to your clipboard !',
              );
            })
            .catch(() => {
              this.toastrService.danger('Failed to copy - try again', 'Error');
            });
        } else {
          this.toastrService.danger('Failed to copy - try again', 'Error');
        }
      })
      .catch(err => {
        this.toastrService.danger(err.error.message, 'Error');
      })
      .finally(() => {
        this.loaderShareFilterView = false;
      });
  }

  private presetFilterByQueryString() {
    if (!this.route.snapshot.queryParams.filter) return;
    const filter = this.filters.find(el => el.uuid === this.route.snapshot.queryParams.filter);
    if (filter) {
      this.selectFilter(filter, true);
      this.filterService.redirectToBaseUrl(this.filterType);
    } else {
      const filterCompanyExternalID = this.route.snapshot.queryParams.company_id;
      const currentUserExternalId = this.commonService.currentUser.company.external_id;
      const allCompanies = [
        ...this.commonService.currentUser.parent_users_companies,
        ...this.commonService.currentUser.child_users_companies,
      ];
      if (filterCompanyExternalID == currentUserExternalId) {
        this.filterService
          .getFilterById(this.route.snapshot.queryParams.filter)
          .toPromise()
          .then(res => {
            this.selectFilter(res, true);
          })
          .catch(error => {
            this.toastrService.danger(
              'The link to this view of the AR Aging has expired. ' +
                '(It`s more than a year old). \n Please ask the sender to re-share their view with you.',
              'Oops!',
            );
          })
          .finally(() => {});
      } else if (allCompanies.find(com => com.external_id == filterCompanyExternalID)) {
        this.switchCompany(
          allCompanies.find(com => com.external_id == filterCompanyExternalID),
          this._router.url,
        );
      }
    }
  }

  public isCustomFiltered() {
    const customFilterApplied =
      this.filterType === 'inbox'
        ? this.inboxService.getInboxCustomFilter()
        : this.filterType === 'ar-aging' && this.arDetailsService.getCustomFilter();

    if (customFilterApplied) {
      this.filterTooltipText = this.filterType === 'inbox' ? this.cfToolTipContentInbox : this.cfToolTipContentAR;
      return true;
    }
    return false;
  }
  public getFilterName() {
    return this.arDetailsService.getCustomFilterMeta();
  }
  public getTooltip() {
    const tooltip = this.getFilterName();
    let text = this.isCustomFiltered() ? this.cfToolTipContentInbox : '';
    if (tooltip && this.filterType == 'ar-aging') {
      text = this.isCustomFiltered()
        ? `The ${tooltip?.title} custom filter is currently applied\nClick 'Filter > Clear all filters' to clear this custom filter.`
        : '';
    }
    return text;
  }

  onApplyCustomFilter($event: CustomFilterObject[]) {
    this.filterService.filterChange.next(null);
    this.onCustomFilterApply.emit($event);
    this.onBackDropClick();
  }

  private switchCompany(
    company: { external_id: number | string; name: string; website: string },
    redirect_url: string,
  ) {
    const previousUser = StorageService.getItem('ARP-user');
    this.authService.loginCompany(company.name).then(res => {
      const currentToken = JSON.parse(StorageService.getItem('auth_app_token'));
      currentToken.value = res.token;
      StorageService.removeItem('inboxSortId');
      StorageService.removeItem('inboxColumnSetting5');
      StorageService.removeItem('rWColumnSettings2');
      StorageService.setItem('ARP-user', previousUser);
      const redirectUrl = `/change-company?company-token=${btoa(JSON.stringify(currentToken))}&user-token=${btoa(
        JSON.stringify(res),
      )}&redirect_url=${encodeURIComponent(redirect_url)}`;
      window.location.replace(redirectUrl);
    });
  }

  onClearTaskInboxFilter($event: any) {
    this.inboxService.cachedUrl = null;
    this.inboxService.filterId = '';
    this.commonService.hideTooltip();
    this.isOpen = false;
    const regex = /^order_by.*/;
    const newFilter = this.tableFilterService.onFilterChange.getValue().filter((el, index) => {
      if (el.filter == 'amount_filter') {
        el.value = '[]';
      } else if (!regex.test(el.filter)) {
        el.value = null;
      }
      return el;
    });
    this.inboxService.saveStorageKeyByName(InboxStorageEnum.SORT_SETTINGS, JSON.stringify(newFilter));
    this.tableFilterService.onFilterChange.next(newFilter);
    this.inboxService.resetInboxFilter();
    this.inboxService.deleteStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS);
    this.onClearFilter.emit($event);
  }

  onFilterTaskItems($event) {
    this.isOpen = $event;
  }

  onApplyInboxCustomFilter($event) {
    if ($event) {
      const filters = this.tableFilterService.onFilterChange.getValue();
      const customFilters = this.inboxService.getStorageKeyByName(InboxStorageEnum.CUSTOM_FILTERS);
      const formattedCustomFilter = customFilters.map(filterData => ({
        ...filterData,
        filter: filterData.filter === 'payer_desc' ? 'payer_name' : filterData.filter,
        value: JSON.stringify(filterData.value),
      }));

      formattedCustomFilter.forEach(newFilter => {
        const existingFilter = filters.find(f => f.filter === newFilter.filter);
        if (existingFilter) {
          existingFilter.value = newFilter.value;
        } else {
          filters.push(newFilter);
        }
      });
      this.tableFilterService.onFilterChange.next(filters);
      this.onBackDropClick();
    }
  }
}
