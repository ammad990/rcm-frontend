import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
  Renderer2,
  HostListener,
  ChangeDetectorRef,
  Input,
  AfterViewInit,
} from '@angular/core';
import {
  ARAgingStorageEnum,
  ArDetails,
  ArDetailsFilter,
  ArDetailsRequest,
  BalanceListItem,
  PaginationData,
} from '../../../@core/data/ar-details';
import { LocalDataSource } from 'angular2-smart-table';
import { CommonFunctions } from '../../../@core/data/common';
import { WorkflowData } from '../../../@core/data/workflow';
import { UntypedFormControl } from '@angular/forms';
import { NbDialogRef, NbDialogService, NbToastrService } from '@nebular/theme';
import { ImportData } from '../../../@core/data/import';
import { ArDetailsTableService } from '../../../@core/mock/ar-details-table.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { InboxData } from '../../../@core/data/inbox';
import { StatusesData } from '../../../@core/data/statuses';
import { ColumnsItem } from '../../../exportComponents/column-settings/column-settings.component';
import { SettingResponse, SettingsData } from '../../../@core/data/settings';
import { ArDetailsListService, ArSettingListI } from './ar-details-list.service';
import { ColorLabelService } from '../../../@core/mock/color-label.service';
import { ColorObject } from '../../../exportComponents/color-label/model';
import { StorageService } from '../../../@core/utils/storage.service';
import { FilterObject } from '../../../exportComponents/filter-menu/models';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { AuthService } from '../../../@core/services/auth.service';
import { NotificationService } from '../../../@core/mock/notification';
import { FilterService } from '../../../exportComponents/filter-menu/filter.service';
import { CompanyService } from '../../../@core/mock/company.service';
import { BulkUpdateColorComponent } from '../../../exportComponents/bulk-update/bulk-update-color/bulk-update-color.component';
import { WorkflowObject } from '../../../exportComponents/bulk-update/bulk-update-workflow/workflow-model';
import * as q from 'jquery';
import { parse, format as formatDate } from 'date-fns';

interface IconFreeze {
  text: string;
  icon: string;
}

@Component({
  standalone: false,
  selector: 'ngx-ar-details-list',
  templateUrl: './ar-details-list.component.html',
  styleUrls: ['./ar-details-list.component.scss'],
})
export class ArDetailsListComponent implements OnInit, OnDestroy, AfterViewInit {
  private subscriptions$ = new Subscription();
  dataNotFound: boolean;
  pageData: ArDetailsRequest;
  source: LocalDataSource = new LocalDataSource();
  toTable;
  workflowList;
  searchControl = new UntypedFormControl();
  chosenBalance: BalanceListItem;
  lastTdCliched: HTMLElement;
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  loading: boolean = true;
  downloadLoading: boolean = false;
  firstLoad: boolean = true;
  reorderColumnCheckOnFirstLoad: boolean = true;
  currentBucket;
  arDetailsColumnSettings: ColumnsItem[]; // data about showed columns of table
  bodyTable;
  Table;
  sortOptions;
  arSortingItemName;
  arSortingItems;
  arTableSorting;
  resident_shown;
  facility_shown;
  payer_desc_shown;
  highlightedNoteId;
  highlightedBucketNoteId;
  fetchDetailCount: number = 0;
  isFreezingColumns = false;
  freezeIcon: IconFreeze;
  columnSelected: any;
  rowSelected: any;
  workflowConfig: string[] = ['1', '2', '3', '4'];
  hiddenBucketCols: any[];
  isBucketSubTotalVisible: boolean = false;
  popoverInit: number[] = [0, 0, 0, 0, 0, 0];
  hasBalanceWorkflow: boolean = true;
  hasBalanceStatus: boolean = true;
  hasBucketeWorkflow: boolean = true;
  hasBucketeStatus: boolean = true;
  balanceNoteChanged: boolean = false;
  bucketNoteChanged: boolean = false;
  taskNoteChanged: boolean = false;
  taskRef: NbDialogRef<any>;
  createTaskRef: NbDialogRef<any>;
  bucketRef: NbDialogRef<any>;
  balanceRef: NbDialogRef<any>;
  isTaskRefOpen: boolean = false;
  isBucketRefOpen: boolean = false;
  isBalanceRefOpen: boolean = false;
  isCreateTaskRefOpen: boolean = false;
  checkPageClose: boolean = false;
  createTaskFormChange: boolean = false;
  workflows: Array<{ id: number; name: string; attached_to: string }> = [];
  public zoomValue: number = 100;
  public tableHeight: string = '100vh';
  public readonly zoomRageValue = {
    max: 150,
    min: 70,
  };
  public readonly freezeIconInfo = {
    enable: {
      text: 'Unpin (unfreeze) the first 3 columns, so they scroll horizontally with the other columns.',
      icon: 'icon-pin-off',
    },
    disable: {
      text: 'Pin (freeze) the first 3 columns, so they’re always visible when scrolling horizontally.  (This will reset your zoom.)',
      icon: 'icon-pin',
    },
  };
  public hideColumns: string[] = [];
  public reportExportNoteTypes: string[] = [];
  public reportExportMaximumNoteDownload: number = 3;
  public reportExportMaximumUserNoteDownload: number = 3;
  public reportExportUser = [];
  public reportExportPositions = [];
  public reportSelectedDateFilter = {
    type: null,
    title: null,
    value_from: '',
    value_to: '',
  };

  initReorder = true;
  scrollTop = () => {
    document.getElementsByTagName('tbody')[0].scrollTop = 0;
    this.loading = true;
  };
  @ViewChild('createEditTask') createEditTask: TemplateRef<any>;

  @ViewChild('editTask') editTaskRef: TemplateRef<any>;
  @ViewChild('backedDialog') backedDialog: TemplateRef<any>;
  @ViewChild('arAgingTableView') arAgingTableView;
  @ViewChild('balanceDetailWindow') balanceDetailWindow: TemplateRef<any>;
  @ViewChild('balanceErrorDialog') balanceErrorDialog: TemplateRef<any>;
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;
  @ViewChild('sortSettings') sortSettings: TemplateRef<any>;
  importData: string;
  statusList;
  public colorList;
  public multiColorBackground: string = '';
  public multiColorLabel: string = '';
  disabledText: string = 'You currently don’t have permission to edit the colors and labels. \n Ask an Admin to do this for you, or to give you permission';
  edit_color_permissions: boolean = true;
  initColumn: boolean = true;
  initHighlight: boolean = true;
  taskEditId?: number;
  hasCheckParams: boolean = false;
  balanceData;
  noteTypesChanged: boolean = false;
  selectedRowData: BalanceListItem;
  public arOriginalColumns: ArSettingListI[] = [];
  public isSelectedRow: boolean = false;
  currentPage: PaginationData = { current_page: 1, per_page: 25 };
  @Input() isFreezingDisabled: boolean = false;

  constructor(
    public arDetailsService: ArDetails,
    public commonService: CommonFunctions,
    private workflowService: WorkflowData,
    private dialogService: NbDialogService,
    private inboxService: InboxData,
    public importService: ImportData,
    public arDetailsTableService: ArDetailsTableService,
    private toastrService: NbToastrService,
    private router: Router,
    private statusesService: StatusesData,
    private settings: SettingsData,
    public arDetailsListService: ArDetailsListService,
    public colorLabelService: ColorLabelService,
    private renderer: Renderer2,
    private el: ElementRef,
    private changeRef: ChangeDetectorRef,
    private activatedRoute: ActivatedRoute,
    private curLocation: Location,
    private myAuthService: AuthService,
    private notificationService: NotificationService,
    private filterService: FilterService,
    private route: ActivatedRoute,
    private companyService: CompanyService,
  ) {}

