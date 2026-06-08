import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { DashboardData } from '../../@core/data/dashboard';
import { CommonFunctions } from '../../@core/data/common';
import { FacilitiesData } from '../../@core/data/facilitie';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { StorageService } from '../../@core/utils/storage.service';
import { PowerBIReportEmbedComponent } from 'powerbi-client-angular';
import { DashboardFiltersComponent } from './dashboard-filters/dashboard-filters.component';
import { ChoiceFilterElement } from '../../exportComponents/column-filter/models';
import { ArDetails } from '../../@core/data/ar-details';
import { ArDetailsService } from '../../@core/mock/ar-details.service';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @ViewChild('supportWindow') supportWindow;
  constructor(
    private dashboardService: DashboardData,
    public commonService: CommonFunctions,
    private facilitiesService: FacilitiesData,
    public dialogService: NbDialogService,
    private toastrService: NbToastrService,
    private arService: ArDetails,
    private arDetailsService: ArDetailsService,
  ) {}
  defaultMessage =
    '<div>' +
    '<p class="text-center"><b>There is no data to display for this graph.</b></p>' +
    '<p><b>(Probably no data was imported yet. Click <span class="text-info pointer supportBtn">Support</span> if you need more help.)' +
    '</b></p></div>';
  facilities;
  facilityList;
  pageShow: boolean = false;

  @ViewChild('reportEmbed1') reportObj1!: PowerBIReportEmbedComponent;
  @ViewChild('reportEmbed2') taskCountReportObj!: PowerBIReportEmbedComponent;
  externalReports = [];
  selectedReport;
  reportEmbedConfig: any;
  taskCountReportEmbedConfig: any;
  reportEventHandlers: Map<string, any>;
  taskCountReportEventHandlers: Map<string, any>;
  @ViewChild(DashboardFiltersComponent) dashboardFilterObj: DashboardFiltersComponent;
  colReport: string = 'report-expanded';
  colFilter: string = 'filter-collapsed';
  payerTypes: ChoiceFilterElement[] = [];
  payerNames: ChoiceFilterElement[] = [];
  pccPayerNameList: Array<string> = [];
  pccPayerTypeList: Array<string> = [];
  isReportLoaded: boolean = false;
  isLoading: boolean = false;
  glCodes: string[] = [];
  ngOnInit(): void {
    this.reportEmbedConfig = {
      type: 'report',
      id: undefined,
      embedUrl: undefined,
      accessToken: undefined,
      tokenType: 1,
      hostname: 'https://app.powerbi.com',
    };
    this.taskCountReportEmbedConfig = {
      type: 'report',
      id: undefined,
      embedUrl: undefined,
      accessToken: undefined,
      tokenType: 1,
      hostname: 'https://app.powerbi.com',
    };
    this.reportEventHandlers = new Map([
      ['loaded', () => this.setReportFilter()],
      [
        'error',
        event => {
          this.toastrService.show(event.detail.join(' \n'), event.title, {
            status: 'danger',
            destroyByClick: true,
            duration: 5000,
          });
        },
      ],
    ]);
    this.taskCountReportEventHandlers = new Map([
      ['loaded', () => this.setTaskCountReportFilter()],
      [
        'error',
        event => {
          this.toastrService.show(event.detail.join(' \n'), event.title, {
            status: 'danger',
            destroyByClick: true,
            duration: 5000,
          });
        },
      ],
    ]);
    setTimeout(() => (this.pageShow = true), 200);
    this.getPayer();
    const companyId = this.commonService.currentUser.company?.external_id;
    companyId === 36 ? this.getPowerBiPayerTypes() : this.getPayerTypes();
    this.facilitiesService
      .getFacilities(true)
      .toPromise()
      .then(res => {
        this.facilityList = res;
        this.subscriptions$.add(
          this.dashboardService.getExternalReports().subscribe(response => {
            this.externalReports = response.data;
            const glCodesResponse = response?.data?.[0]?.gl_codes ?? [];
            const sortedGlCodes =
              Array.isArray(glCodesResponse) && glCodesResponse.length > 0
                ? this.commonService.sortGlCodes(glCodesResponse)
                : [];
            this.glCodes = sortedGlCodes;

            if (this.externalReports && this.externalReports.length > 0) {
              this.updateReport(this.externalReports[0]);
            }
          }),
        );
      });
    this.initializeTaskCountReport();
    if (this.dashboardService.facilities.getValue()) {
      this.facilities = this.dashboardService.facilities.getValue();
    }
    setTimeout(() => this.showDefaultMassage(), 1000);
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  getPayer(): void {
    this.arService.getArFilter('payers', []).then(res => {
      this.payerNames = res;
      this.pccPayerNameList = this.payerNames.reduce((result, payerName) => {
        result.push(payerName.name);
        return result;
      }, []);
    });
  }
  setTaskCountReportFilter() {
    const report = this.taskCountReportObj.getReport();
    const currentUser = JSON.parse(StorageService.getItem('ARP-user'));
    const companyId = [currentUser?.company?.external_id];
    const filters = [
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'TaskCounts',
          column: 'Client_ID',
        },
        operator: 'In',
        values: companyId,
        filterType: 1,
        displaySettings: {
          isHiddenInViewMode: true,
        },
      }
    ];
    report.setFilters(filters);
  }
  initializeTaskCountReport() {
      const taskCountGroupId = '9f813613-a8e9-426d-979f-ae120652db1d';
      const taskCountReportId = '7feb2ad7-6df1-4124-8b30-64775d1ba9f3';
      this.dashboardService.getReportToken(taskCountGroupId, taskCountReportId).subscribe(tokenString => {
        const token = JSON.parse(tokenString.accessToken);
        this.taskCountReportEmbedConfig = {
          type: 'report',
          id: taskCountReportId,
          embedUrl:
            'https://app.powerbi.com/reportEmbed?reportId=' +
            taskCountReportId +
            '&groupId=' +
            taskCountGroupId +
            '&w=2&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUNFTlRSQUwtQi1QUklNQVJZLXJlZGlyZWN0LmFuYWx5c2lzLndpbmRvd3MubmV0IiwiZW1i' +
            'ZWRGZWF0dXJlcyI6eyJ1c2FnZU1ldHJpY3NWTmV4dCI6dHJ1ZSwiZGlzYWJsZUFuZ3VsYXJKU0Jvb3RzdHJhcFJlcG9ydEVtYmVkIjp0cnVlfX0%3d',
          accessToken: token.token,
          tokenType: 1,
          settings: {
            filterPaneEnabled: true,
            navContentPaneEnabled: false,
            zoomLevel: 1,
          },
        };
      });
  }
  getPayerTypes(): void {
    this.arDetailsService.getPayerType().then(data => {
      this.payerTypes = data;
      this.pccPayerTypeList = this.payerTypes.reduce((result, payerType) => {
        result.push(payerType.name);
        return result;
      }, []);
    });
  }

  getPowerBiPayerTypes(): void {
    this.dashboardService.getPowerbiPayerType().then(data => {
      this.payerTypes = data.length ? data : (this.getPayerTypes(), []);
      this.pccPayerTypeList = this.payerTypes.map(payerType => payerType.name);
    });
  }

  onSelectedSubFilters($event) {
    // Payer Name
    const selectedPayerNamesId = $event.selectedPayerNameSub;
    if (selectedPayerNamesId.length == 0) {
      this.pccPayerNameList = this.payerNames.reduce((result, payerName) => {
        result.push(payerName.name);
        return result;
      }, []);
    }
    if (selectedPayerNamesId.length > 0) {
      this.pccPayerNameList = selectedPayerNamesId.reduce((result, idArray) => {
        const id = Array.isArray(idArray) ? idArray[0] : idArray;
        const curPayerName =
          this.payerNames.find(
            item => Array.isArray(item.id) && item.id.includes(id), // Check if id exists in facility.id array
          )?.name || 0;
        result.push(curPayerName);
        return result;
      }, []);
    }

    // All Payer Types list
    const selectedPayerTypeId = $event.selectedPayerTypeSub;
    if (selectedPayerTypeId.length == 0) {
      this.pccPayerTypeList = this.payerTypes.reduce((result, payerType) => {
        result.push(payerType.name);
        return result;
      }, []);
    }
    // Filter payer type list based on sub filter selection
    if (selectedPayerTypeId.length > 0) {
      this.pccPayerTypeList = selectedPayerTypeId.reduce((result, idArray) => {
        const id = Array.isArray(idArray) ? idArray[0] : idArray;
        const curPayerType = this.payerTypes.find(item => item.id === id)?.name || 0;
        result.push(curPayerType);
        return result;
      }, []);
    }

    const selectedSubFacilityIds = $event.selectedFacilitySub;
    this.setReportFilter(selectedSubFacilityIds);
  }

  onCheckboxClick($event, id) {
    if ($event) {
      if (this.dashboardService.facilities.getValue() !== null) {
        this.dashboardService.facilities.next([id, ...this.dashboardService.facilities.getValue()]);
      } else {
        this.dashboardService.facilities.next([id]);
      }
    } else {
      if (this.dashboardService.facilities.getValue() !== null) {
        this.dashboardService.facilities.next(this.dashboardService.facilities.getValue().filter(i => i !== id));
      }
    }
  }
  onFacilityChecked($event) {
    if (this.dashboardFilterObj) {
      // set sub filter facility checkbox and set payer/payer type empty
      this.dashboardFilterObj.selectedChoicesFacility = [...$event];
      this.dashboardFilterObj.onCheckedChoiceFilter(this.dashboardFilterObj.selectedChoicesFacility, 0);
      this.dashboardFilterObj.selectedChoicesPayerName = [];
      this.dashboardFilterObj.selectedChoicesPayerType = [];
      this.dashboardFilterObj.btnOkEvent(0, false);
      this.setReportFilter();
    }
    this.dashboardService.facilities.next($event);
  }
  isChecked(id): boolean {
    if (this.dashboardService.facilities.getValue() !== null) {
      return this.dashboardService.facilities.getValue().includes(id);
    }
    return false;
  }
  showDefaultMassage() {
    this.subscriptions$.add(
      this.dashboardService.onEmptyChart.subscribe(() => {
        const supportLinks = document.getElementsByClassName('supportBtn');
        if (supportLinks) {
          for (let i = 0; i < supportLinks.length; i++) {
            supportLinks[i].removeEventListener('click', this.dialogClose, false);
          }
          for (let i = 0; i < supportLinks.length; i++) {
            supportLinks[i].addEventListener('click', this.dialogClose);
          }
        }
      }),
    );
  }
  dialogClose = () => {
    this.dialogService.open(this.supportWindow, this.commonService.dialogConfig);
  };
  sendSubscription($event) {
    if (!$event) {
      this.commonService.currentUser.statistics_subscription = 0;
    }
    this.dashboardService.emailSubscription(this.commonService.currentUser.statistics_subscription).then(res => {
      this.commonService.showSuccessToasterMessage(res.message);
      StorageService.setItem('ARP-user', JSON.stringify(this.commonService.currentUser));
    });
  }
  onFeedback($event) {
    this.dialogClose();
  }
  changeReport($event) {
    this.updateReport(this.externalReports.find(report => report.id == $event));
  }
  updateReport(newReport) {
    this.selectedReport = newReport.id;
    // Intentionally not capturing subscription:
    // mutating HTTP request must run to completion; do not cancel on component destroy
    // eslint-disable-next-line rxjs/no-ignored-subscription
    this.dashboardService.getReportToken(newReport.group_id, newReport.report_id).subscribe(tokenString => {
      const token = JSON.parse(tokenString.accessToken);
      this.reportEmbedConfig = {
        type: 'report',
        id: newReport.report_id,
        embedUrl:
          'https://app.powerbi.com/reportEmbed?reportId=' +
          newReport.report_id +
          '&groupId=' +
          newReport.group_id +
          '&w=2&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUNFTlRSQUwtQi1QUklNQVJZLXJlZGlyZWN0LmFuYWx5c2lzLndpbmRvd3MubmV0IiwiZW1i' +
          'ZWRGZWF0dXJlcyI6eyJ1c2FnZU1ldHJpY3NWTmV4dCI6dHJ1ZSwiZGlzYWJsZUFuZ3VsYXJKU0Jvb3RzdHJhcFJlcG9ydEVtYmVkIjp0cnVlfX0%3d',
        accessToken: token.token,
        tokenType: 1,
        settings: {
          filterPaneEnabled: false,
          navContentPaneEnabled: false,
          zoomLevel: 1,
        },
      };
    });
  }
  setReportFilter(selectedSubFacilityIds?) {
    const report = this.reportObj1.getReport();
    if (!report) {
      this.toastrService.show('', 'Power BI report object not available.', {
        status: 'danger',
        destroyByClick: true,
        duration: 5000,
      });
      return;
    }
    if (report.iframeLoaded) {
      this.isReportLoaded = true;
    }
    this.isLoading = true;
    const allFacilityIds = this.facilityList.reduce((result, facility) => {
      result.push(facility.code);
      return result;
    }, []);

    let facilityFilter;
    let facilityIds;
    if (selectedSubFacilityIds && selectedSubFacilityIds.length > 0) {
      facilityIds = selectedSubFacilityIds;
    } else {
      facilityIds = this.dashboardService.facilities.getValue();
    }
    if (!facilityIds) {
      facilityFilter = allFacilityIds; // set all facility ID to facilityFilter
    } else {
      if (facilityIds.length === 0) {
        facilityFilter = allFacilityIds;
      } else {
        facilityFilter = facilityIds.reduce((result, id) => {
          const curFacility = this.facilityList.find(facility => facility.id === id)?.code || 0;
          result.push(curFacility);
          return result;
        }, []);
      }
    }
    const currentUser = JSON.parse(StorageService.getItem('ARP-user'));
    const companyId = [currentUser?.company?.external_id];
    const filters = [
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Percentage_Collected',
          column: 'Facility_Code',
        },
        operator: 'In',
        values: facilityFilter,
        filterType: 1,
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Percentage_Collected',
          column: 'Payer_Name',
        },
        operator: 'In',
        values: this.pccPayerNameList,
        filterType: 1,
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Percentage_Collected',
          column: 'Payer Type Ultimate',
        },
        operator: 'In',
        values: this.pccPayerTypeList,
        filterType: 1,
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Id_Client',
          column: 'Client_ID',
        },
        operator: 'In',
        values: companyId,
        filterType: 1,
        displaySettings: {
          isHiddenInViewMode: true,
        },
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Percentage_Collected',
          column: 'Facility_Name',
        },
        operator: 'All',
        values: [],
        filterType: 1,
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Percentage_Collected',
          column: 'Payer_Name',
        },
        operator: 'All',
        values: [],
        filterType: 1,
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Percentage_Collected',
          column: 'Payer Type Ultimate',
        },
        operator: 'All',
        values: [],
        filterType: 1,
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Full Table',
          column: 'Facility_Code',
        },
        operator: 'In',
        values: facilityFilter,
        filterType: 1,
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Full Table',
          column: 'Payer_Name',
        },
        operator: 'In',
        values: this.pccPayerNameList,
        filterType: 1,
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Full Table',
          column: 'Payer Type Ultimate',
        },
        operator: 'In',
        values: this.pccPayerTypeList,
        filterType: 1,
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Full Table',
          column: 'Client_ID',
        },
        operator: 'In',
        values: companyId,
        filterType: 1,
        displaySettings: {
          isHiddenInViewMode: true,
        },
      },
      {
        $schema: 'http://powerbi.com/product/schema#basic',
        target: {
          table: 'Full Table',
          column: 'Facility_Name',
        },
        operator: 'All',
        values: [],
        filterType: 1,
      },
    ];

    report
      .setFilters(filters)
      .then(() => {
        // Listen for rendered event to confirm when the report is fully updated
        report.off('rendered'); // Remove previous listeners
        report.on('rendered', () => {
          this.isLoading = false;
        });
      })
      .catch(error => {
        this.isLoading = false;
      });
  }

  toggleFilterView() {
    this.dashboardFilterObj.showFilters = !this.dashboardFilterObj.showFilters;
    if (this.dashboardFilterObj.showFilters) {
      this.dashboardFilterObj.initFilterComponent();
      this.colReport = 'report-collapsed';
      this.colFilter = 'filter-expanded';
    } else {
      this.colReport = 'report-expanded';
      this.colFilter = 'filter-collapsed';
    }
  }

  protected readonly external = external;
}
