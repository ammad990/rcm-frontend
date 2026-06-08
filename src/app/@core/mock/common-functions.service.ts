import { ElementRef, Injectable, Injector } from '@angular/core';
import { CommonFunctions, FilterItem, StatusItems, UserLocalStorageSettings } from '../data/common';
import * as moment from 'moment-timezone';
import { Title } from '@angular/platform-browser';
import { NbDialogRef, NbTrigger, NbDialogService, NbToastrService } from '@nebular/theme';
import { Router } from '@angular/router';
import { StorageService } from '../utils/storage.service';
import { DatePipe } from '@angular/common';
import { Subject } from 'rxjs';
import { ConnectionPositionPair } from '@angular/cdk/overlay';
import { ImportData } from '../data/import';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ConfirmDialogComponent } from '../../exportComponents/confirm-dialog/confirm-dialog.component';

@Injectable({
  providedIn: 'root',
})
export class CommonFunctionsService extends CommonFunctions {
  constructor(
    private injector: Injector,
    private titleService: Title,
    private toastrService: NbToastrService,
    private router: Router,
    private datePipe: DatePipe,
    private route: ActivatedRoute,
    private dialogService: NbDialogService,
  ) {
    super();
  }

  private changeModalVisible: boolean = false;
  mainAdmin;
  progressStatus = [0, 1, 2];
  allStatus = [3, 4, 1, 2, 0];
  userPermissions = null;
  allBuckets = [
    'current',
    30,
    60,
    90,
    120,
    150,
    180,
    210,
    240,
    270,
    300,
    330,
    360,
    390,
    420,
    450,
    480,
    510,
    540,
    570,
    600,
    630,
    660,
    690,
  ];
  currentUser = JSON.parse(StorageService.getItem('ARP-user'));
  dialogConfig = {
    closeOnBackdropClick: true,
    closeOnEsc: true,
    hasScroll: true,
    hasBackdrop: true,
  };
  pagesTitle = {
    inbox: 'Task Inbox · AR Proactive',
    reports: 'Reports · AR Proactive',
    residents: 'Patient · AR Proactive',
    settings: 'Settings · AR Proactive',
    uploads: 'Uploads · AR Proactive',
    users: 'Users · AR Proactive',
    workflows: 'Workflows · AR Proactive',
    dashboard: 'Dashboard · AR Proactive',
    arAging: 'AR Aging · AR Proactive',
    workflowsTemplates: 'Templates · AR Proactive',
    login: 'Login · AR Proactive',
    requestPassword: 'Request Password · AR Proactive',
    resetPassword: 'Reset Password · AR Proactive',
  };
  pageTitle: string;
  balanceDialogRef;
  bucketDialogRef;
  periodicDate: string = '';
  bucketSubTotal: string = '';
  documentClicked: Subject<HTMLElement> = new Subject<HTMLElement>();
  clearAllFilters: Subject<string> = new Subject<string>();
  statusList: Array<StatusItems>;
  public positions: ConnectionPositionPair[] = [
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'end',
      overlayY: 'top',
      offsetX: -15,
      offsetY: -50,
      panelClass: 'arrow-right',
    },
    {
      originX: 'end',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
      offsetX: 20,
      offsetY: -50,
      panelClass: 'arrow-left',
    },
  ];
  patientArDialogRef;
  patientBucketDialogRef;
  customTextLinkRef;
  workflowTriggerRef;
  workflowAssociationRef;
  isResidentPage(): boolean {
    return this.router.url.includes('resident');
  }

  convertDate(dateAgo?: number, currentDateString?: string, currentDateFormat?: string) {
    if (dateAgo) {
      if (currentDateFormat && currentDateFormat) {
        return moment(currentDateString, currentDateFormat).subtract(dateAgo, 'month');
      }
      return moment().subtract(dateAgo, 'month');
    } else {
      if (currentDateFormat && currentDateFormat) {
        return moment(currentDateString, currentDateFormat);
      }
      return new Date();
    }
  }

  checkIfFieldBigger(balanceValue: number, maxValue: number): number {
    return balanceValue > maxValue ? balanceValue : maxValue;
  }

  getPercent(num, from) {
    return Math.round((num / from) * 100);
  }

  setDataToFilters(filter: string, value: string, filterArray: Array<FilterItem>): Array<FilterItem> {
    if (!filterArray.some(i => i.filter === filter)) {
      filterArray.push({ filter, value });
    } else {
      filterArray.find(i => i.filter === filter).value = value;
    }
    return filterArray;
  }

  setNumberFilter(filterId: string, fieldIds: Array<string>, filters: Array<FilterItem>): Array<FilterItem> {
    return filters.map(item => {
      if (filterId !== item.filter && fieldIds.includes(item.filter)) {
        item.value = null;
      }
      return item;
    });
  }

  public checkTextOverflow(elementRef: ElementRef): { isOverflowing: boolean; tooltipTrigger: NbTrigger } {
    if (!elementRef?.nativeElement) {
      return { isOverflowing: false, tooltipTrigger: NbTrigger.NOOP };
    }
    const el: HTMLElement = elementRef.nativeElement;
    const isOverflowing = el.scrollWidth > el.clientWidth;
    const tooltipTrigger = isOverflowing ? NbTrigger.HOVER : NbTrigger.NOOP;
    return { isOverflowing, tooltipTrigger };
  }

  dateConvert(date: string): string {
    const isIEOrEdge = /msie\s|trident\/|edge\//i.test(window.navigator.userAgent);
    if (isIEOrEdge) {
      const newDate1: string = date.split(' ')[0];
      if (newDate1) {
        return newDate1.split('-')[1] + '/' + newDate1.split('-')[2] + '/' + newDate1.split('-')[0];
      } else {
        return '';
      }
    } else {
      const newDate = new Date(date);
      return `${newDate.getMonth() + 1}/${newDate.getDate()}/${newDate.getFullYear()}`;
    }
  }

  isDueDate(date: string): number {
    const date1 = new Date(date);
    const date2 = new Date(Date.parse(Date()));
    const daysLagHard = (date2.getTime() - date1.getTime()) / (1000 * 3600 * 24);
    return Math.sign(daysLagHard) > 0 ? 1 : Math.sign(daysLagHard) === 0 ? 0 : -1;
  }

  currencyConvert(currency: any, minFrac: number = 2, maxFrac: number = 2): string {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: minFrac,
      minimumFractionDigits: maxFrac,
    });
    if (!currency || currency == 0) {
      return '-  ';
    } else {
      return formatter.format(currency);
    }
  }

  currencyConvertNoCoin(currency): string {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    });

    if (!currency || currency == 0) {
      return '-  ';
    } else {
      return formatter.format(currency);
    }
  }

  makeCurrencyHTML(bg: string, val: string, credit: string = ''): string {
    let fontWeight = 'bold';
    if (val == '-  ') {
      fontWeight = 'normal';
    }
    if (credit == '') {
      return '<p class="px-1 mb-0 text-right " style="width: 77px; font-weight: ' + fontWeight + ';">' + val + '</p>';
    } else {
      return (
        '<p class="px-1 mb-0 text-right " style="width: 77px; font-weight: ' +
        fontWeight +
        ';"><span class="creditAmountClass">' +
        val +
        '</span></p>'
      );
    }
  }

  getBgTransparencyWithMin(percent: number): string {
    let bgPercent;
    if (!percent) {
      bgPercent = '.01';
    } else {
      bgPercent = percent / 100 > 0.1 ? percent / 100 : '.1';
    }
    return `rgba(255, 204, 48, ${bgPercent})`;
  }

  getBgTransparencyStyle(percent: number): string {
    return `rgba(255, 204, 48, ${percent ? percent / 100 : '.01'})`;
  }

  removeActiveRow(that) {
    if (that && that.grid) {
      setTimeout(_ => {
        that.grid.dataSet.deselectAll();
        if (that.grid.dataSet['rows'] && that.grid.dataSet['rows'].length > 0) {
          that.grid.dataSet['rows'][0].isSelected = false;
        }
        that.grid.dataSet['selectedRow'] = null;
      }, 0);
    }
  }

  scrollToTop(that) {
    document.getElementsByClassName(that)[0].scrollTop = 0;
  }

  checkFacility(urlPath, facility_id?): string {
    let url = urlPath;
    if (facility_id) {
      facility_id.forEach((item, i) => {
        if (url !== '') {
          url += i === 0 ? '?' : '&';
        }
        url += `facilities[${i}]=${item}`;
      });
    }
    return url;
  }

  checkOrder(urlPath, facility_id?, orderingPosition: number = 0): string {
    let url = urlPath;
    if (facility_id) {
      const params = JSON.parse(facility_id);
      url += `order_by[${orderingPosition}][column]=${params[0]}`;
      url += `&order_by[${orderingPosition}][order]=${params[1]}`;
    }
    return url;
  }

  checkColor(urlPath, color): string {
    let url = urlPath;
    if (color) {
      const params = JSON.parse(color);
      url += `buckets_colors[0][bucket_name]=${params[0]}`;
      url += `&buckets_colors[0][colors][0]=${
        (params[1] as string).includes('#') ? encodeURIComponent(params[1]) : params[1]
      }`;
    }
    return url;
  }

  setMultiParams(apiUrl: string, ids: number[], status?, ownerId?, apply_to_all?, comment?: string): string {
    let url = apiUrl;
    const separate = () => (url.includes('?') ? '&' : '?');
    for (const [i, v] of ids.entries()) {
      url += `${separate()}ids[${i}]=${v}`;
    }
    url += status === null ? '' : `${separate()}status=${status}`;
    url += ownerId === null ? '' : `${separate()}owner_id=${ownerId}`;
    if (apply_to_all && apply_to_all !== 'false') {
      url += `${separate()}apply_to_all_users=1`;
    }
    if (comment) {
      url += `${separate()}note=${comment}`;
    }
    return url;
  }

  getTimezone() {
    const currentDate = new Date();
    return moment.tz(currentDate, 'America/Chicago').format('MM-DD-YYYY HH-mm-ss');
  }

  downloadFile(data: Blob, name, element: ElementRef, format) {
    const blob = new Blob([data], { type: 'text/' + format });
    const url = window.URL.createObjectURL(blob);
    const link = element.nativeElement;
    link.href = url;
    link.download = name + '.' + format;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  setTitleToPageTab(title: string) {
    this.pageTitle = title;
    this.titleService.setTitle(title);
  }

  showSuccessToasterMessage(message: string) {
    const messageStatus = message.toLowerCase().includes('warning');
    this.toastrService.show('', message, {
      duration: messageStatus ? 5000 : 2000,
      status: messageStatus ? 'warning' : 'success',
      destroyByClick: messageStatus,
    });
  }

  sumValuesArray(array, key: string) {
    let total = 0;
    array.forEach(item => (total += item[key]));
    return total;
  }

  getStatusHtml(array, statusList): string {
    let html = '<div class="statusRow">';
    const percent = 100 / array.length;

    array.forEach(item => {
      const color = statusList.find(i => i.code === item.status).color;
      const popoverId = `taskDetail_${item.id}`;
      html += `
            <div
             style="
               background: ${color};
               width: ${percent}%;
               margin-right: 1px"
               [nbPopover]="${popoverId}"
                ></div>
                <ng-template #${popoverId}>
                    <p>Owner: <b>${this.getUserName(item.owner_first_name, item.owner_last_name)}</b></p>
                    <p>Task: <b>${item.name}</b></p>
                </ng-template>`;
    });
    html += '</div>';
    return html;
  }

  sortUsersAsk(users) {
    users = users.sort((a, b) => {
      if (a.first_name > b.first_name) {
        return 1;
      }
      if (a.first_name < b.first_name) {
        return -1;
      }
      // a должно быть равным b
      return 0;
    });
    return users;
  }

  sortObjectArray(array: [], key): [] {
    array = array.sort((a, b) => {
      if (a[key] > b[key]) {
        return 1;
      }
      if (a[key] < b[key]) {
        return -1;
      }
      return 0;
    });
    return array;
  }

  setColumnSettings(
    title: string,
    colClass: string,
    width: string,
    type: string,
    sort: boolean = false,
    editable: boolean = false,
  ): object {
    return {
      title: title,
      classHeader: colClass,
      width: width,
      type: type,
      isEditable: editable,
      isSortable: sort,
    };
  }

  calcDueDateDate(date: string): string {
    let returnValue = '-';
    if (date && Date.parse(date)) {
      const date1 = new Date(date);
      const date2 = new Date();
      const daysLag: number = CommonFunctionsService.date_diff_indays(date1, date2);
      if (daysLag <= 0) {
        const days = Math.abs(daysLag);
        if (daysLag === 0) {
          returnValue = 'Due today';
        }
        if (days === 1) {
          returnValue = 'Due in 1 day';
        }
        if (days > 1) {
          returnValue = `Due in ${days} days`;
        }
      }
      if (daysLag > 0) {
        returnValue = `Due ${daysLag} days ago`;
      }
    }
    return returnValue;
  }

  private static date_diff_indays(d1, d2) {
    const diff = Date.parse(d2) - Date.parse(d1);
    return Math.floor(diff / 86400000);
  }

  clone(obj) {
    if (null == obj || 'object' != typeof obj) return obj;
    const copy = obj.constructor();
    for (const attr in obj) {
      if (obj.hasOwnProperty(attr)) copy[attr] = obj[attr];
    }
    return copy;
  }

  getUserName(first, last, coma?: boolean) {
    const name = { first: first ? first : '', last: last ? last : '' };
    return `${name.first}${first && coma ? ',' : ''} ${name.last}`;
  }

  checkPayerType(companyId) {
    return true;
  }

  checkInsurance(urlPath: string, insurance_co?): string {
    let url = urlPath;
    if (insurance_co && insurance_co.length) {
      JSON.parse(insurance_co).forEach((item, i) => {
        if (url !== '') {
          url += i === 0 ? '?' : '&';
        }
        url += `insurance_companies[${i}]=${item}`;
      });
    }
    return url;
  }

  currentDate() {
    const currentDate = new Date();
    const formattedDate = this.datePipe.transform(currentDate, 'yyyy-MM-dd HH:mm:ss');
    return formattedDate;
  }

  is24BucketCompany() {
    const companies = StorageService.getItem('ARP-24BucketCompanies');
    const companyWith24Bucket: Number[] =
      companies && this.isJSON(companies) ? JSON.parse(companies) : StorageService.save24BucketCompanies();
    return companyWith24Bucket.includes(this.currentUser?.company?.external_id);
  }

  isJSON(str) {
    try {
      return JSON.parse(str) && !!str;
    } catch (e) {
      return false;
    }
  }

  excludeKeys(data, key) {
    data = data?.map(item => item[key]);
    return data;
  }

  initializeInboxBucketType(data, type) {
    data = !data ? [] : data;
    data['bucket_type'] = type;
    return data;
  }

  stripTags(str: string): string {
    return str.replace(/(<([^>]+)>)/gi, '');
  }

  get canTriggerWorkflow() {
    return this.currentUser?.roles?.includes('admin') || this.currentUser?.trigger_workflow_balance;
  }

  removeNoteLink: () => void = () => {
    StorageService.removeItem('note-link');
    localStorage.removeItem('note-link');
  };

  setBalanceDialogRef(ref) {
    this.balanceDialogRef = ref;
  }

  getBalanceDialogRef() {
    return this.balanceDialogRef;
  }

  setBucketDialogRef(ref) {
    this.bucketDialogRef = ref;
  }

  getBucketDialogRef() {
    return this.bucketDialogRef;
  }

  setPeriodicDate(periodic) {
    this.periodicDate = this.datePipe.transform(periodic, 'MMM ’yy') || '';
  }

  getPeriodicDate() {
    return this.periodicDate;
  }

  clickOnTableForHighlightColumn(event, tableName) {
    const target = event as any;
    const column = target.tagName === 'TD' ? target : (target.parentElement?.closest(`.${tableName} td`) as any);
    const row = target.parentElement?.closest(`.${tableName} tr`);
    if (column && row) {
      const seletedElements = document.querySelectorAll('table .selected-item');
      seletedElements.forEach(element => {
        element.classList.remove('selected-item');
      });
      setTimeout(() => {
        column?.classList.add('selected-item');
        row?.classList.add('selected-item');
      }, 100);

      return {
        row: row.rowIndex - 1,
        column: column.cellIndex + 1,
      };
    }
  }

  redirectToResident(id) {
    const url = `/pages/residents;id=${id}`;
    window.open(url, '_blank');
  }
  getStatusCodes(type) {
    return type === 'all' ? this.allStatus : this.progressStatus;
  }

  async getBase64ImageFromURL(imageURL) {
    try {
      if (imageURL.startsWith('data:image')) {
        return imageURL; // If it's a data:image URL, return it directly
      }
      const response = await fetch(`https://corsproxy.io/?${encodeURIComponent(imageURL)}`);
      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const imageType = this.getImageType(bytes);
      let binary = '';
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64 = btoa(binary);

      return `data:${imageType};base64,${base64}`;
    } catch (error) {
      console.error('Error when searching for an image: ', error);

      return imageURL;
    }
  }

  public getImageType(buffer) {
    // Check for common image file signatures
    if (buffer[0] === 0xff && buffer[1] === 0xd8) {
      return 'image/jpeg';
    }
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    ) {
      return 'image/png';
    }
    if (
      buffer[0] === 0x47 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x38 &&
      (buffer[4] === 0x37 || buffer[4] === 0x39) &&
      buffer[5] === 0x61
    ) {
      return 'image/gif';
    }
    if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46) {
      return 'image/webp';
    }

    return null;
  }

  public removeClassesStartingWith(element, prefix) {
    const regex = new RegExp('\\b' + prefix + '\\S+', 'g');
    element.className = element.className.replace(regex, '');
  }

  addWorkflowAttached(data) {
    if (data && data.length > 0) {
      const nameOccurrences = {};
      data.forEach(item => {
        const name = item['name'];
        if (nameOccurrences[name]) {
          data.forEach(duplicateItem => {
            if (duplicateItem['name'] === name) {
              duplicateItem['associated'] = `(${duplicateItem['attached_to']} associated)`;
            }
          });
          nameOccurrences[name]++;
        } else {
          nameOccurrences[name] = 1;
          item['associated'] = '';
        }
      });
    }
    return data;
  }

  getAllBuckets() {
    return this.allBuckets;
  }

  hideTooltip() {
    document.body.style.removeProperty('overflow');
    document.querySelectorAll('.popoverDirective').forEach(toolTip => toolTip.remove());
  }
  camelNotation(input) {
    return input[0].toUpperCase() + input.slice(1);
  }

  hexIsDark(color: string): boolean {
    if (color != null) {
      const hex = color.replace('#', '');
      const cR = parseInt(hex.substring(0, 0 + 2), 16);
      const cG = parseInt(hex.substring(2, 2 + 2), 16);
      const cB = parseInt(hex.substring(4, 4 + 2), 16);
      const brightness = (cR * 299 + cG * 587 + cB * 114) / 1000;
      return brightness < 155;
    }
    return false;
  }
  setStatusList(status: Array<StatusItems>) {
    this.statusList = status;
  }
  getStatusList() {
    return this.statusList;
  }
  getCDKPositions() {
    return this.positions;
  }

  copytoClipBoard(value) {
    navigator.clipboard.writeText(value);
    this.toastrService.show('', 'Copied to clipboard!', {
      duration: 2000,
      status: 'success',
    });
  }
  redirectPage(url: string, newTab: boolean) {
    const tab = newTab ? '_blank' : '_self';
    window.open(url, tab);
  }
  checkTokenExpiryAndLogout(skipCheck: boolean = false) {
    const token = localStorage.getItem('auth_app_token');
    if (!token || skipCheck) {
      StorageService.removeItem('auth_app_token');
      StorageService.removeItem('ARP-user');
      localStorage.removeItem('auth_app_token');
      localStorage.removeItem('ARP-user');
      this.router.navigate(['auth/login'], { queryParams: { expiredToken: true } }).then(() => {
        window.location.reload();
      });
    }
  }

  getLastPage(user = null): string | null {
    let currentUser = this.currentUser;
    if (user) {
      currentUser = user;
    }
    const lastPage = StorageService.getStorageDataByKey(
      'ARP-LastPage',
      currentUser.id,
      currentUser.company.external_id,
      true,
    );
    return lastPage ? lastPage.url : null;
  }

  setLastPage(url: string, user = null) {
    let currentUser = this.currentUser;
    if (user) {
      currentUser = user;
    }
    const urlCompanyId = this.route.snapshot.queryParamMap.get('company_id');
    const companyId = urlCompanyId ? parseInt(urlCompanyId, 10) : currentUser.company?.external_id;
    const data = {
      userId: currentUser.id,
      companyId: companyId,
      url,
    };

    if (companyId !== currentUser?.company?.external_id) {
      const allCompanies = [...this.currentUser.parent_users_companies, ...this.currentUser.child_users_companies];
      this.switchCompany(
        allCompanies.find(com => com.external_id == companyId),
        this.router.url,
      );
      return;
    }
    StorageService.setStorageDataByKey('ARP-LastPage', data, currentUser.id, currentUser?.company?.external_id, true);
  }

  private get authService(): AuthService {
    return this.injector.get(AuthService);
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
      StorageService.removeItem('inboxColumnSetting4');
      StorageService.removeItem('rWColumnSettings2');
      StorageService.setItem('ARP-user', previousUser);
      const redirectUrl = `/change-company?company-token=${btoa(JSON.stringify(currentToken))}&user-token=${btoa(
        JSON.stringify(res),
      )}&redirect_url=${encodeURIComponent(redirect_url)}`;
      window.location.replace(redirectUrl);
    });
  }

  removeLastPage(user = null) {
    let currentUser = this.currentUser;
    if (user) {
      currentUser = user;
    }
    StorageService.removeStorageDataByKey('ARP-LastPage', currentUser.id, currentUser.company, true);
  }

  getAttachedTo(str: string): string {
    return str.includes('Resident') ? 'Patient' : str;
  }

  transformNumber(input: number, decimalMin: number = 2, decimalMax: number = 2): string {
    const formatter = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimalMin,
      maximumFractionDigits: decimalMax,
    });
    return formatter.format(input);
  }

  openChangesModal(checkForChanges: boolean, ref) {
    let changeRef: NbDialogRef<any>;
    if (checkForChanges) {
      if (!this.changeModalVisible) {
        this.changeModalVisible = true;
        setTimeout(() => {
          changeRef = this.dialogService.open(ConfirmDialogComponent, {});
          const onCloseSub$ = changeRef.onClose.subscribe(result => {
            onCloseSub$.unsubscribe();
            if (result === 'discard') {
              ref.close();
            }
            this.changeModalVisible = false;
          });
        }, 200); // Timeout to prevent multiple modals from opening as well as to prevent the modal from closing immediately
      }
    } else {
      ref.close();
    }
  }
  balanceModalTooltip() {
    return `Close and mark notes as read. This will change the note counter to white color \n\n Click anywhere outside
     of this popup to leave the notes as un-read. This will keep the red color on the note counter.`;
  }
  setPatientArDialogRef(ref) {
    this.patientArDialogRef = ref;
  }

  getPatientArDialogRef() {
    return this.patientArDialogRef;
  }

  setPatientBucketDialogRef(ref) {
    this.patientBucketDialogRef = ref;
  }

  getPatientBucketDialogRef() {
    return this.patientBucketDialogRef;
  }
  setWorkflowTriggerDialogRef(ref) {
    this.workflowTriggerRef = ref;
  }

  getWorkflowTriggerDialogRef() {
    return this.workflowTriggerRef;
  }

  setWorkflowAssociationDialogRef(ref) {
    this.workflowAssociationRef = ref;
  }

  getWorkflowAssociationDialogRef() {
    return this.workflowAssociationRef;
  }

  setCustomTextLinkRef(open: boolean) {
    this.customTextLinkRef = open;
  }

  getCustomTextLinkRef() {
    return this.customTextLinkRef;
  }
  checkAwaitingSign(template: any): boolean {
    const awaiting = template?.awaiting_implementation;
    if (!awaiting) return false;
    return !awaiting?.cloned;
  }

  isPatientDetailPage(): boolean {
    const url = this.router.url.toLowerCase();
    return url.includes('residents') && url.includes('id');
  }

  sortGlCodes(glCodes: string[]): string[] {
    return [...glCodes].sort((a, b) => {
      const getNumericPrefix = (code: string): number | null => {
        const prefix = code.split('-')[0];
        const num = parseInt(prefix, 10);
        return isNaN(num) ? null : num;
      };

      const aNum = getNumericPrefix(a);
      const bNum = getNumericPrefix(b);

      // If both are numeric, sort descending
      if (aNum !== null && bNum !== null) {
        return bNum - aNum;
      }

      // If one is numeric, prioritize numeric
      if (aNum !== null) return -1;
      if (bNum !== null) return 1;

      // Both non-numeric → alphabetical descending
      return b.localeCompare(a, undefined, { numeric: true });
    });
  }
  setUserPermissions(permissions) {
    this.userPermissions = permissions;
  }
  getUserPermissions() {
    return this.userPermissions;
  }
  getUserAllowedPermissions(permissions: any[]): string[] {
    return permissions
      .filter(permission => permission.allow === 1)
      .map(permission => permission.key);
  }
  getAllowedKey(keys: string[], permissions: { key: string, allow: number }[]): string | null {
    for (const targetKey of keys) {
      for (const permission of permissions) {
        if (
          permission.key &&
          permission.key === targetKey &&
          permission.allow === 1
        ) {
          return targetKey;
        }
      }
    }
    return null;
  }
  getUserSettings(key?: string) {
    const data = StorageService.getStorageDataByKey(
      UserLocalStorageSettings.KEY_NAME,
      this.currentUser.id,
      this.currentUser.company.external_id,
      true,
    );
    return data ? (key ? data[key] : data) : null;
  }

  setUserSettings(data: any) {
    let currentSettings = this.getUserSettings();
    if (!currentSettings) {
      currentSettings = {
        userId: this.currentUser.id,
        companyId: this.currentUser.company.external_id,
      };
    }
    const mergedData = { ...currentSettings, ...data };
    StorageService.setStorageDataByKey(
      UserLocalStorageSettings.KEY_NAME,
      mergedData,
      this.currentUser.id,
      this.currentUser.company.external_id,
    );
  }

  strLimit(str: string, limit: number, suffix: string = '...'): string {
    if(str === undefined || str === null || str === '') {
      return '';
    }
    return str.length > limit ? str.substring(0, limit) + suffix : str;
  }
}