  async ngOnInit() {
    const sharedFilter = this.route.snapshot.queryParams.filter;
    if (sharedFilter == null) {
      const currentPage = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.PAGINATION_DATA);
      if (currentPage) {
        this.currentPage = currentPage;
      }
      this.ngOnInitFunc();
    } else {
      setTimeout(() => {
        this.router.navigate(['.'], { relativeTo: this.route, queryParams: {} });
      }, 2500);
    }
  }

  handleFilterLoaded($event) {
    this.ngOnInitFunc();
    this.arDetailsListService.arDetailsService.getArDetails();
  }

  async ngOnInitFunc() {
    this.setTableMaxHeight();
    this.companyService.get24BucketsCompaniesExternalIds();

    this.edit_color_permissions = this.colorLabelService.getEditColorPermission();

    this.subscriptions$.add(
      this.colorLabelService.getColors().subscribe(res => {
        this.colorList = res;
        this.colorLabelService.setLocalColorLabelList(this.colorList);
      }),
    );

    this.arDetailsListService.onGetWorkflowList(); // Subscribe on Workflow List;
    /* ----- Set data about showed columns of table ----- */

    this.arDetailsColumnSettings = this.arDetailsListService.setColumnSettings();

    if (!this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS)) {
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS, this.arDetailsColumnSettings);
    }

    const arOriginalColumns = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.ORIGINAL_COLUMNS);
    this.arOriginalColumns = arOriginalColumns ?? this.arDetailsListService.getDefaultColumnSettings();

    this.initPopover();
    this.setAutoShowHideColumn();
    /* ----------- */
    this.arDetailsListService.sourceChange(this.source); // On this.source change subscription
    this.arSortingItemName = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.SORT_ID);
    this.arSortingItems = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.SORT_SETTINGS);
    this.arTableSorting = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);

    if (this.arSortingItems) {
      this.sortOptions = this.arSortingItems;
    } else {
      this.settings.getSettings().then(result => {
        if (result) {
          this.sortOptions = result.filter(i => i.category_name === 'ar-aging-sorting');
          this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.SORT_SETTINGS, this.sortOptions);
        }
      });
    }
    this.subscriptions$.add(
      this.commonService.documentClicked.subscribe(event => {
        this.clickOnTableForHighlightColumn(event);
      }),
    );

    this.subscriptions$.add(
      this.statusesService.statusList.subscribe(statuses => {
        if (statuses) {
          this.statusList = statuses;
        }
      }),
    );

    this.subscriptions$.add(
      this.arDetailsTableService.onEditTask.subscribe(res => {
        if (res) {
          this.loading = true;
          this.toTable.filter(item => {
            if (item.id == res.bucket.balance_id) {
              if (res.bucket.name === 'balance') {
                item.workflow[res.track.workflow_index].tasks[res.track.task_index].status = res.status;
              } else {
                item[res.bucket.name].workflow[res.track.workflow_index].tasks[res.track.task_index].status =
                  res.status;
              }
              this.source.update(item, {}).then(() => {
                this.addSelectedClassByRowColumn();
              });
            }
            return item;
          });
          this.loading = false;
        }
      }),
    );

    this.arDetailsListService.arDetailsService.arDetailFilters.page = 1;
    const columns = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS);
    const exists = columns.some(item => item.id === 'bucket_subTotal');
    if (!exists) {
      columns.splice(6, 0, { id: 'bucket_subTotal', name: 'Subtotal of visible buckets', checked: false });
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS, columns);
    }
    const bucketCol = this.calculateBucketSubTotals(columns);
    this.getHiddenColumns(bucketCol);
    this.setupAutoPerPage();
    this.arDetailsListService.arDetailsService.arDetailFilters.resident_id = null;
    this.arDetailsListService.arDetailsService.arDetailFilters.sorting_id = this.StorageServiceSortData();
    this.importService.getImports().then(res => {
      this.importData = res;
    });
    this.subscriptions$.add(
      this.arDetailsListService.arDetailsService.getArDetailsData.subscribe(
        data => {
          if (data) {
            this.toTable = [];
            this.arDetailsListService.availableFacilities.next(data.filter_items.facilities);
            this.arDetailsListService.availableInsurances.next(data.filter_items.insurance_companies);
            this.arDetailsListService.availablePayers.next(data.filter_items.payers);
            this.arDetailsListService.availablePayerTypes.next(data.filter_items.payer_types);
            this.arDetailsListService.availableAdmitDates.next(data.filter_items.all_admit_dates);
            this.arDetailsListService.availableDcDates.next(data.filter_items.all_dc_dates);
            this.getWorkflowFilters(data);
            this.pageData = data;
            const cloneArray = [...data.data];
            const that = this;
            if (this.pageData.data.length > 0) {
              const maxVal = { total: 0 };
              cloneArray.forEach(item => {
                maxVal.total = this.commonService.checkIfFieldBigger(parseInt(item.total, 10), maxVal.total);
              });
              this.toTable = cloneArray.map(item => ({
                ...item,
                total_percent: that.commonService.getPercent(parseInt(item.total, 10), maxVal.total),
              }));
              this.source.getPaging().perPage = Number(this.pageData.per_page);
              this.source.load(this.toTable).then(() => {
                this.dataNotFound = false;
                if (this.toTable) {
                  this.recalculateBucketSubTotals();
                }
                const tbody = document.getElementsByTagName('tbody');
                tbody[0].classList.remove('empty');
                this.commonService.removeActiveRow(this.arAgingTableView);
                this.setTableWidth();
                setTimeout(() => {
                  this.arDetailsColumnSettings.forEach(i => {
                    if (this.arDetailsTableService.tableSettings.columns[i.id]) {
                      this.showHideColumn(this.arDetailsTableService.tableSettings.columns, i);
                    }
                  });
                  this.initColumn = false;
                }, 0);
              });
              if (!this.hasCheckParams) {
                this.hasCheckParams = true;
                setTimeout(() => {
                  this.subscriptions$.add(
                    this.activatedRoute.params.subscribe(params => {
                      if (params?.company_code) {
                        this.checkActiveCompany(params.company_code);
                      }
                      this.checkParams(params);
                    }),
                  );
                  this.subscriptions$.add(
                    this.activatedRoute.queryParams.subscribe(params => {
                      if (params?.company_code) {
                        this.checkActiveCompany(params.company_code);
                      }
                      this.checkParams(params);
                    }),
                  );
                }, 0);

                setTimeout(() => {
                  if (this.reorderColumnCheckOnFirstLoad) {
                    this.onColumnReorder(this.arDetailsColumnSettings, this.arOriginalColumns);
                  }
                  this.reorderColumnCheckOnFirstLoad = false;
                }, 100);
              }
              this.setTableMaxHeight();
            } else {
              this.dataNotFound = true;
              this.toTable = [];
              this.source.load(this.toTable).then(() => {
                const tbody = document.getElementsByTagName('tbody');
                tbody[0].classList.add('empty');
                this.loading = false;
                this.commonService.removeActiveRow(this.arAgingTableView);
              });
            }
            this.addSelectedClassByRowColumn();
            this.initCustomFilterChoices();
            this.setTableWidth();
          }
        },
        () => {
          this.loading = false;
          const payerDesc = JSON.parse(this.arDetailsListService.arDetailsService.arDetailFilters.payer_desc as string);
          if (payerDesc && payerDesc.length > 200) {
            this.dialogService.open(this.balanceErrorDialog, {
              closeOnBackdropClick: false,
              closeOnEsc: false,
              hasScroll: false,
              hasBackdrop: true,
            });
          }
        },
      ),
    );

    this.subscriptions$.add(
      this.arDetailsTableService.onBucketOpen.subscribe(res => {
        if (res) {
          this.openBucketByRes(res);
        }
      }),
    );
    this.workflowService.getWorkflowNames(false, 0, 'balance').then(data => {
      data = this.commonService.excludeKeys(data, 'name');
      this.workflowService.workflowList.next(data);
    });
    this.workflowService.getWorkflowNames(false, 0).then(data => {
      this.workflows = data;
    });
    const tableSorting = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
    if (tableSorting) {
      this.arDetailsService.onArPageFiltersChange.next(tableSorting);
    }

    this.onCreateTaskSubs();
    this.onFilterChange();
    this.onBalanceOpen();
    this.workflowSettings();
    this.setupAutoFreeze();

    if (this.isFreezingColumns) this.addLeftPropInColumns();

    this.searchControl.setValue(this.arDetailsListService.arDetailsService.onPageSearch.getValue());
    if (!tableSorting) {
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, [
        { filter: 'facilities', value: [] },
      ]);
    }
    this.subscriptions$.add(
      this.colorLabelService.colorLabelUpdate.subscribe(data => {
        this.onBalanceUpdateColorLabel(data);
        this.onBucketChangeColorLabel(data);
      }),
    );
    this.subscriptions$.add(
      this.arDetailsTableService.onResidentSelect.subscribe(res => {
        if (res) {
          setTimeout(() => {
            this.setDataforTaskModal(res, 'resident');
          }, 500);
        }
      }),
    );

    this.subscriptions$.add(
      this.arDetailsTableService.onFacilitySelect.subscribe(res => {
        if (res) {
          setTimeout(() => {
            this.setDataforTaskModal(res, 'facility');
          }, 500);
        }
      }),
    );

    this.subscriptions$.add(
      this.arDetailsTableService.onPayerSelect.subscribe(res => {
        if (res) {
          setTimeout(() => {
            this.setDataforTaskModal(res, 'payer');
          }, 500);
        }
      }),
    );

    this.subscriptions$.add(
      this.arDetailsTableService.onPayerTypeSelect.subscribe(res => {
        if (res) {
          setTimeout(() => {
            this.setDataforTaskModal(res, 'payer_type');
          }, 500);
        }
      }),
    );
  }
  getWorkflowFilters(data) {
    let balanceWf = null;
    let bucketWf = null;
    if (data?.filter_items['wf_mapping']) {
      balanceWf = data?.filter_items['wf_mapping']['balances'];
      bucketWf = data?.filter_items['wf_mapping']['buckets'];
    }
    this.arDetailsService.balanceWorkflows.next(balanceWf);
    this.arDetailsService.bucketWorkflows.next(bucketWf);
  }
  checkActiveCompany(code) {
    const companyId = this.commonService.currentUser.company.external_id;
    if (code && code != companyId) {
      const targetCompany = this.commonService.currentUser.parent_users_companies.find(el => el.external_id == code);
      if (!targetCompany) return;

      const previousUser = StorageService.getItem('ARP-user');
      this.myAuthService.loginCompany(targetCompany.name).then(res => {
        const currentToken = JSON.parse(StorageService.getItem('auth_app_token'));
        currentToken.value = res.token;
        StorageService.removeItem('inboxSortId');
        StorageService.removeItem('inboxColumnSetting5');
        StorageService.removeItem('rWColumnSettings2');
        StorageService.setItem('ARP-user', previousUser);
        StorageService.setItem('note-link', this.router.url);
        localStorage.setItem('note-link', this.router.url);
        window.location.href = `/change-company?company-token=${btoa(JSON.stringify(currentToken))}&user-token=${btoa(
          JSON.stringify(res),
        )}`;
      });
    }
  }
  clickOnTableForHighlightColumn(event: Event): void {
    const target = event as any;
    const column = target.tagName === 'TD' ? target : (target.parentElement?.closest('.arDetailTable td') as any);
    const row = target.parentElement?.closest('.arDetailTable tr');

    if (target.tagName === 'TD') {
      const arColumns = ['resident', 'balance', 'bucket']; // columns for create task modal association
      arColumns.forEach(element => {
        let selectedColElement = column.querySelector('.ar-' + element + '-col');
        if (selectedColElement != null) {
          if (element == 'bucket') {
            selectedColElement = selectedColElement.getAttribute('data-bucket'); // bucket_30,bucket_60 etc.
            this.onUserRowSelect(this.selectedRowData, selectedColElement);
          } else {
            selectedColElement = selectedColElement.classList.contains('ar-' + element + '-col'); // return boolean
            if (selectedColElement) {
              this.onUserRowSelect(this.selectedRowData, element);
            }
          }
        }
      });
    }
    if (column && row) {
      const seletedElements = document.querySelectorAll('table .selected');
      seletedElements.forEach(element => {
        element.classList.remove('selected');
      });
      this.lastTdCliched = column;
      this.columnSelected = column.cellIndex + 1;
      this.rowSelected = row.rowIndex - 1;
      setTimeout(() => {
        column?.classList.add('selected');
        row?.classList.add('selected');
      }, 100);
    }
  }

  checkParams(params) {
    if (this.initHighlight) {
      if (params?.balance_id) {
        if (params.note_id) {
          this.highlightedNoteId = params.note_id;
          // Intentionally not capturing subscription:
          // mutating HTTP request must run to completion; do not cancel on component destroy
          // eslint-disable-next-line rxjs/no-ignored-subscription
          this.notificationService.toggleNotification(this.highlightedNoteId, 'note', 1).subscribe();
        }
        this.openBalanceById(params.balance_id);
      } else if (params?.bucket_id) {
        if (params.note_id) {
          this.highlightedBucketNoteId = params.note_id;
          // Intentionally not capturing subscription:
          // mutating HTTP request must run to completion; do not cancel on component destroy
          // eslint-disable-next-line rxjs/no-ignored-subscription
          this.notificationService.toggleNotification(this.highlightedNoteId, 'bucket-note', 1).subscribe();
        }
        const curData = this.pageData.data.find(i => i.id == params.bucket_id);
        let period = 0;
        if (params.bucket_name.includes('bucket_')) period = parseInt(params.bucket_name.substring(7), 10);
        if (curData) {
          const res = {
            ...curData[params.bucket_name],
            id: curData.id,
            payer: curData.payer,
            resident: curData.resident,
            bucketName: params.bucket_name,
            period: period,
          };
          this.openBucketByRes(res);
        } else {
          const result = this.arDetailsListService.arDetailsService.getArDetailById(params.bucket_id).then(data => {
            const res = {
              ...data[params.bucket_name],
              id: data.id,
              payer: data.payer,
              resident: data.resident,
              bucketName: params.bucket_name,
              period: period,
            };
            this.openBucketByRes(res);
          });
        }
      }
    }
  }

  private getPreselectedCategories() {
    const preselectedName = `arAgingSingleBucketAttachSorting-${this.commonService.currentUser.id}`;
    let preselected = StorageService.getItem(preselectedName);

    if (!preselected) {
      const oldPreselectedName = `arAgingSingleBucketSorting-${this.commonService.currentUser.id}`;
      const oldPreselected = StorageService.getItem(oldPreselectedName);

      if (oldPreselected) {
        const result = JSON.parse(oldPreselected);
        StorageService.removeItem(oldPreselectedName);
        preselected = JSON.stringify([...result, 'Bucket attachments']);
      }
    }

    const categories =
      preselected && preselected.length > 0
        ? JSON.parse(preselected)
        : ['Bucket Notes', 'Bucket attachments', 'Bucket logs'];

    this.arDetailsService.bucketInfoFilter.categories = categories;
  }

  private async openBucketDialog(res, currentBalance) {
    this.bucketNoteChanged = false;
    this.bucketRef = this.dialogService.open(this.backedDialog, {
      ...this.config,
      closeOnBackdropClick: false,
      closeOnEsc: false,
    });
    this.isBucketRefOpen = true;
    this.isBalanceRefOpen = false;
    this.subscriptions$.add(
      this.bucketRef.onBackdropClick.subscribe(event => {
        this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
      }),
    );
    this.commonService.setBucketDialogRef(this.bucketRef);
    this.subscriptions$.add(
      this.bucketRef.onClose.subscribe(_ => {
        this.onDialogClose();
        this.resetRefsChanges('bucket', true);
      }),
    );
    this.arDetailsService.bucketModalOpening.next(false);
  }

  async openBucketByRes(response) {
    this.arDetailsService.bucketModalOpening.next(true);
    this.getPreselectedCategories();
    const currentBalance =
      this.pageData.data.find(i => i.id === response.id) ||
      (await this.arDetailsListService.arDetailsService.getArDetailById(response.id));
    this.setBucketModalSettings(currentBalance, response);
    this.openBucketDialog(response, currentBalance);
    this.setDataforTaskModal(response, 'bucket');
  }

  openBalanceById(balance_id) {
    this.chosenBalance = this.toTable.find(i => i.id == balance_id);
    if (!this.chosenBalance) {
      this.arDetailsListService.arDetailsService.getArDetailById(balance_id).then(curBalance => {
        this.chosenBalance = curBalance;
        this.subscriptions$.add(
          this.dialogService.open(this.balanceDetailWindow, this.config).onClose.subscribe(_ => {
            this.onDialogClose();
          }),
        );
      });
    } else {
      this.subscriptions$.add(
        this.dialogService.open(this.balanceDetailWindow, this.config).onClose.subscribe(_ => {
          this.onDialogClose();
        }),
      );
    }
  }

  setBucketModalSettings(currentBalance: any, bucket: any): void {
    if (!currentBalance || !bucket) {
      return;
    }
    this.currentBucket = { ...bucket };
    const selectedBucket = currentBalance[bucket.bucketName];
    if (selectedBucket) {
      this.currentBucket['bucket_color'] = selectedBucket.color || '';
    }
    this.currentBucket['insurance_co'] = currentBalance?.insurance_co || '';
    this.currentBucket['policy_number'] = currentBalance?.policy_number || '';
    this.currentBucket['bucket_total'] = bucket.balance || 0;
    this.currentBucket['balance_id'] = bucket.id || null;
    this.currentBucket['bucket_name'] = bucket.bucketName || '';
    this.currentBucket['period'] = bucket.period || 0;
    this.currentBucket['periodDate'] = this.commonService.convertDate(
      bucket.period / 30,
      this.importData['color_shifted_at'] ? this.importData['color_shifted_at'] : this.importData['exported_at'],
      'MM/DD/YY h:mma',
    );
    this.currentBucket['balanceResident'] = bucket.resident || null;
    this.currentBucket.facility = currentBalance?.facility;
    this.currentBucket.facilityId = currentBalance?.facility?.id;
  }

  setupAutoPerPage() {
    const paginationData: PaginationData = {
      per_page: 25,
      current_page: 1,
    };
    const savedPageData = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.PAGINATION_DATA);
    if (savedPageData) {
      paginationData.per_page = savedPageData.per_page;
      paginationData.current_page = savedPageData.current_page;
      this.currentPage = paginationData;
    } else {
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.PAGINATION_DATA, paginationData);
    }
    this.arDetailsListService.arDetailsService.arDetailFilters.page = paginationData.current_page;
    this.arDetailsListService.arDetailsService.arDetailFilters.per_page = paginationData.per_page;
  }

  setupAutoFreeze() {
    const isFreeze = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.FREEZE_COLUMNS) || 'true';
    this.freezeAction(isFreeze === 'true');
  }

  onBalanceError() {
    const sorting = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
    sorting.splice(
      sorting.findIndex(i => i.filter === 'payer_desc'),
      1,
    );
    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, sorting);
    location.reload();
  }

  strToBool(str: string) {
    return str.toLowerCase() === 'true';
  }

  setTableWidth() {
    const table = document.getElementsByTagName('table');
    setTimeout(() => {
      if (table && table[0]) {
        table[0]['style'].visibility = 'visible';
        this.bodyTable = document.getElementsByTagName('tbody')[0].clientHeight;
      }
      this.loading = false;
    }, 2000);
  }

  setCurrentBucket(period, notesAllowed, currentBalance) {
    this.currentBucket = this.balanceData ?? currentBalance;
    this.currentBucket['period'] = period;
    this.currentBucket['periodDate'] = this.commonService.convertDate(
      period / 30,
      this.importData['color_shifted_at'] ? this.importData['color_shifted_at'] : this.importData['exported_at'],
      'MM/DD/YY h:mma',
    );
    this.currentBucket['balanceResident'] = currentBalance.resident;
    this.currentBucket['payer'] = currentBalance.payer;
    this.currentBucket['workflowName'] = currentBalance.workflow.name;
    this.currentBucket['insurance_co'] = currentBalance.insurance_co;
    this.currentBucket['insurance'] = currentBalance.insurance;
    this.currentBucket['policy_number'] = currentBalance.policy_number;
    this.currentBucket.facilityId = currentBalance?.facility?.id;
    this.currentBucket.facility = currentBalance?.facility?.name;
  }

  onCreateTaskSubs() {
    this.subscriptions$.add(
      this.arDetailsTableService.onCreateTask.subscribe(data => {
        this.inboxService.checkedTask.next(data);
        this.createTask();
      }),
    );
  }

  showHideColumn(node, index) {
    if (node?.type === 'balance' || node?.type === 'bucket') return;

    if (index > 9) index = index - 4;

    const isHide = !node.checked;
    const selectorCss = `hideColumn-${index}`;
    const colIndexDelete = this.hideColumns.indexOf(selectorCss);

    if (isHide) {
      this.hideColumns = [...this.hideColumns, selectorCss];
      return;
    }

    if (colIndexDelete !== -1) {
      this.hideColumns = this.hideColumns.filter(hideColumns => hideColumns !== selectorCss);
    }
  }

  calculateBucketSubTotals(columns) {
    const hiddenColumns = [];
    columns.forEach((column, index) => {
      if (column.id === 'bucket_subTotal') {
        this.isBucketSubTotalVisible = column.checked;
      }
      if (column.id && column.name && !column.checked) {
        if (column.name == 'Current') {
          hiddenColumns.push('current');
        } else {
          hiddenColumns.push(column.name.replace('+', ''));
        }
      }
    });
    return hiddenColumns;
  }

  recalculateBucketSubTotals(columns = null, prevColumns = null) {
    const hiddenColumns = this.arDetailsListService.arDetailsService.arDetailFilters.hiddenBuckets;
    const buckets = this.commonService.getAllBuckets();
    const visibleBuckets = buckets.filter(bucket => !hiddenColumns.map(String).includes(String(bucket)));
    let totalBucket = 0;
    this.toTable.filter(item => {
      let totalSum = 0;
      let totalAllPages = 0;
      if (item) {
        visibleBuckets.forEach(value => {
          let key;
          if (value == 'current') {
            key = 'current';
          } else {
            key = `bucket_${value}`;
          }
          if (item[key]) {
            totalAllPages = totalAllPages + parseFloat(this.pageData.customTotal[1][key]);
            totalSum = totalSum + parseFloat(item[key].balance);
          }
        });
      }
      item.bucket_subTotal = totalSum;
      this.source.update(item, {}).then(() => {
        totalBucket = totalBucket + totalSum;
        this.pageData.customTotal[0]['bucket_subTotal'] = String(totalBucket);
        this.pageData.customTotal[1]['bucket_subTotal'] = String(totalAllPages);
        if (hiddenColumns.length == 0) {
          this.pageData.customTotal[1]['balance'] = String(totalAllPages);
        }
        if (this.toTable.indexOf(item) == this.toTable.length - 1 && columns) {
          this.reorderColumns(columns, prevColumns);
        } else {
          this.resetPinColumns();
        }
      });
    });
  }

  getHiddenColumns(hiddenColumns) {
    const buckets = this.commonService.getAllBuckets();
    this.hiddenBucketCols = hiddenColumns.filter(value => {
      if (value === 'current') {
        return 'current';
      } else {
        const numericValue = Number(value);
        return buckets.includes(numericValue);
      }
    });
    this.arDetailsListService.arDetailsService.arDetailFilters.hiddenBuckets = this.hiddenBucketCols;
  }

  async setAutoShowHideColumn() {
    const columns = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS);
    const buckCol = this.calculateBucketSubTotals(columns);
    this.getHiddenColumns(buckCol);
    columns.forEach((column, index) => {
      this.showHideColumn(column, index + 1);
    });
  }

  onColumnSettingsChangeAR($event) {
    this.loading = true;
    this.adjustReorderShowHideColumns();
    this.customFooterSeetings($event.id, $event.checked);
    setTimeout(() => {
      this.recalculateBucketSubTotals();
      this.addLeftPropInColumns();
    }, 0);
    this.recalculateBucketSubTotals();
  }
  ngAfterViewInit() {
    // Check if bucket subtotal column is visible and initialize its popover
    if (this.isBucketSubTotalVisible) {
      this.initPopover();
    }
  }

  onColumnReorder($event, prevColumns: any = null, manual: boolean = false) {
    this.loading = true;

    if (manual) {
      const columns = this.reorderTableSettingsColumns(this.arDetailsTableService.tableSettings.columns, $event);
      setTimeout(() => {
        requestAnimationFrame(() => {
          this.arDetailsTableService.tableSettings = {
            ...this.arDetailsTableService.tableSettings,
            columns,
          };
          this.reFilterAfterReorderColumns();
          this.recalculateBucketSubTotals($event, prevColumns);
          setTimeout(() => {
            this.observeTableChanges();
          }, 500);
        });
      }, 300);
    } else {
      this.reorderColumns($event, prevColumns);
    }
    this.initPopover();
  }

  private observeTableChanges() {
    const table = document.querySelector('.reorderableARTable') as HTMLElement;
    if (!table) {
      return;
    }
    table.style.display = 'none';
    const mObserver = new MutationObserver((mutationsList, observer) => {
      for (const mutation of mutationsList) {
        if (mutation.type === 'childList' || mutation.type === 'attributes') {
          requestAnimationFrame(() => {
            setTimeout(() => {
              table.style.display = 'table';
              requestAnimationFrame(() => {
                this.addLeftPropInColumns();
              });
            }, 350);
          });

          mObserver.disconnect();
          break;
        }
      }
    });

    mObserver.observe(table, {
      childList: true, // Detect row/column updates
      subtree: true, // Detect deep changes inside table
      attributes: true, // Detect style changes
    });
  }

  private reFilterAfterReorderColumns() {
    /**
     * AW-4698 The implementation was causing filtered values not selected after click apply
     * To fix this added load filters from storage and if doesn't exists load as default
     */
    const currentFilters = this.arDetailsService.onArPageFiltersChange.getValue();
    const orderByFilters = currentFilters.filter(obj => obj.filter.startsWith('order_by'));
    const storedFilters = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);

    let filtersToApply;

    if (orderByFilters.length > 0) {
      filtersToApply = [...currentFilters, ...orderByFilters];
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, filtersToApply);
    } else if (currentFilters && currentFilters.length > 0) {
      filtersToApply = currentFilters;
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, currentFilters);
    } else if (storedFilters && storedFilters.length > 0) {
      filtersToApply = storedFilters;
    } else {
      filtersToApply = [{ value: '', filter: 'facilities' }];
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, filtersToApply);
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.PAYER_TYPE_CHECKED, []);
    }
    this.arDetailsService.onArPageFiltersChange.next(filtersToApply);
  }

  reorderTableSettingsColumns(tableColumns, columnSettings): any {
    const columnOrder = columnSettings.map(col => col.id);
    const reorderedColumns = {};
    columnOrder.forEach(id => {
      if (tableColumns[id]) {
        reorderedColumns[id] = tableColumns[id];
      }
    });
    return reorderedColumns;
  }

  private reorderColumns($event, prevColumns) {
    if (!$event) return;

    let reorderedPrevColumns;
    if (prevColumns) {
      reorderedPrevColumns = prevColumns.slice();
    }
    this.clearRowSelectedItem();
    this.customFooterSeetings($event.id, $event.checked);
    $event.forEach(
      function (column, index) {
        let prevIndex;
        if (prevColumns) {
          prevIndex = reorderedPrevColumns.findIndex(col => col.id === column.id);
        } else {
          prevIndex = this.arDetailsColumnSettings.findIndex(col => col.id === column.id);
        }
        if (index !== prevIndex) {
          if (!this.initReorder && prevColumns) {
            this.reorderColumn(prevIndex, index, true);
          } else {
            this.reorderColumn(prevIndex, index);
          }
          if (!prevColumns) {
            this.arDetailsColumnSettings = [...this.reorderArray(this.arDetailsColumnSettings, prevIndex, index)];
          } else {
            reorderedPrevColumns = this.reorderArray(reorderedPrevColumns, prevIndex, index);
          }
        }
      }.bind(this),
    );
    this.adjustReorderShowHideColumns();
    this.loading = false;
    if (!prevColumns) {
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS, this.arDetailsColumnSettings);
    } else {
      this.initReorder = false;
    }
  }

  private adjustReorderShowHideColumns() {
    this.setTableWidth();
    this.addLeftPropInColumns();
    this.workflowSettings();
    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS, this.arDetailsColumnSettings);
    this.setAutoShowHideColumn();
  }

  clearRowSelectedItem() {
    this.isSelectedRow = false;
    setTimeout(() => {
      const seletedElements = document.querySelectorAll('table .selected-item');
      seletedElements.forEach(element => {
        element.classList.remove('selected-item');
      });
    }, 2000);
  }

  reorderColumn(from, to, contentOnly = false) {
    q('.reorderableARTable tr').each(function () {
      const tr = q(this);
      let td1;
      let td2;
      if (!contentOnly) {
        td1 = tr.find('th:eq(' + from + '),td:eq(' + from + ')');
        td2 = tr.find('th:eq(' + to + '),td:eq(' + to + ')');
      } else {
        td1 = tr.find('td:eq(' + from + ')');
        td2 = tr.find('td:eq(' + to + ')');
      }
      td1.detach().insertBefore(td2);
    });
  }

  reorderArray(arr, old_index, new_index) {
    if (new_index >= arr.length) {
      var k = new_index - arr.length + 1;
      while (k--) {
        arr.push(undefined);
      }
    }
    arr.splice(new_index, 0, arr.splice(old_index, 1)[0]);
    return arr;
  }
  private addLeftPropInColumns() {
    this.loading = true;
    if (this.isFreezingDisabled || !this.isFreezingColumns) {
      return;
    }
    const visibleHeaders = Array.from(document.querySelectorAll('.reorderableARTable th')) as HTMLElement[];

    // First, ensure only columns with existing headers are considered
    const validVisibleColumns = this.arDetailsColumnSettings
      .filter(col => col.checked)
      .filter(col => visibleHeaders.some(header => header.classList.contains(col.id)));

    const columnsToFreeze = validVisibleColumns.slice(0, 3);

    this.unfreezeColumns();

    let marginLeftColumn = 0;

    setTimeout(() => {
      columnsToFreeze.forEach(column => {
        const headerCell = visibleHeaders.find(header => header.classList.contains(column.id));
        if (!headerCell) {
          return;
        }

        const visualIndex = visibleHeaders.indexOf(headerCell);
        if (visualIndex === -1) {
          return;
        }
        const cells = document.querySelectorAll(
          `.reorderableARTable td:nth-child(${visualIndex + 1}), .reorderableARTable th:nth-child(${visualIndex + 1})`,
        ) as NodeListOf<HTMLElement>;

        const columnWidth = headerCell.getBoundingClientRect().width;
        const allCells = [headerCell, ...Array.from(cells)];

        allCells.forEach(cell => {
          cell.setAttribute(
            'style',
            `
                    position: sticky !important;
                    left: ${marginLeftColumn}px !important;
                    z-index: 2 !important;
                    border-right: 1px solid #edf1f7 !important;
                `,
          );
        });

        marginLeftColumn += columnWidth;
      });
    }, 400);
    this.loading = false;
  }

  private leftPopInColumnRecall() {
    if (this.isFreezingColumns) {
      let indexColumnFixed = 1;
      let indexColumns = 1;
      let marginLeftColumn = 0;

      requestAnimationFrame(() => {
        while (indexColumnFixed < 4) {
          const header = document.querySelector(`.reorderableARTable th:nth-child(${indexColumns})`) as any;
          const widthHeader = header?.getBoundingClientRect().width || 0;
          if (widthHeader != 0) {
            const selectedElements = document.querySelectorAll(
              `.reorderableARTable th:nth-child(${indexColumns}), .reorderableARTable td:nth-child(${indexColumns})`,
            ) as any;
            selectedElements.forEach((elementSelected: HTMLElement) => {
              elementSelected.style.left = `${Math.floor(marginLeftColumn)}px`;
              elementSelected.style.zIndex = '3';
            });

            marginLeftColumn += Math.floor(widthHeader);
            indexColumnFixed += 1;
          }
          indexColumns += 1;
        }
      });
    }
  }

  workflowSettings() {
    this.checkWorkflowCookies();
    this.hasBalanceWorkflow = this.arDetailsColumnSettings.some(column => column.id === '1' && !column.checked);
    this.hasBalanceStatus = this.arDetailsColumnSettings.some(column => column.id === '2' && !column.checked);
    this.hasBucketeWorkflow = this.arDetailsColumnSettings.some(column => column.id === '3' && !column.checked);
    this.hasBucketeStatus = this.arDetailsColumnSettings.some(column => column.id === '4' && !column.checked);
  }

  checkWorkflowCookies() {
    const hasWorkflow = this.arDetailsColumnSettings.some(column => column.id === '1');
    if (!hasWorkflow) {
      const totalIndex = this.arDetailsColumnSettings.findIndex(column => column.id === 'total');
      let initialIndex = totalIndex;
      this.arDetailsListService.setWorkflowSettings().forEach(obj => {
        initialIndex++;
        this.arDetailsColumnSettings.splice(initialIndex, 0, obj);
      });
      // Attempt to remove existing workflow and status column filters
      const workflowIndex = this.arDetailsColumnSettings.findIndex(column => column.id === 'workflow');
      this.removeObj(this.arDetailsColumnSettings, workflowIndex);
      const statusIndex = this.arDetailsColumnSettings.findIndex(column => column.id === 'workflow_status');
      this.removeObj(this.arDetailsColumnSettings, statusIndex);
    }
  }

  removeObj(obj, index) {
    obj.splice(index, 1);
  }

  freezeAction(value: boolean) {
    this.isFreezingColumns = value;
    this.freezeIcon = this.isFreezingColumns ? this.freezeIconInfo.enable : this.freezeIconInfo.disable;
    const freezeIcon = document.getElementById('freeze-item');
    freezeIcon?.querySelector('.popoverBlock')?.remove();

    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.FREEZE_COLUMNS, this.isFreezingColumns.toString());

    if (!value) {
      this.unfreezeColumns();
    } else {
      this.addLeftPropInColumns();
    }
  }

  private unfreezeColumns() {
    const elements = document.querySelectorAll(
      '.reorderableARTable th, .reorderableARTable td',
    ) as NodeListOf<HTMLElement>;
    elements.forEach(element => {
      element.style.position = '';
      element.style.left = '';
      element.style.zIndex = '';
      element.style.backgroundColor = '';
      element.style.borderRight = '';
    });
  }

  ngOnDestroy() {
    const dialogRef = this.dialogService.open(this.balanceDetailWindow, this.config);
    dialogRef.close();
    this.subscriptions$.unsubscribe();
    this.arDetailsTableService.onBucketOpen.next(null); // Bucket
    this.arDetailsTableService.onBalanceOpen.next(null);
    this.arDetailsListService.arDetailsService.getArDetailsData.next(null);
    this.inboxService.checkedTask.next(null);
    // this.arDetailsListService.arDetailsService.resetArFilters();
    const htmlTag = document.getElementsByTagName('html')[0];
    htmlTag.removeAttribute('style');
  }

  onSearch($event) {
    if ($event !== null) {
      let pageNum = 1;
      if (this.firstLoad) {
        pageNum = this.currentPage?.current_page ?? 1;
      } else {
        this.resetPaginationData();
      }
      this.loading = true;
      this.arDetailsListService.arDetailsService.arDetailFilters.search = $event;
      this.arDetailsListService.arDetailsService.arDetailFilters.page = pageNum;
      this.arDetailsListService.arDetailsService.getArDetails();
      this.arDetailsListService.arDetailsService.onPageSearch.next($event);
      this.firstLoad = false;
    }
  }

  onFilterChange() {
    this.subscriptions$.add(
      this.arDetailsListService.arDetailsService.onArPageFiltersChange.subscribe(filters => {
        if (filters.length > 0) {
          filters = filters.filter(filterObj => filterObj.filter !== 'facilities');
          this.loading = true;
          this.arDetailsListService.arDetailsService.arDetailFilters.hiddenBuckets = this.hiddenBucketCols;
          this.arDetailsListService.arDetailsService.arDetailFilters.page = 1;
          for (const filter of filters) {
            if (this.arDetailsListService.arDetailsService.filterIds.includes(filter.filter) && filter.value !== null) {
              this.toTable = this.arDetailsListService.arDetailsService.ascDescReturnArray(this.toTable, filter);
              if (filter.value === 'desc') {
                this.toTable.sort(this.arDetailsListService.arDetailsService.sortBalanceDESK(filter.filter));
              } else if (filter.value === 'asc') {
                this.toTable.sort(this.arDetailsListService.arDetailsService.sortBalanceASK(filter.filter));
              } else {
                this.toTable.sort(this.arDetailsListService.arDetailsService.dateSort('asc'));
              }
              this.source.load(this.toTable).then(() => {
                this.loading = false;
                this.commonService.removeActiveRow(this.arAgingTableView);
              });
              return;
            }
            this.arDetailsListService.arDetailsService.arDetailFilters[filter.filter] = filter.value;
          }
          this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, filters);
          if (this.fetchDetailCount > 0) {
            this.initReorder = true;
            this.resetPaginationData();
            this.arDetailsListService.arDetailsService.getArDetails();
          }
          this.fetchDetailCount++;
        }
      }),
    );
  }

  pageChange($event) {
    this.scrollTop();
    this.arDetailsListService.arDetailsService.arDetailFilters.page = $event;
    this.currentPage.current_page = $event;
    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.PAGINATION_DATA, this.currentPage);
    this.arDetailsListService.arDetailsService.getArDetails();
    this.updateHiddenColumns();
  }

  resetPaginationData(resetRows = false) {
    this.currentPage.current_page = 1;
    if (resetRows) {
      this.currentPage.per_page = 25;
    }
    this.savePaginationData();
  }

  savePaginationData() {
    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.PAGINATION_DATA, this.currentPage);
  }

  setPerPage(count) {
    this.currentPage.per_page = count;
    this.scrollTop();
    const pageNo = this.arDetailsListService.arDetailsService.arDetailFilters.page;
    const numPages = Math.ceil(this.pageData.total / count);
    this.savePaginationData();
    if (Number(pageNo) > numPages) {
      this.arDetailsListService.arDetailsService.arDetailFilters.page = numPages;
    } else if (Number(this.arDetailsListService.arDetailsService.arDetailFilters.page) < 1) {
      this.resetPaginationData();
      this.arDetailsListService.arDetailsService.arDetailFilters.page = 1;
    }
    this.arDetailsListService.arDetailsService.arDetailFilters.per_page = count;
    this.source.getPaging().perPage = count;
    this.arDetailsListService.arDetailsService.getArDetails();
  }

  onBalanceOpen() {
    this.subscriptions$.add(
      this.arDetailsTableService.onBalanceOpen.subscribe(id => {
        if (id !== null) {
          this.balanceNoteChanged = false;
          this.chosenBalance = this.toTable.find(i => i.id === id);
          this.balanceRef = this.dialogService.open(this.balanceDetailWindow, {
            ...this.config,
            closeOnBackdropClick: false,
            closeOnEsc: false,
          });
          this.isBalanceRefOpen = true;
          this.isBucketRefOpen = false;
          this.commonService.setBalanceDialogRef(this.balanceRef);
          this.subscriptions$.add(
            this.balanceRef.onBackdropClick.subscribe(event => {
              this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
            }),
          );
          this.subscriptions$.add(
            this.balanceRef.onClose.subscribe(_ => {
              this.resetRefsChanges('balance', true);
            }),
          );
          setTimeout(() => {
            this.setDataforTaskModal(this.chosenBalance, 'balance');
          }, 500);
        }
      }),
    );
  }

  onFormClose(ref, type = null) {
    if (type) {
      this.commonService.openChangesModal(type, ref);
    } else {
      ref.close();
    }
  }

  onRowEdit($event) {
    if ($event.action === 'show') {
      this.arDetailsTableService.onBalanceOpen.next($event.data.id);
    }
  }

  redirectToTask($event: number, ref) {
    this.taskNoteChanged = false;
    this.taskEditId = $event;
    this.taskRef = this.dialogService.open(this.editTaskRef, {
      ...this.config,
      closeOnBackdropClick: false,
      closeOnEsc: false,
    });
    this.isTaskRefOpen = true;
    this.subscriptions$.add(
      this.taskRef.onBackdropClick.subscribe(event => {
        this.commonService.openChangesModal(this.taskNoteChanged, this.taskRef);
      }),
    );
    this.subscriptions$.add(
      this.taskRef.onClose.subscribe(_ => {
        this.resetRefsChanges('taskEdit', true);
      }),
    );
  }

  onTaskCreate($event, ref) {
    this.resetRefsChanges('taskCreate');
    this.onFormClose(ref);
  }

  createTask(clearCheckedTask?) {
    this.createTaskFormChange = false;

    if (typeof clearCheckedTask !== 'undefined' && typeof this.selectedRowData == 'undefined') {
      this.inboxService.checkedTask.next(null);
    }

    const config = { ...this.config, closeOnBackdropClick: false, closeOnEsc: false };
    this.createTaskRef = this.dialogService.open(this.createEditTask, config);
    this.isCreateTaskRefOpen = true;
    this.subscriptions$.add(
      this.createTaskRef.onBackdropClick.subscribe(event => {
        this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
      }),
    );
    this.subscriptions$.add(
      this.createTaskRef.onClose.subscribe(_ => {
        this.resetRefsChanges('createTask', true);
      }),
    );
  }

  onNewTaskNoteAdded($event) {
    this.resetRefsChanges('editTask');
  }

  onEditTaskCurrentNote() {
    this.resetRefsChanges('editTask');
  }

  balanceClose(ref) {
    this.commonService.openChangesModal(this.balanceNoteChanged, ref);
    const currentBalance = this.toTable.find(i => i.id === this.chosenBalance.id);
    if (currentBalance) {
      currentBalance.balance = this.chosenBalance.total;
      currentBalance.badge.new = 0;
      this.source.update(currentBalance, {}).then(() => {
        this.addSelectedClassByRowColumn();
      });
      this.arDetailsListService.arDetailsService.balanceWatched(this.chosenBalance.id).then(() => {});
    }
    if (this.isFreezingColumns) {
      this.leftPopInColumnRecall();
    }
  }

  onBalanceNoteAdd($event) {
    this.resetRefsChanges('balance');
    if ($event.balanceData) {
      this.chosenBalance = $event.balanceData;
      const currentBalance = this.toTable.find(i => i.id === this.chosenBalance.id);
      if (currentBalance) {
        currentBalance.badge.total++;
        if (!currentBalance.notes) currentBalance.notes = [];
        const curDate = new Intl.DateTimeFormat('en', {
          year: 'numeric',
          minute: 'numeric',
          hour: 'numeric',
          month: '2-digit',
          day: '2-digit',
          weekday: 'short',
          hour12: true,
          timeZone: 'GMT',
        })
          .format(new Date())
          .replace(/,/g, '')
          .replace(/ ([^ ]*)$/, '$1');
        currentBalance.notes.unshift({
          created_at: new Date().toISOString(),
          date: curDate,
          id: $event.note_id,
          noteOwner: this.commonService.currentUser.first_name + ' ' + this.commonService.currentUser.last_name,
          text: $event.note_message,
          type: 'App\\Models\\Balance',
        });
        this.source.update(currentBalance, {}).then(() => {
          this.addSelectedClassByRowColumn();
        });
      }
    }
  }

  onBalanceNoteEdit($event) {
    this.resetRefsChanges('balance');
    if ($event.balanceData) {
      this.chosenBalance = $event.balanceData;
      const currentBalance = this.toTable.find(i => i.id === this.chosenBalance.id);
      if (currentBalance) {
        const curNote = currentBalance.notes.find(note => note.id === $event.note_id);
        curNote.text = $event.note_message;
        this.source.update(currentBalance, {}).then(() => {
          this.addSelectedClassByRowColumn();
        });
      }
    }
  }

  onBalanceNoteDelete($event) {
    if ($event.balanceData) {
      this.chosenBalance = $event.balanceData;
      const currentBalance = this.toTable.find(i => i.id === this.chosenBalance.id);
      if (currentBalance) {
        currentBalance.badge.total--;
        currentBalance.notes.splice(
          currentBalance.notes.findIndex(note => note.id === $event.note_id),
          1,
        );
        this.source.update(currentBalance, {}).then(() => {
          this.addSelectedClassByRowColumn();
        });
      }
    }
  }

  onExportReportPopupInit($event) {
    if ($event.is_opened) {
      this.noteTypesChanged = false;
    }
  }

  onNoteTypesChange($event) {
    this.noteTypesChanged = true;
  }

  reportDownload(format: string) {
    this.downloadLoading = true;

    const params = {
      file_extension: format,
      bucket_subTotal: this.isBucketSubTotalVisible,
    };
    if (this.isBucketSubTotalVisible) {
      params['hiddenBuckets'] = this.hiddenBucketCols;
    }
    for (const param in this.arDetailsListService.arDetailsService.arDetailFilters) {
      if (this.arDetailsListService.arDetailsService.arDetailFilters[param]) {
        if (param !== 'page' && param !== 'per_page') {
          params[param] = this.arDetailsListService.arDetailsService.arDetailFilters[param];
        }
      }
    }

    if (!this.noteTypesChanged && this.reportExportNoteTypes.length === 0) {
      this.reportExportNoteTypes = ['balance_notes', 'bucket_notes', 'emr_notes', 'resident_notes', 'task_notes'];
    }

    const visibleColumnsOrdered = this.arDetailsColumnSettings
      .filter(col => !/^Workflows? |^Status /.test(col.name))
      .map(col => {
        const checked = col.checked ? 1 : 0;
        return col.id + '__' + checked;
      });

    params['report_note_type'] = this.reportExportNoteTypes;
    params['report_max_note'] = this.reportExportMaximumNoteDownload;
    params['report_max_user_note'] = this.reportExportMaximumUserNoteDownload;
    params['report_users'] = this.reportExportUser;
    params['report_positions'] = this.reportExportPositions;
    params['visible_columns_ordered'] = visibleColumnsOrdered;

    if (this.reportSelectedDateFilter.type) {
      params['notes_date'] = this.reportSelectedDateFilter.type;

      if (
        this.reportSelectedDateFilter.type === 'between' &&
        this.reportSelectedDateFilter.value_to &&
        this.reportSelectedDateFilter.value_from
      ) {
        const fromDate = parse(this.reportSelectedDateFilter.value_from, 'dd/MM/yyyy', new Date());
        const toDate = parse(this.reportSelectedDateFilter.value_to, 'dd/MM/yyyy', new Date());

        if (
          fromDate instanceof Date &&
          !isNaN(fromDate.getTime()) &&
          toDate instanceof Date &&
          !isNaN(toDate.getTime())
        ) {
          const formattedTo = formatDate(toDate, 'yyyy-MM-dd');
          const formattedFrom = formatDate(fromDate, 'yyyy-MM-dd');

          params['notes_date'] += `,${formattedTo},${formattedFrom}`;
        }
      }
    }

    const url = this.router.serializeUrl(
      this.router.createUrlTree(['/download-reports/ar-aging'], { queryParams: { ...params } }),
    );
    window.open(url, '_blank');
    this.downloadLoading = false;
  }

  /* Bucket Functions */
  onBucketNoteAdd($event) {
    this.resetRefsChanges('bucket');
    if ($event.currentBucket) {
      this.currentBucket = $event.currentBucket;
      const currentBalanceTable = this.toTable.find(i => i.id === this.currentBucket.balance_id);
      if (currentBalanceTable) {
        currentBalanceTable[this.currentBucket.bucket_name].badge.total++;
        currentBalanceTable[this.currentBucket.bucket_name].bucketNote.unshift({
          created_date: new Date().toISOString(),
          first_name: this.commonService.currentUser.first_name,
          id: $event.note_id,
          last_name: this.commonService.currentUser.last_name,
          note: $event.note_message,
        });
        this.source.update(currentBalanceTable, {}).then(() => {
          this.addSelectedClassByRowColumn();
          this.leftPopInColumnRecall();
        });
        this.toastrService.show('', $event.res_message, { duration: 2000, status: 'success' });
      }
    }
  }

  onBucketNoteEdit($event) {
    this.resetRefsChanges('bucket');
    if ($event.currentBucket) {
      this.currentBucket = $event.currentBucket;
      const currentBalanceTable = this.toTable.find(i => i.id === this.currentBucket.balance_id);
      if (currentBalanceTable) {
        const curNote = currentBalanceTable[this.currentBucket.bucket_name].bucketNote.find(
          note => note.id === $event.note_id,
        );
        curNote.note = $event.note_message;
        this.source.update(currentBalanceTable, {}).then(() => {
          this.addSelectedClassByRowColumn();
          this.leftPopInColumnRecall();
        });
      }
    }
  }

  onBucketNoteDelete($event) {
    if ($event.currentBucket) {
      this.currentBucket = $event.currentBucket;
      const currentBalance = this.toTable.find(i => i.id === this.currentBucket.balance_id);
      if (currentBalance) {
        currentBalance[this.currentBucket.bucket_name].badge.total--;
        currentBalance[this.currentBucket.bucket_name].bucketNote.splice(
          currentBalance[this.currentBucket.bucket_name].bucketNote.findIndex(note => note.id === $event.note_id),
          1,
        );
        this.source.update(currentBalance, {}).then(() => {
          this.addSelectedClassByRowColumn();
          this.leftPopInColumnRecall();
        });
      }
    }
  }

  onBucketChangeColor($event) {
    if ($event) {
      for (const index of Object.keys(this.toTable)) {
        const row = this.toTable[index];
        for (const prop of Object.keys(row)) {
          if (row[prop] && row[prop] !== null) {
            if (row[prop]['color'] === $event.old_color) {
              const item = this.toTable.find(i => i.id === row.id);
              if (item) {
                item[prop]['color'] = $event.color;
                item[prop]['balance_color'] = $event.color;
                item[prop]['label_date'] = $event.label_date;
                this.source.update(item, {}).then(() => {});
              }
            }
          }
        }
      }
    }
  }

  onBucketChangeColorLabel($event) {
    if ($event) {
      for (const index of Object.keys(this.toTable)) {
        const row = this.toTable[index];
        for (const prop of Object.keys(row)) {
          if (row[prop] && row[prop] !== null) {
            if (row[prop]['color'] === $event.color) {
              if (row[prop]['color_label'] && row[prop]['color_label']['label'] !== $event.label) {
                const item = this.toTable.find(i => i.id === row.id);
                if (item) {
                  item[prop]['color_label']['label'] = $event.label;
                  this.source.update(item, {}).then(() => {});
                }
              }
            }
          }
        }
      }
    }
  }

  onBalanceUpdateColor($event) {
    if ($event) {
      this.toTable.filter(item => {
        if (item.balance_color === $event.old_color) {
          item.balance_color = $event.color;
          item.label_date = $event.label_date;
          this.source.update(item, {}).then(() => {});
        }
        return item;
      });
    }
  }

  onBalanceUpdateColorLabel($event) {
    if ($event) {
      this.toTable.filter(item => {
        if (item.balance_color === $event.color) {
          if (item.balance_color_label && item.balance_color_label.label !== $event.label) {
            item.balance_color_label.label = $event.label;
            this.source.update(item, {}).then(() => {});
            return item;
          }
        }
      });
    }
  }

  onBalanceChangeColor($event) {
    this.toastrService.show('', 'The data successfully saved!', { duration: 2000, status: 'success' });
    for (const index of Object.keys(this.toTable)) {
      const row = this.toTable[index];
      if (row.id === $event.balance_id) {
        row.balance_color = $event.color;
        row.balance_color_label = $event.label;
        row.label_date = $event.label_date;
        this.source.update(row, {}).then(() => {
          this.leftPopInColumnRecall();
        });
        return;
      }
    }
  }

  saveBucketColor($event) {
    if ($event) {
      this.toastrService.show('', $event.message, { status: 'success', destroyByClick: true, duration: 3000 });
      this.toTable.filter(item => {
        if (item.id == $event.balance_id) {
          item[$event.bucket_name].color = $event.color;
          item[$event.bucket_name].color_label = $event.label;
          item[$event.bucket_name].label_date = $event.label_date;
          this.source.update(item, {}).then(() => {
            this.addSelectedClassByRowColumn();
            this.leftPopInColumnRecall();
          });
        }
        return item;
      });
    }
  }

  addSelectedClassByRowColumn() {
    setTimeout(() => {
      if (this.rowSelected && this.columnSelected) {
        const elementSelected = document.querySelector(
          `table tr:nth-child(${this.rowSelected}) td:nth-child(${this.columnSelected})`,
        );
        elementSelected?.classList.add('selected');
        elementSelected?.parentElement?.closest('tr')?.classList.add('selected');
      }
    }, 100);
  }

  onBucketClose(ref) {
    this.commonService.openChangesModal(this.bucketNoteChanged, ref);
    this.arDetailsService.bucketModalOpening.next(false);
    const currentBalance = this.toTable.find(i => i.id === this.currentBucket.balance_id);
    if (currentBalance) {
      currentBalance[this.currentBucket.bucket_name].balance = this.currentBucket.bucket_total;
      currentBalance[this.currentBucket.bucket_name].badge.new = 0;
      this.source.update(currentBalance, {}).then(() => {
        this.addSelectedClassByRowColumn();
      });
      this.arDetailsListService.arDetailsService
        .balanceBucketWatched(this.currentBucket.balance_id, this.currentBucket.bucket_name)
        .then(() => {});
    }
    if (this.isFreezingColumns) {
      this.leftPopInColumnRecall();
    }
  }

  onUserRowSelect($event, association?) {
    this.selectedRowData = $event;
    this.isSelectedRow = true;
    if (typeof association == 'undefined') {
      this.inboxService.checkedTask.next(null);
      return;
    }
    let associationLabel = association; // resident,balance,bucket
    let bucketType = '';
    if ((typeof association != 'undefined' && association?.includes('bucket')) || association?.includes('current')) {
      bucketType = association; // bucket_30,bucket_60 etc.
      associationLabel = 'bucket';
    }
    this.inboxService.checkedTask.next({
      residentId: $event.data.resident.id,
      balanceId: $event.data.id,
      taskAssociationLabel: associationLabel,
      bucketName: bucketType,
      facilityId: $event.data.facility.id,
      payerId: $event.data.payer.id,
    });
  }

  customFooterSeetings(id, status) {
    const tableHead = this.el.nativeElement.getElementsByTagName('thead')[1];
    if (tableHead) {
      const rows = tableHead.getElementsByClassName('col-' + id);
      const displayStyle = status ? 'revert' : 'none';
      for (let i = 0; i < rows.length; i++) {
        this.renderer.setStyle(rows[i], 'display', displayStyle);
      }
    }
  }

  setCustomItem(value) {
    if (parseFloat(value) == 0) {
      return '-';
    } else if (value < 0) {
      return '-$' + this.commasFormatString(Math.round(value.substring(1)));
    } else {
      return '$' + this.commasFormatString(Math.round(value));
    }
  }

  commasFormatString(value) {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  onOptionClick($event) {
    this.loading = true;
    this.sortOptions.forEach(item => {
      if (item.id === $event) {
        item.state = '1';
      } else {
        item.state = '0';
      }
    });
    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.SORT_SETTINGS, this.sortOptions);
    this.arAgingSort($event);
  }

  arAgingSort($event) {
    if (
      this.sortOptions
        .find(i => i.id === $event)
        .name.toLowerCase()
        .includes('payer type')
    ) {
      this.arDetailsListService.arDetailsService.arDetailFilters.order_by = null;
      const filtersArray = JSON.parse(
        JSON.stringify(this.arDetailsListService.arDetailsService.onArPageFiltersChange.getValue()),
      );
      if (filtersArray.length) {
        const orderBy = filtersArray.find(i => i.filter === 'order_by');
        if (orderBy && orderBy.value) {
          filtersArray.find(i => i.filter === 'order_by').value = null;
          this.arDetailsListService.arDetailsService.onArPageFiltersChange.next(filtersArray);
        }
      }
      const filters = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING);
      if (filters && filters.some(i => i.filter === 'order_by')) {
        filters.find(i => i.filter === 'order_by').value = null;
        this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, filters);
      }
    }
    this.arDetailsListService.arDetailsService.arDetailFilters.sorting_id = this.StorageServiceSortData();
    this.arDetailsListService.arDetailsService.arDetailFilters.page = 1;
    this.resetPaginationData();
    this.arDetailsListService.arDetailsService.getArDetails();
  }

  StorageServiceSortData() {
    const sortData = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.SORT_SETTINGS);
    if (sortData) {
      const parseData: Array<SettingResponse> = sortData;
      return parseData.find(i => i.state === '1').id;
    }
    return null;
  }

  onSortClick() {
    this.dialogService.open(this.sortSettings, this.config);
  }

  /**
   * Multi color bucket amount enable
   * @param $event
   */
  enableColorMode($event: ColorObject) {
    if ($event.hex_color === null) {
      this.arDetailsService.multiColorMode.next(null);
    } else {
      this.arDetailsService.multiColorMode.next($event);
    }
  }

  onBucketAttach(data: any) {
    this.loading = true;
    this.arDetailsListService.arDetailsService.getArDetails();
    this.toTable.filter(item => {
      if (item.id == data.balance_id) {
        if (data.current_bucket === 'balance') {
          item.workflow = data.workflow;
        } else {
          item[data.current_bucket].workflow = data.workflow;
        }
        this.source.update(item, {}).then(() => {
          this.addSelectedClassByRowColumn();
        });
      }
      return item;
    });
    this.loading = false;
  }

  /**
   * Disable multicolor bucket amount
   * use in context menu click
   * and
   * escape button press
   * @param $event
   */
  public clearBulkUpdate($event) {
    if (this.arDetailsService.multiColorMode.value) {
      $event.preventDefault();
      this.arDetailsService.multiColorMode.next(null);
      this.colorLabel.btnOnChangeColorLabel({ hex_color: null, label: null });
    }
    if (this.arDetailsService.bulkNotes.value) {
      $event.preventDefault();
      this.arDetailsService.bulkNotes.next(null);
      this.colorLabel.OnRemoveNote(null);
    }
    if (this.arDetailsService.bulkWorkflows.value) {
      $event.preventDefault();
      this.arDetailsService.bulkWorkflows.next(null);
      this.colorLabel.OnRemoveWorkflow(null);
      // refresh list to show balance/bucket workflows on table
      this.arDetailsListService.arDetailsService.getArDetails();
    }
  }

  /**
   * Color Lable component
   */
  @ViewChild(BulkUpdateColorComponent) colorLabel: BulkUpdateColorComponent;

  /*
  |==================================
  | Global Filter Start from here
  |==================================
   */
  onSelectFilter($event: FilterObject) {
    this.resetArDetailsFilter();
    if ($event.data === '[]') {
      $event.data = JSON.parse('[{"value":[],"filter":"facilities"}]');
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, [
        { value: [], filter: 'facilities' },
      ]);
    }
    if (this.commonService.isJSON($event.data)) {
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, JSON.parse($event.data));
    } else {
      this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, $event.data);
      $event.data = JSON.stringify($event.data);
    }
    if ($event.columnSetting) {
      if ($event.columnSetting.length > 0) {
        this.arDetailsColumnSettings = JSON.parse(JSON.stringify($event.columnSetting));
        this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS, this.arDetailsColumnSettings);
        this.setAutoShowHideColumn();
      }
    }
    if (JSON.parse($event.data).length > 0) {
      this.arDetailsService.onArPageFiltersChange.next(JSON.parse($event.data));
    } else {
      this.arDetailsService.onArPageFiltersChange.next(JSON.parse('[{"value":[],"filter":"facilities"}]'));
    }
  }
  onClearFilter($event: any) {
    this.resetPaginationData(false);
    this.resetArDetailsExceptSort();
    const baseFilters = [{ value: '', filter: 'facility' }];
    const orderByFilters = this.arDetailsService.onArPageFiltersChange
      .getValue()
      .filter(obj => obj.filter.startsWith('order_by'));
    const toFilter = [...orderByFilters, ...baseFilters];
    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.TABLE_SORTING, orderByFilters);
    this.arDetailsService.saveStorageKeyByName(ARAgingStorageEnum.PAYER_TYPE_CHECKED, []);
    this.arDetailsService.onArPageFiltersChange.next(toFilter);
  }
  private resetArDetailsFilter() {
    this.arDetailsService.arDetailFilters = {
      page: 1,
      per_page: 25,
      facility: null,
      discharged_date: null,
      resident: null,
      payer_desc: null,
      payer_type: null,
      order_by_insurance: null,
      workflow: null,
      search: null,
      resident_id: null,
      facilities: null,
    };
  }

  private resetArDetailsExceptSort() {
    const result: ArDetailsFilter = {
      discharged_date: undefined,
      facilities: [],
      facility: undefined,
      order_by_insurance: undefined,
      page: undefined,
      payer_desc: undefined,
      payer_type: undefined,
      per_page: undefined,
      resident: undefined,
      resident_id: '',
      search: undefined,
      workflow: undefined,
      hiddenBuckets: null,
    };

    for (const key in this.arDetailsService.arDetailFilters) {
      if (key.startsWith('order_by') || key === 'per_page' || key === 'sorting_id') {
        result[key] = this.arDetailsService.arDetailFilters[key];
      } else if (key === 'facilities' || key === 'insurance_companies') {
        result[key] = [];
      } else if (key === 'payer_type') {
        result[key] = '[]';
      } else {
        result[key] = null;
      }
    }

    this.arDetailsService.arDetailFilters = { ...result };
  }

  onDialogClose() {
    this.addSelectedClassByRowColumn();
    this.initHighlight = false;
    this.highlightedNoteId = null;
    this.highlightedBucketNoteId = null;
    this.curLocation.replaceState('/pages/ar-aging');
  }

  onCustomFilterApply($event: any) {
    this.resetArDetailsExceptSort();
    let toFilter = this.arDetailsService.onArPageFiltersChange
      .getValue()
      .filter(obj => obj.filter.startsWith('order_by'));
    if (toFilter.length === 0) {
      toFilter = JSON.parse('[{"value":[],"filter":"facilities"}]');
    }
    this.arDetailsService.onArPageFiltersChange.next(toFilter);
  }

  initPopover() {
    setTimeout(_ => {
      this.checkPopover(
        'col-bucket-subtotal',
        5,
        'bucketSubTotalInfo',
        'bucketSubTotalBlock',
        this.getBucketSubTotalPopover(),
      );
    }, 1000);
  }

  private checkPopover(
    titleClass: string,
    popoverInitIndex: number,
    divClass: string,
    popoverClass: string,
    popoverContent: string,
  ) {
    const column = document.getElementsByClassName(titleClass);
    if (!column || column.length === 0) return;

    const childColumn = column[0].getElementsByClassName('angular2-smart-title');

    if (this.popoverInit[popoverInitIndex] !== 0) {
      if (this.popoverInit[popoverInitIndex] !== childColumn[0].innerHTML.length) {
        return;
      }
    }

    if (this.popoverInit[popoverInitIndex] === 0) {
      this.popoverInit[popoverInitIndex] = childColumn[0].innerHTML.length;
    }
    childColumn[0].innerHTML += popoverContent;

    const element = document.getElementsByClassName(divClass);

    if (!element || element.length === 0) return;

    element[0].addEventListener('mouseover', function (event) {
      event.stopPropagation();
      document.getElementsByClassName(popoverClass)[0].classList.add('show');
    });
    element[0].addEventListener('mouseout', function (event) {
      event.stopPropagation();
      document.getElementsByClassName(popoverClass)[0].classList.remove('show');
    });
  }

  private getBucketSubTotalPopover() {
    return (
      '<div class="bucketSubTotalInfo position-relative" nbPopover="bucketSubTotalPopover">' +
      '<img src="./assets/images/question-mark-circle-outline.svg">' +
      '<div class="hide position-absolute bucketSubTotalBlock">' +
      '   <p class="title"><b>Subtotal of currently visible buckets</b></p>' +
      '   <hr>' +
      '   <ul class="bucket_ul">' +
      '     <li>This column shows the <b>total only for buckets (e.g. 30, 60, 90 etc.) ' +
      ' that are currently visible</b>. If you <b>hide</b> a bucket column, it will be ' +
      '<b>excluded</b> from this total.</b></li>' +
      '     <li>For example, if you hide the Current and 30-day buckets in the <b>Show/Hide <i class="fas fa-eye-slash"></i> menu</b>,' +
      ' then this column will exclude the Current and 30-day buckets from its calculation. ' +
      'It will show the total only for buckets that are 60 days and older.' +
      '     </li>' +
      '     <li>This column is useful if you want to <b>see the total AR only for the aging columns you care about</b>, ' +
      'and exclude all the other aging columns  from the total.' +
      '     </li>' +
      '     <li>(If all buckets are visible on the the Show/Hide <i class="fas fa-eye-slash"></i> ' +
      'menu, then this column will show the same amounts as the regular Total column.)' +
      '     </li>' +
      '   </ul>' +
      ' </div>' +
      '</div>'
    );
  }

  public arTableHeight: string = '100vh';

  private setTableMaxHeight() {
    const navHeight = document.querySelector('nav')?.offsetHeight || 0;
    const headerHeight = document.querySelector('.arPageHeader')?.clientHeight || 0;
    this.arTableHeight = `calc(100vh - ${navHeight + headerHeight + 55}px)!important`;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.setTableMaxHeight();
  }

  private initCustomFilterChoices() {
    if (this.filterService.insuranceCompanies.getValue().length === 0) {
      this.arDetailsService.getArFilter('insurance', []).then(data => {
        this.filterService.insuranceCompanies.next(data);
      });
    }

    if (this.filterService.payerNames.getValue().length === 0) {
      this.arDetailsService.getArFilter('payers', []).then(data => {
        this.filterService.payerNames.next(data);
      });
    }

    if (this.filterService.payerTypes.getValue().length === 0) {
      this.arDetailsService.getArFilter('payer_types', []).then(data => {
        this.filterService.payerTypes.next(data);
      });
    }
  }

  onBalanceCreateTask($event, ref) {
    this.createTaskFormChange = false;
    this.inboxService.checkedTask.next({
      residentId: $event.resident.id,
      balanceId: $event.id,
      taskAssociationLabel: 'balance',
    });

    const config = { ...this.config, closeOnBackdropClick: false, closeOnEsc: false };
    this.createTaskRef = this.dialogService.open(this.createEditTask, config);
    this.isCreateTaskRefOpen = true;
    this.subscriptions$.add(
      this.createTaskRef.onBackdropClick.subscribe(event => {
        this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
      }),
    );
    this.subscriptions$.add(
      this.createTaskRef.onClose.subscribe(_ => {
        this.resetRefsChanges('createTask', true);
      }),
    );
  }

  onBucketCreateTask($event, ref) {
    this.createTaskFormChange = false;
    this.inboxService.checkedTask.next({
      residentId: $event.balanceResident.id,
      balanceId: $event.balance_id,
      taskAssociationLabel: 'bucket',
      bucketName: $event.bucket_name,
    });

    const config = { ...this.config, closeOnBackdropClick: false, closeOnEsc: false };
    this.createTaskRef = this.dialogService.open(this.createEditTask, config);
    this.isCreateTaskRefOpen = true;
    this.subscriptions$.add(
      this.createTaskRef.onBackdropClick.subscribe(event => {
        this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
      }),
    );
    this.subscriptions$.add(
      this.createTaskRef.onClose.subscribe(_ => {
        this.resetRefsChanges('createTask', true);
      }),
    );
  }

  setDataforTaskModal(data, assocation) {
    const taskObj = {};
    taskObj['residentId'] = data.resident.id;
    taskObj['taskAssociationLabel'] = assocation;
    if (assocation == 'bucket' || assocation == 'balance') {
      taskObj['balanceId'] = data.id;
      if (assocation == 'bucket') {
        taskObj['bucketName'] = data.bucketName;
      }
    } else if (assocation == 'facility') {
      taskObj['facilityId'] = data.facility.id;
    } else if (assocation == 'payer' || assocation == 'payer_type') {
      taskObj['payerId'] = data.payer.id;
      taskObj['payerDesc'] = data.payer.name;
      if (assocation == 'payer_type') {
        taskObj['payerDesc'] = data.payer.type;
      }
    }
    this.inboxService.checkedTask.next(taskObj);
  }

  enableBulkNotes($event) {
    if ($event === null || $event === '') {
      this.arDetailsService.bulkNotes.next(null);
    } else {
      this.arDetailsService.bulkNotes.next($event);
    }
  }

  enableBulkWorkflowTrigger($event: WorkflowObject) {
    if ($event.name === '') {
      this.arDetailsService.bulkWorkflows.next(null);
    } else {
      this.arDetailsService.bulkWorkflows.next($event);
    }
  }

  updateHiddenColumns() {
    const columns = this.arDetailsService.getStorageKeyByName(ARAgingStorageEnum.COLUMN_SETTINGS);
    const bucketCol = this.calculateBucketSubTotals(columns);
    this.getHiddenColumns(bucketCol);
  }
  resetPinColumns() {
    setTimeout(() => {
      this.addLeftPropInColumns();
    }, 0);
  }
  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (
      this.checkPageClose &&
      (this.balanceNoteChanged || this.bucketNoteChanged || this.taskNoteChanged || this.createTaskFormChange)
    ) {
      event.preventDefault();
      event.returnValue =
        'You made changes that are not yet saved. Either go back, or discard the changes and proceed.';
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscapeKeyPress(event: KeyboardEvent) {
    this.changeRef.detach();
    if (this.commonService.getCustomTextLinkRef()) {
      this.reattachChangeRef();
      return;
    }
    if (this.isCreateTaskRefOpen) {
      this.commonService.openChangesModal(this.createTaskFormChange, this.createTaskRef);
      return;
    }
    if (this.isTaskRefOpen) {
      this.commonService.openChangesModal(this.taskNoteChanged, this.taskRef);
      return;
    }
    if (this.isBalanceRefOpen) {
      this.commonService.openChangesModal(this.balanceNoteChanged, this.balanceRef);
      return;
    }
    if (this.isBucketRefOpen) {
      this.commonService.openChangesModal(this.bucketNoteChanged, this.bucketRef);
      return;
    }
    const wfTriggerRef = this.commonService.getWorkflowTriggerDialogRef();
    if (wfTriggerRef) {
      wfTriggerRef.close();
    }
    this.clearBulkUpdate(event);
    this.reattachChangeRef();
  }
  reattachChangeRef() {
    setTimeout(() => {
      this.changeRef.reattach();
    }, 100);
  }
  resetRefsChanges(type: string, closeRef?: boolean) {
    this.checkPageClose = false;
    if (closeRef) {
      this.resetModalRefs(type);
    }
  }

  resetModalRefs(type: string) {
    switch (type) {
      case 'createTask':
        this.isCreateTaskRefOpen = false;
        break;
      case 'taskEdit':
        this.isTaskRefOpen = false;
        break;
      case 'balance':
        this.isBalanceRefOpen = false;
        break;
      case 'bucket':
        this.isBucketRefOpen = false;
        break;
    }
  }
}
