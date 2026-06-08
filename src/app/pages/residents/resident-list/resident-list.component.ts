import { Component, HostListener, OnDestroy, OnInit, ViewChild, TemplateRef } from '@angular/core';
import {
  ResidentData,
  ResidentsRequest,
  SingleResident,
  PaginationData,
  PatientsStorageEnum,
} from '../../../@core/data/resident';
import { UntypedFormControl } from '@angular/forms';
import { LocalDataSource } from 'angular2-smart-table';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonFunctions } from '../../../@core/data/common';
import { CurrencyPipe } from '@angular/common';
import { NotificationService } from '../../../@core/mock/notification';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { SearchComponent } from '../../../exportComponents/search/search.component';
import { CanComponentDeactivate } from '../../../@core/interfaces/can-deactivate-page.guard';
import { ConfirmDialogComponent } from '../../../exportComponents/confirm-dialog/confirm-dialog.component';
import { Subscription } from 'rxjs';
@Component({
  standalone: false,
  selector: 'ngx-resident-list',
  templateUrl: './resident-list.component.html',
  styleUrls: ['./resident-list.component.scss'],
})
export class ResidentListComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  private subscriptions$ = new Subscription();
  dataNotFound: boolean;
  scrollTop = () => {
    this.commonFunctions.scrollToTop('bottomScrollDark');
    this.loading = true;
  };
  residentList = true;
  residentId;
  noteId;
  searchControl = new UntypedFormControl();
  source: LocalDataSource = new LocalDataSource();
  loading: boolean = true;
  tableSettings = {
    actions: {
      add: false,
      delete: false,
      edit: false,
    },
    pager: {
      display: false,
      perPage: this.residentService.residentFilter.per_page || 25,
    },
    noDataMessage: '',
    hideSubHeader: true,
    columns: {
      name: {
        title: 'Name and ID',
        width: '300px',
        editable: false,
        isFilterable: false,
        isSortable: false,
        valuePrepareFunction: (value, column) =>
          `${this.commonFunctions.getUserName(
            column.getRow().getData().last_name,
            column.getRow().getData().first_name,
            true,
          )} ${column.getRow().getData().resident_id ? '(' + column.getRow().getData().resident_id + ')' : ''}`,
      },
      birth_date: {
        title: 'DOB',
        width: '150px',
        editable: false,
        isFilterable: false,
        type: 'html',
        valuePrepareFunction: value =>
          `<p class="text-right m-0"> ${value ? this.commonFunctions.dateConvert(value) : '-'} </p>`,
      },
      total: {
        title: 'AR Total',
        width: '150px',
        editable: false,
        isFilterable: false,
        isSortable: false,
        type: 'html',
        valuePrepareFunction: (value, column) => {
          if (parseFloat(column.getRow().getData()?.balance?.total) < 0) {
            return `<p class="text-right m-0 "><span class="creditAmountClass">${
              this.currencyPipe.transform(column.getRow().getData().balance.total, 'USD', 'symbol', '1.2-2') || ''
            }</span></p>`;
          } else {
            return `<p class="text-right m-0">${
              this.currencyPipe.transform(column.getRow().getData().balance.total, 'USD', 'symbol', '1.2-2') || ''
            }</p>`;
          }
        },
      },
      facility: {
        title: 'Facility',
        width: '333px',
        editable: false,
        isFilterable: false,
        isSortable: false,
        valuePrepareFunction: (value, column) => column.getRow().getData().facility.name,
      },
      discharged_date: {
        title: 'DC',
        width: '150px',
        editable: false,
        isFilterable: false,
        isSortable: false,
        type: 'html',
        valuePrepareFunction: value =>
          `<p class="text-right m-0"> ${value ? this.commonFunctions.dateConvert(value) : ''}</p>`,
      },
    },
  };
  pageData: ResidentsRequest;
  public residentTableHeight: string = '100vh';
  config = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  dialogRef;
  currentPage: PaginationData = { current_page: 1, per_page: 25 };
  @ViewChild('residentTableView') residentTableView;
  @ViewChild('addResident') addResident: TemplateRef<any>;
  @ViewChild(SearchComponent) customSearch: SearchComponent;
  residentNoteChanged: boolean = false;
  constructor(
    public residentService: ResidentData,
    private router: Router,
    private activateRoute: ActivatedRoute,
    private commonFunctions: CommonFunctions,
    private currencyPipe: CurrencyPipe,
    private notificationService: NotificationService,
    private dialogService: NbDialogService,
    private toastrService: NbToastrService,
  ) {}

  ngOnInit(): void {
    this.setTableMaxHeight();
    this.setupAutoPerPage();
    const currentPage = this.residentService.getStorageKeyByName(PatientsStorageEnum.PAGINATION_DATA);
    if (currentPage) {
      this.currentPage = currentPage;
    }

    this.residentService.cachedUrl = null;
    this.subscriptions$.add(
      this.activateRoute.params.subscribe(params => {
        if (params && params.id) {
          this.residentList = false;
          this.residentId = params.id;
          if (params.note_id) {
            this.noteId = params.note_id;
            this.subscriptions$.add(this.notificationService.toggleNotification(this.noteId, 'note', 1).subscribe());
          }
        } else {
          this.residentList = true;
          this.residentId = null;
          this.searchControl.setValue(this.residentService.residentFilter.search);
          this.subscriptions$.add(
            this.residentService.getResidentsData.subscribe(data => {
              if (data !== null) {
                this.pageData = data;
                this.dataNotFound = this.pageData.data.length <= 0;
                setTimeout(() => {
                  this.source.getPaging().perPage = Number(this.pageData?.per_page || 25);
                  this.source.load(this.pageData.data).then(() => (this.loading = false));
                  this.commonFunctions.removeActiveRow(this.residentTableView);
                  this.setTableMaxHeight();
                }, 300);
              }
            }),
          );

          this.residentService.getResidents();
        }
      }),
    );

    this.subscriptions$.add(
      this.activateRoute.queryParams.subscribe(params => {
        if (params && params.id && params.note_id) {
          this.residentList = false;
          this.residentId = params.id;
          this.noteId = params.note_id;
          this.subscriptions$.add(this.notificationService.toggleNotification(this.noteId, 'note', 1).subscribe());
        }
      }),
    );
  }
  onResidentSearch($event) {
    if ($event !== null) {
      this.residentService.residentFilter.search = $event;
      this.residentService.residentFilter.page = this.currentPage?.current_page || 1;
      if ($event !== '') {
        this.residentService.residentFilter.page = 1;
      }
      this.residentService.getResidents();
    }
  }
  pageChange($event) {
    this.scrollTop();
    this.residentService.residentFilter.page = $event;
    this.currentPage.current_page = $event;
    this.savePaginationData();
    this.residentService.getResidents();
  }
  setPerPage(count) {
    if (this.source.getPaging().perPage === count) {
      return;
    }
    this.scrollTop();
    this.residentService.residentFilter.per_page = count;
    this.currentPage.per_page = count;
    this.source.getPaging().perPage = count;
    this.savePaginationData();
    this.residentService.getResidents();
  }
  setupAutoPerPage() {
    const paginationData: PaginationData = {
      per_page: 25,
      current_page: 1,
    };
    const savedPageData = this.residentService.getStorageKeyByName(PatientsStorageEnum.PAGINATION_DATA);
    if (savedPageData) {
      paginationData.per_page = savedPageData.per_page;
      paginationData.current_page = savedPageData.current_page;
      this.currentPage = paginationData;
    } else {
      this.residentService.saveStorageKeyByName(PatientsStorageEnum.PAGINATION_DATA, paginationData);
    }
    this.residentService.residentFilter.page = Number(paginationData?.current_page || 1);
    this.residentService.residentFilter.per_page = paginationData?.per_page ? paginationData.per_page.toString() : '1';
  }
  savePaginationData() {
    this.residentService.saveStorageKeyByName(PatientsStorageEnum.PAGINATION_DATA, this.currentPage);
  }

  onResidentShow($event) {
    // if ($event.action === 'show') {
    this.router.navigate(['pages/residents', { id: $event.data.id }]);
    // }
  }

  private setTableMaxHeight() {
    const navHeight = document.querySelector('nav')?.offsetHeight || 0;
    this.residentTableHeight = `calc(100vh - ${navHeight - 1 + 100}px)!important`;
  }
  createResident() {
    this.dialogRef = this.dialogService.open(this.addResident, this.config);
  }
  saveResident($event) {
    this.residentService
      .saveResident($event)
      .then(data => {
        this.toastrService.show('', data.message, { duration: 2000, status: 'success' });
        this.dialogRef.close();
        this.customSearch.customSearch(data.data.resident_id);
        this.onResidentSearch(data.data.resident_id);
      })
      .catch(error => {
        this.toastrService.show('', 'Failed to save resident', { duration: 2000, status: 'danger' });
      });
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
    this.residentNoteChanged = false;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.setTableMaxHeight();
  }

  canDeactivate(): Promise<boolean> {
    if (this.residentNoteChanged) {
      return new Promise(resolve => {
        const changeRef = this.dialogService.open(ConfirmDialogComponent, {});
        this.subscriptions$.add(
          changeRef.onClose.subscribe(result => {
            if (result === 'discard') {
              resolve(true);
              this.residentNoteChanged = false;
            }
          }),
        );
      });
    } else {
      return Promise.resolve(true);
    }
  }
}
