import {
  Component,
  ComponentFactoryResolver,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { ImportData } from '../../../@core/data/import';
import { CommonFunctions } from '../../../@core/data/common';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { UntypedFormControl } from '@angular/forms';
import { ConnectionPositionPair } from '@angular/cdk/overlay';
import { ChoiceFilterElement } from '../../../exportComponents/column-filter/models';
import { SaveFilterComponent } from '../../../exportComponents/filter-menu/save-filter/save-filter.component';
import { SavedFiltersComponent } from '../../../exportComponents/filter-menu/saved-filters/saved-filters.component';
import { FilterService } from '../../../exportComponents/filter-menu/filter.service';
import { FilterObject } from '../../../exportComponents/filter-menu/models';
import { StorageService } from '../../../@core/utils/storage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-dashboard-filters',
  templateUrl: './dashboard-filters.component.html',
  styleUrls: ['./dashboard-filters.component.scss'],
})
export class DashboardFiltersComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  constructor(
    public importService: ImportData,
    public commonService: CommonFunctions,
    public dialogService: NbDialogService,
    private resolver: ComponentFactoryResolver,
    private filterService: FilterService,
    private toastrService: NbToastrService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}
  @Input() facilityList;
  showFilters: boolean = false;
  inputControl = new UntypedFormControl();
  @Output() toggleFilterViewEmitter = new EventEmitter();
  @Output() onSelectedSubFilters = new EventEmitter();
  @Input() choiceElementsPayerType: ChoiceFilterElement[] = [];
  @Input() choiceElementsPayerName: ChoiceFilterElement[] = [];
  overlayStates = [false, false, false];
  public filters: FilterObject[];
  public positions: ConnectionPositionPair[] = [
    {
      originX: 'center',
      originY: 'bottom',
      overlayX: 'center',
      overlayY: 'top',
    },
  ];

  public selectedChoicesFacility: Array<string | number> = [];
  public selectedChoicesPayerType: Array<string | number> = [];
  public selectedChoicesPayerName: Array<string | number> = [];
  @ViewChild('saveInput') saveInput: ElementRef;
  @ViewChild('overlayTemplate') overlayTemplate: TemplateRef<any>;
  disableClearFilterBtnFacility: boolean = true;
  disableClearFilterBtnPayerType: boolean = true;
  disableClearFilterBtnPayerName: boolean = true;
  dashboardStorageName: string = 'dashboardFilters';
  dashboardFiltersInStorage;
  isComponentLoaded = false;
  public loaderShareFilterView: boolean = false;
  filterType = 'dashboard';
  resetFilter: boolean = false;
  @Input() glCodes: string[] = [];
  autoFilter: boolean = true;
  ngOnInit(): void {
    this.getDashboardFilters();
    this.loadFilters();
    const sharedFilter = this.route.snapshot.queryParams.filter;
    if (sharedFilter != null) {
      setTimeout(() => {
        this.router.navigate(['.'], { relativeTo: this.route, queryParams: {} });
      }, 2500);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  toggleFilterView() {
    this.toggleFilterViewEmitter.emit();
  }

  togglePopoverOpen(index: number) {
    this.overlayStates[index] = !this.overlayStates[index];
  }
  onBackDropClick(index: number) {
    this.overlayStates[index] = !this.overlayStates[index];
  }

  initFilterComponent() {
    setTimeout(_ => {
      this.loadComponent();
    });
  }

  @ViewChild('dasbhoardFilterContainer', { read: ViewContainerRef }) dasbhoardFilterContainer: ViewContainerRef;

  private loadComponent() {
    const column = document.getElementsByClassName('filter-container');
    if (!column || column.length === 0) return;

    const factory = this.resolver.resolveComponentFactory(SaveFilterComponent);
    const componentRef = this.dasbhoardFilterContainer.createComponent(factory);
    componentRef.instance.filterType = 'dashboard';
    this.subscriptions$.add(
      componentRef.instance.onSave.subscribe((filter: FilterObject) => {
        if (filter.type == 'dashboard') {
          this.filters.push(filter);
          this.filters = this.filters.sort((a, b) => a.title.localeCompare(b.title));
        }
      }),
    );
    column[0].appendChild(componentRef.location.nativeElement);

    const factorySavedFilter = this.resolver.resolveComponentFactory(SavedFiltersComponent);
    const componentRefSavedFilter = this.dasbhoardFilterContainer.createComponent(factorySavedFilter);
    componentRefSavedFilter.instance.filterType = 'dashboard';
    componentRefSavedFilter.instance.filters = this.filters;
    this.subscriptions$.add(
      componentRefSavedFilter.instance.onSelectFilter.subscribe((filter: FilterObject) => {
        if (filter.type == 'dashboard') {
          const data = JSON.parse(filter.data);
          if (data.hasOwnProperty('filters')) {
            this.selectedChoicesFacility = [];
            this.selectedChoicesPayerName = [];
            this.selectedChoicesPayerType = [];
            const currentUserId = this.commonService.currentUser.id;
            StorageService.setItem(this.dashboardStorageName + '-' + currentUserId, data.filters);
            this.getDashboardFilters();
            componentRefSavedFilter.instance.popover.hide();
          }
        }
      }),
    );

    this.subscriptions$.add(
      componentRefSavedFilter.instance.onDeleteFilter.subscribe((filter: FilterObject) => {
        if (filter.type == 'dashboard') {
          this.setDefaultDashboardFilter();
          this.filters.splice(this.filters.indexOf(filter), 1);
          this.getDashboardFilters();
        }
      }),
    );

    const savedFilterDiv = document.getElementsByClassName('saved-filter-item')[0];
    if (savedFilterDiv) {
      savedFilterDiv.classList.remove('no-border');
    }

    if (componentRefSavedFilter) {
      this.isComponentLoaded = true;
    }
  }

  loadFilters() {
    this.filterService
      .getFilters('type=dashboard')
      .toPromise()
      .then(data => {
        this.filters = data;
        this.loadFilterByQueryString();
      });
  }

  btnOkEvent(index: number, toggle: boolean = true) {
    if (toggle && index >= 0 && index <= 2) {
      this.togglePopoverOpen(index);
    }
    const currentUserId = this.commonService.currentUser.id;

    if (this.dashboardFiltersInStorage) {
      const updatedFilters = this.dashboardFiltersInStorage.map(setting => {
        if (setting.filter === 'facilities') {
          return { ...setting, value: this.selectedChoicesFacility };
        } else if (setting.filter === 'payer_type') {
          return { ...setting, value: this.selectedChoicesPayerType };
        } else if (setting.filter === 'payer_name') {
          const flattenedArray: Array<string | number> = [];
          this.selectedChoicesPayerName.forEach(val => {
            if (Array.isArray(val)) {
              flattenedArray.push(...val); // Spread inner array elements
            } else {
              flattenedArray.push(val); // Push single values
            }
          });
          return { ...setting, value: flattenedArray };
        }
        return setting;
      });
      StorageService.setItem(this.dashboardStorageName + '-' + currentUserId, JSON.stringify(updatedFilters));
      this.onSelectedSubFilters.emit({
        selectedFacilitySub: this.selectedChoicesFacility,
        selectedPayerNameSub: this.selectedChoicesPayerName,
        selectedPayerTypeSub: this.selectedChoicesPayerType,
      });

      if (index == 0) {
        this.resetFilter = true;
      }
    }
  }

  getDashboardFilters() {
    const currentUserId = this.commonService.currentUser.id;
    const filters = this.getSavedDashboardFilters(currentUserId);
    if (filters) {
      this.dashboardFiltersInStorage = JSON.parse(filters);
    } else {
      this.setDefaultDashboardFilter();
      this.dashboardFiltersInStorage = JSON.parse(this.getSavedDashboardFilters(currentUserId));
    }
    if (this.dashboardFiltersInStorage) {
      const facilityFilter = this.dashboardFiltersInStorage.filter(i => i.filter == 'facilities')[0].value;
      const payerTypeFilter = this.dashboardFiltersInStorage.filter(i => i.filter == 'payer_type')[0].value;
      const payerNameFilter = this.dashboardFiltersInStorage.filter(i => i.filter == 'payer_name')[0].value;
      if (facilityFilter.length > 0) {
        this.selectedChoicesFacility = facilityFilter;
        this.disableClearFilterBtnFacility = false;
      }
      if (payerTypeFilter.length > 0) {
        this.selectedChoicesPayerType = payerTypeFilter;
        this.disableClearFilterBtnPayerType = false;
      }
      if (payerNameFilter.length > 0) {
        this.selectedChoicesPayerName = payerNameFilter;
        this.disableClearFilterBtnPayerName = false;
      }
      this.onSelectedSubFilters.emit({
        selectedFacilitySub: this.selectedChoicesFacility,
        selectedPayerNameSub: this.selectedChoicesPayerName,
        selectedPayerTypeSub: this.selectedChoicesPayerType,
      });
    }
  }
  getSavedDashboardFilters(userId: string) {
    return StorageService.getItem(this.dashboardStorageName + '-' + userId);
  }

  setDefaultDashboardFilter() {
    const currentUserId = this.commonService.currentUser.id;
    const settings = [
      { filter: 'facilities', value: [] },
      { filter: 'payer_type', value: [] },
      { filter: 'payer_name', value: [] },
    ];
    return StorageService.setItem(this.dashboardStorageName + '-' + currentUserId, JSON.stringify(settings));
  }

  btnOnClearFilter(index: number) {
    const filterOptions = [
      { disableBtn: 'disableClearFilterBtnFacility', selectedChoices: 'selectedChoicesFacility' },
      { disableBtn: 'disableClearFilterBtnPayerType', selectedChoices: 'selectedChoicesPayerType' },
      { disableBtn: 'disableClearFilterBtnPayerName', selectedChoices: 'selectedChoicesPayerName' },
    ];

    if (index >= 0 && index < filterOptions.length) {
      const { disableBtn, selectedChoices } = filterOptions[index];
      this[disableBtn] = true;
      this[selectedChoices] = [];
      this.btnOkEvent(index, true);
    }
  }

  btnClearAllFilter($event) {
    $event.preventDefault();
    this.disableClearFilterBtnFacility = true;
    this.selectedChoicesFacility = [];

    this.disableClearFilterBtnPayerType = true;
    this.selectedChoicesPayerType = [];

    this.disableClearFilterBtnPayerName = true;
    this.selectedChoicesPayerName = [];
    this.btnOkEvent(-1, false);
  }

  public onCheckedChoiceFilter($event: Array<string | number>, index: number) {
    const selectedChoices = [
      { property: 'selectedChoicesFacility', clearBtn: 'disableClearFilterBtnFacility' },
      { property: 'selectedChoicesPayerType', clearBtn: 'disableClearFilterBtnPayerType' },
      { property: 'selectedChoicesPayerName', clearBtn: 'disableClearFilterBtnPayerName' },
    ];

    if (index >= 0 && index < selectedChoices.length) {
      const { property, clearBtn } = selectedChoices[index];
      this[property] = $event; // Dynamically assign the property
      this[clearBtn] = $event.length === 0; // Set the clear button state
    }
  }

  btnOnCancel(index: number) {
    this.togglePopoverOpen(index);
  }

  public hasFilter(index: number) {
    const filterConditions = [
      {
        selectedChoices: this.selectedChoicesFacility,
        totalList: this.facilityList,
      },
      {
        selectedChoices: this.selectedChoicesPayerType,
        totalList: this.choiceElementsPayerType,
      },
      {
        selectedChoices: this.selectedChoicesPayerName,
        totalList: this.choiceElementsPayerName,
      },
    ];

    if (index >= 0 && index < filterConditions.length) {
      const { selectedChoices, totalList } = filterConditions[index];
      return selectedChoices?.length > 0 && selectedChoices?.length !== totalList?.length;
    }

    return false;
  }

  btnOnShareFilterView($event) {
    $event.preventDefault();
    this.loaderShareFilterView = true;
    let sortData: any = JSON.stringify([]);
    const dashboardFilterKey = `${this.dashboardStorageName}-${this.commonService.currentUser.id}`;
    sortData = StorageService.getItem(dashboardFilterKey);

    const selectedFilters = {
      facility: this.selectedChoicesFacility || [],
      payerType: this.selectedChoicesPayerType || [],
      payerName: this.selectedChoicesPayerName || [],
    };

    const data = {
      title: Math.random().toString(36).substring(2, 12),
      data: JSON.stringify({
        filters: sortData,
        selectedFilters: selectedFilters,
      }),
      availability: 'temporary',
      type: this.filterType,
    };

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
                  'The recipient will be able to see the same report view as you can ' +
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

  loadFilterByQueryString() {
    if (!this.route.snapshot.queryParams.filter) return;
    const filter = this.filters.find(el => el.uuid === this.route.snapshot.queryParams.filter);
    if (filter) {
      this.setFilters(filter);
    } else {
      const filterCompanyExternalID = this.route.snapshot.queryParams.company_id;
      const currentUserExternalId = this.commonService.currentUser.company.external_id;

      if (filterCompanyExternalID == currentUserExternalId) {
        this.filterService
          .getFilterById(this.route.snapshot.queryParams.filter)
          .toPromise()
          .then(res => {
            this.setFilters(res);
          })
          .catch(error => {
            this.toastrService.danger(
              'The link to this view of the report has expired. ' +
                'Please ask the sender to re-share their view with you.',
              'Oops!',
            );
          })
          .finally(() => {});
      }
    }
  }
  setFilters(filter: FilterObject) {
    if (filter.type == 'dashboard') {
      const data = JSON.parse(filter.data);
      if (data.hasOwnProperty('filters')) {
        const currentUserId = this.commonService.currentUser.id;
        StorageService.setItem(this.dashboardStorageName + '-' + currentUserId, data.filters);
        this.getDashboardFilters();
      }
    }
  }
}
