import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {
  AttachPositions,
  User,
  UserData,
  UserItem,
  UserPermissionsCount,
  UserPosition,
} from '../../../@core/data/users';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { Router } from '@angular/router';
import { CommonFunctions } from '../../../@core/data/common';
import { CommentsAllowed, FacilitiesData } from '../../../@core/data/facilitie';
import { AbsentFacilitiesByPosition, CPFilters, UserPageStorageEnum, UserTableService } from '../user-table.service';
import { Subject, Subscription } from 'rxjs';
import { CompanyPositionTableService } from '../company-position-table.service';
import { LocalDataSource } from 'angular2-smart-table';
import { ArDetails, ArDetailsRequest, PaginationData } from '../../../@core/data/ar-details';
import { CommonRequest } from '../../../@core/data/common-request';
import _ from 'lodash';
import { StorageService } from '../../../@core/utils/storage.service';
@Component({
  standalone: false,
  selector: 'ngx-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class UserListComponent implements OnInit, OnDestroy, AfterViewInit {
  private subscriptions$ = new Subscription();
  checkedUser?: UserItem;
  loading: boolean = true;
  userList: Array<UserItem>;
  absentFacilities: AbsentFacilitiesByPosition[];
  absentBiller: CommentsAllowed[];
  mainAdmin;
  deletedUser;
  confirmButtonLoading: boolean;
  _onTableFilterChange: Subscription;
  userPositions: UserPosition[];
  facilities;
  errorHeight = 43;
  errorShowMoreBtn: boolean;
  companyPositionsSettings;
  companyPositionsSource: LocalDataSource = new LocalDataSource();
  _onCompanyPositionsSource: Subscription;
  _onCPFilterChange: Subject<CPFilters[]> = new Subject<CPFilters[]>();
  downloadLoading: boolean;
  isAdmin: boolean;
  paginationTotal: number;
  paginationData: PaginationData = {
    per_page: 25,
    current_page: 1,
  };
  @ViewChild('contentTemplate') contentTemplate: TemplateRef<any>;
  @ViewChild('deleteMainAdmin') deleteMainAdmin: TemplateRef<any>;
  @ViewChild('companyPositionsRef') companyPositionsRef: TemplateRef<any>;
  @ViewChild('deleteUser') deleteUser: TemplateRef<any>;
  @ViewChild('userListTableView') userListTableView;
  @ViewChild('supportWindow') supportWindow;
  @ViewChild('absentFacilitiesEl') absentFacilitiesEl: ElementRef;
  @ViewChild('downloadZipLink') private downloadZipLink: ElementRef;
  _onDeleteEvent: Subscription = new Subscription();
  _onActivateEvent: Subscription = new Subscription();
  _onEditEvent: Subscription = new Subscription();
  roleSort: boolean = false;
  nameSort: boolean = true;
  userPermissionsCount: UserPermissionsCount = { main_tasks_admin: 0, workflow_templates_editor: 0 };
  public userTableHeight: string = '100vh';
  private readonly userEmailArProactive = 'workflowsadmin@arproactive.com';
  onDeleteLoading: boolean = false;
  userPermissions: boolean = true;
  tableVisible: boolean = true;
  constructor(
    private service: UserData,
    public dialogService: NbDialogService,
    private toastrService: NbToastrService,
    private router: Router,
    public commonFunctions: CommonFunctions,
    public userTableService: UserTableService,
    public facilitiesService: FacilitiesData,
    private companyTableService: CompanyPositionTableService,
    private commonRequests: CommonRequest,
  ) {}
  ngOnInit(): void {
    this.loadUserPermissions();
    this.setPaginationData();
    this.setTableMaxHeight();
    this.subscriptions$.add(
      this.companyPositionsSource.onChanged().subscribe(change => {
        if (change.action === 'filter') {
          if (change.filter.length) {
            this.companyTableService.setFilterToSubject(change.filter[0]);
          } else {
            if (this.userTableService.companyPositionFilters.getValue().length) {
              this.userTableService.companyPositionFilters.next([]);
            }
          }
          this.companyPositionsSource.reset();
        }
      }),
    );
    this.subscriptions$.add(
      this.userTableService.companyPositionFilters.subscribe(filters => {
        if (this.companyTableService.initialTableData) {
          const tableData = _.cloneDeep(this.companyTableService.initialTableData);
          this.companyPositionsSource.load(this.companyTableService.filterCPArray(tableData, filters));
        }
      }),
    );
    this.isAdmin = JSON.parse(StorageService.getItem('ARP-user')).roles.includes('admin');
    this.userTableService.setTableFiltersValue();

    if (!this.commonFunctions.mainAdmin) {
      this.commonRequests.mainTaskAdmin().then(res => {
        this.commonFunctions.mainAdmin = res;
        this.mainAdmin = this.commonFunctions.mainAdmin;
        this.mainAdmin.email =
          this.commonFunctions.mainAdmin.parent_emails.length > 0
            ? this.commonFunctions.mainAdmin.parent_emails[0]
            : this.commonFunctions.mainAdmin.email;
      });
    } else {
      this.mainAdmin = this.commonFunctions.mainAdmin;
      this.mainAdmin.email =
        this.commonFunctions.mainAdmin.parent_emails.length > 0
          ? this.commonFunctions.mainAdmin.parent_emails[0]
          : this.commonFunctions.mainAdmin.email;
    }
    // if (!this.commonFunctions.mainAdmin) {
    // this.arDetails.mainTaskAdmin().then((res) => {
    //   this.commonFunctions.mainAdmin = res;
    // if (this.commonFunctions.mainAdmin) {
    //   this.mainAdmin = this.commonFunctions.mainAdmin.parent_emails.length
    //   > 0 ? this.commonFunctions.mainAdmin.parent_emails[0]
    //     : this.commonFunctions.mainAdmin.email;
    // }

    // });
    // }
    this.getUserData();
    this.subscriptions$.add(this.userTableService.filterChangeSubscribe());
    this.subscriptions$.add(this.filterChangeSubscribe());
    this.requestsQueue().then(() => {
      this.absentFacilities = this.userTableService.getAbsentFacilities(this.userPositions);
      if (this.absentFacilities && this.absentFacilities.length > 0) {
        setTimeout(() => {
          if (this.absentFacilitiesEl && this.absentFacilitiesEl.nativeElement.scrollHeight - 10 > this.errorHeight) {
            this.errorShowMoreBtn = true;
          }
        }, 100);
      }
      this.userPositions = this.userPositions.sort(function (a, b) {
        if (a.name < b.name) {
          return -1;
        }
        if (a.name > b.name) {
          return 1;
        }
        return 0;
      });
      this.facilities = this.facilities
        .sort(function (a, b) {
          if (a.name < b.name) {
            return -1;
          }
          if (a.name > b.name) {
            return 1;
          }
          return 0;
        })
        .filter(facility => facility.enabled === 1);
      this.setUserForCompanyPositions();
    });

    this.subscriptions$.add(
      this.userTableService.onDeleteEvent.subscribe(event => {
        this.onDeleteConfirm(event);
      }),
    );
    this.subscriptions$.add(
      this.userTableService.onActivateEvent.subscribe(event => {
        this.onRowClick(event);
      }),
    );
    this.subscriptions$.add(
      this.userTableService.onEditEvent.subscribe(event => {
        this.onRowClick(event);
      }),
    );

    this.subscriptions$.add(
      this.userTableService.source.onChanged().subscribe(change => {
        if (change.action === 'filter') {
          this.userTableService.source.getFilteredAndSorted().then(res => {
            this.paginationData.current_page = 1;
            this.paginationTotal = res.length;
            this.userTableService.source.setPage(1);
          });
        }
      }),
    );
  }
  setUserForCompanyPositions() {
    if (this.userList) {
      this.convertDataForCompanyGPositions();
    } else {
      this.getUserData();
      setTimeout(() => {
        this.setUserForCompanyPositions();
      }, 3000);
    }
  }
  reportDownload(format: string) {
    this.downloadLoading = true;
    this.service.companyReport(format).then(res => {
      this.commonFunctions.downloadFile(
        res,
        `Company_Positions-${this.commonFunctions.getTimezone()}`,
        this.downloadZipLink,
        format,
      );
      setTimeout(() => (this.downloadLoading = false), 300);
    });
  }
  ngAfterViewInit() {}
  rolePopup() {
    setTimeout(() => {
      const nameField = document.getElementsByClassName('filter-Name')[0] as any;
      if (nameField) {
        nameField.focus();
      }
    });
    const column = document.getElementsByClassName('roleColumn');
    column[0].innerHTML +=
      '<div class="roleInfo position-relative" nbPopover="roleInfoPopover">' +
      '<img src="./assets/images/question-mark-circle-outline.svg">' +
      '<div class="hide position-absolute popoverBlock">\n' +
      '   <p><b>Admins</b> can access:</p>\n' +
      '   <ul>\n' +
      '     <li><b>All Facilities</b></li>\n' +
      '     <li><b>Users page</b> - add/edit Users</li>\n' +
      '     <li><b>Setting page</b> - add/edit site Settings</li>\n' +
      '     <li><b>Uploads page</b> - upload data files from practice software into Workflows</li>\n' +
      '     <li><b>Due Dates</b> - can edit the Due Date on any Task, even if they are not the Owner</li>\n' +
      '     <li><b>Owners</b> - can reassign any Task to another Owner</li>\n' +
      '   </ul>\n' +
      '   <hr>\n' +
      '   <p><b>Staff</b> can access:</p>\n' +
      '   <ul class="mb-3">\n' +
      '     <li><b>Their Facilities only</b> - the Facilities assigned to them under Facility Role</li>\n' +
      '     <li><b>Due Dates</b> - can edit the Due Date only on Tasks they created ' +
      '(but not on Tasks assigned to them in a Workflow).</li>\n' +
      '     <li><b>Owners</b> - can reassign Tasks only if the Task is presently assigned to them</li>\n' +
      '   </ul>\n' +
      '\n' +
      '   <p>Staff <b>cannot</b> access: </p>\n' +
      '   <ul>\n' +
      '     <li><b>Users page</b> - add/edit Users</li>\n' +
      '     <li><b>Setting page</b> - add/edit site Settings</li>\n' +
      '     <li><b>Uploads page</b> - upload data files from practice software into Workflows</li>\n' +
      '   </ul>\n' +
      ' </div>' +
      '</div>';
    const element = document.getElementsByClassName('roleInfo');
    element[0].addEventListener('click', function (event) {
      event.stopPropagation();
      document.getElementsByClassName('popoverBlock')[0].classList.toggle('show');
    });
    setTimeout(() => {
      const roleColumn = document.getElementsByClassName('roleColumn')[0];
      if (roleColumn != undefined && roleColumn != null) {
        const roleColTitle = roleColumn.getElementsByTagName('angular2-smart-table-title')[0];
        roleColTitle.addEventListener('click', () => {
          this.roleSort = !this.roleSort;
          this.userTableService.source.setSort([{ field: 'role', direction: this.roleSort ? 'asc' : 'desc' }]);
        });
      }

      const nameColumn = document.getElementsByClassName('userNameColumn')[0];
      if (nameColumn != undefined && nameColumn != null) {
        const roleColTitle = nameColumn.getElementsByTagName('angular2-smart-table-title')[0];
        roleColTitle.addEventListener('click', () => {
          this.nameSort = !this.nameSort;
          this.userTableService.source.setSort([{ field: 'name', direction: this.nameSort ? 'asc' : 'desc' }]);
        });
      }
    }, 200);
    document.getElementById('userListPage').addEventListener('click', function () {
      document.getElementsByClassName('popoverBlock')[0].classList.remove('show');
    });
  }
  filterChangeSubscribe(): Subscription {
    return this.companyPositionsSource.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        change.filter.map(item => {
          // this.service.userListFilter[item.field] = item.search;
        });
      }
    });
  }
  openCompanyPositions() {
    this.companyPositionsSource.setFilter(this.userTableService.companyPositionFilters.getValue());

    this.dialogService.open(this.companyPositionsRef, this.userTableService.config);
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
    this.userTableService.companyPositionFilters.next([]);
  }

  async requestsQueue() {
    this.facilities = await this.facilitiesService.getFacilities(false, !this.isAdmin).toPromise();
    await this.getUserPositions();
  }
  async getUserPositions() {
    this.userPositions = await this.service.getPositions();
  }
  /**
   * Get UserList by API
   * Set main Admin Variable
   * Generate user list for table
   * Load List to table
   * Remove Active row from table
   */
  getUserData() {
    this.service.getUsersAll(true).then(data => {
      this.userList = data.map(item => this.userTableService.userDataForTable(item));
      this.paginationTotal = this.userList.length;
      const totalPages = this.calcPageCount();
      if (
        (totalPages == 0 && this.paginationData.current_page == 0) ||
        (totalPages > 0 && this.paginationData.current_page > totalPages)
      ) {
        this.pageChange(1);
      }
      this.userPermissionsCount = {
        main_tasks_admin: this.userList.filter(user => user.main_tasks_admin === true).length,
        workflow_templates_editor: this.userList.filter(user => user.workflow_templates_editor === true).length,
      };
      setTimeout(() => {
        this.userTableService.source.load(this.userList).then(res => {
          this.loading = false;
          this.userTableService.source.setPaging(this.paginationData.current_page, this.paginationData.per_page);
        });
        // TODO remove icon from action column
        this.commonFunctions.removeActiveRow(this.userListTableView);
        this.setTableMaxHeight();
      }, 300);
    });
  }
  onActivateUser(event) {
    // TODO activate event
  }
  /**
   * @param event
   * Call when delete icon click in UserTable
   */
  onDeleteConfirm(event): void {
    this.onDeleteLoading = true;
    const userEmail = event.data.parent_emails?.length ? event.data.parent_emails[0] : event.data.email;
    if (
      (userEmail == this.userEmailArProactive || event.data.parent_emails?.indexOf(this.userEmailArProactive) > -1) &&
      event.data.role == 'admin'
    ) {
      this.dialogService.open(this.deleteMainAdmin, this.userTableService.config);
      this.onDeleteLoading = false;
    } else {
      this.service.getUserById(event.data.id).then(user => {
        this.deletedUser =
          user.positions && user.positions.length > 0 ? this.userTableService.addUserPositionFieldToUser(user) : user;
        this.dialogService.open(this.deleteUser, this.userTableService.config);
        this.onDeleteLoading = false;
      });
    }
  }
  onDeleteUser(id, ref) {
    this.confirmButtonLoading = true;
    this.service.deleteUser(id, 'soft').then(
      res => {
        this.toastrService.show('', res.message, { duration: 2000, status: 'success' });
        this.userTableService.currentUser.id === id ? this.router.navigate(['auth/login']) : this.getUserData();
        this.onFormClose(ref);
      },
      error => {
        this.confirmButtonLoading = false;
        this.toastrService.show(error.detail.join(' \n'), error.title, {
          status: 'danger',
          destroyByClick: true,
          duration: 5000,
        });
      },
    );
  }
  onEditRow(id?: number) {
    this.subscriptions$.add(
      this.dialogService.open(this.contentTemplate, this.userTableService.config).onClose.subscribe(data => {
        this.checkedUser = undefined;
        this.deletedUser = undefined;
        this.confirmButtonLoading = false;
      }),
    );
  }
  onCustomAction(event) {
    if (event.action && event.action === 'edit') {
      this.onEditRow(event.id);
    }
  }
  onRowClick(event) {
    this.checkedUser = this.userList.find(user => user.id === event.data.id);
    this.onEditRow(this.checkedUser?.id);
  }
  onFormClose(ref?) {
    this.checkedUser = undefined;
    this.deletedUser = undefined;
    this.confirmButtonLoading = false;
    this.convertDataForCompanyGPositions();
    ref.close();
  }
  async onFormSubmit(user: User) {
    this.loading = true;
    this.getUserPositions().then(() => {
      this.absentFacilities = this.userTableService.getAbsentFacilities(this.userPositions);
      this.convertDataForCompanyGPositions();
    });
    this.getUserData();
    this.loading = false;
  }
  openSupportWindow() {
    this.dialogService.open(this.supportWindow, this.userTableService.config);
  }
  onCompanyPositionsSave($event: AttachPositions, ref) {
    this.service.attachPositionsToUsers($event).then(res => {
      this.toastrService.show('', res.message, { duration: 2000, status: 'success' });
      this.userPositions = res.positions;
      this.absentFacilities = this.userTableService.getAbsentFacilities(this.userPositions);
      this.convertDataForCompanyGPositions();
      ref.close();
    });
  }
  convertDataForCompanyGPositions() {
    this.companyPositionsSettings = this.companyTableService.setPositionsToSettings(
      this.userPositions,
      this.userList,
      this.isAdmin,
    );
    this.companyTableService.initialTableData = this.companyTableService.createTableSource(
      this.facilities,
      this.userPositions,
      this.userList,
    );
    this.loadDataToCompanyPositionTable(this.companyTableService.initialTableData);
  }
  loadDataToCompanyPositionTable(data) {
    this.companyPositionsSource.load(data);
  }

  private setTableMaxHeight() {
    const navHeight = document.querySelector('nav')?.offsetHeight || 0;
    const headerHeight = document.querySelector('.userHeader')?.clientHeight || 0;
    this.userTableHeight = `calc(100vh - ${navHeight + headerHeight + 140}px)!important`;
  }

  setPerPage(perPage: number) {
    this.loading = true;
    this.paginationData.current_page = 1;
    this.paginationData.per_page = perPage;
    this.userTableService.source.setPaging(1, perPage);
    this.loading = false;
    this.savePaginationData();
  }

  pageChange(page: number) {
    this.loading = true;
    this.scrollTop();
    this.paginationData.current_page = page;
    this.userTableService.source.setPaging(page, this.paginationData.per_page);
    this.loading = false;
    this.savePaginationData();
  }

  setPaginationData() {
    const paginationData = this.userTableService.getStorageKeyByName(UserPageStorageEnum.PAGINATION_DATA) || {
      per_page: 25,
      current_page: 1,
    };
    this.paginationData = paginationData;
    this.savePaginationData();
  }

  savePaginationData() {
    this.userTableService.saveStorageKeyByName(UserPageStorageEnum.PAGINATION_DATA, this.paginationData);
  }

  scrollTop = () => {
    document.getElementsByTagName('tbody')[0].scrollTop = 0;
  };

  calcPageCount() {
    return Math.ceil(this.paginationTotal / this.paginationData.per_page);
  }
  openSettingsPage() {
    window.open('/pages/settings?scrollTo=users', '_blank', 'noopener');
  }
  loadUserPermissions() {
    this.userPermissions = this.service.getUserAllowedPermissions(this.commonFunctions.currentUser);
    this.hideActionColumn();
  }
  onChangePermissions($event) {
    this.loadUserPermissions();
  }
  hideActionColumn() {
    this.tableVisible = false;
    setTimeout(() => {
      this.userTableService.settings = {
        ...this.userTableService.settings,
        actions: {
          add: false,
          edit: false,
          delete: this.userPermissions
        },
        columns: {
          ...this.userTableService.settings.columns
        }
      };
      this.userTableService.source = new LocalDataSource(this.userList);
      this.tableVisible = true;
      setTimeout(() => {
         this.rolePopup();
      }, 1000 );
    });
}

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.setTableMaxHeight();
  }
}
