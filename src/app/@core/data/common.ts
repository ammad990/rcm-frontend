import { ElementRef, ChangeDetectorRef } from '@angular/core';
import { NbTrigger } from '@nebular/theme';
import { UserItem } from './users';
import { Subject, Subscription } from 'rxjs';

export interface FilterItem {
  filter: string;
  value: string;
}
export interface StatusItems {
  code: number;
  color: string;
  description: string;
  enabled: number;
  name: string;
}

export const enum UserLocalStorageSettings {
  KEY_NAME = 'User-Settings',
  NAVIGATION_TOUR = 'navigationTour',
}

export abstract class CommonFunctions {
  abstract mainAdmin;
  abstract currentUser;
  abstract dialogConfig;
  abstract documentClicked;
  abstract readonly pagesTitle: any;
  abstract pageTitle: string;

  abstract convertDate(dateAgo?: number, currentDateString?: string, currentDateFormat?: string);

  abstract sortObjectArray(array: object[], key): [];

  abstract checkIfFieldBigger(balanceValue: number, maxValue: number): number;

  abstract getPercent(num, from): number;

  abstract setDataToFilters(filter: string, value: string, filterArray: Array<FilterItem>): Array<FilterItem>;

  abstract setNumberFilter(filterId: string, fieldIds: Array<string>, filters: Array<FilterItem>): Array<FilterItem>;

  abstract dateConvert(data: string): string;

  abstract isDueDate(data: string): number;

  abstract currencyConvertNoCoin(currency: string): string;

  abstract removeActiveRow(that: string): void;

  abstract scrollToTop(that: string): void;

  abstract checkFacility(urlPath: string, facility_id?): string;

  abstract checkInsurance(urlPath: string, insurance_co?): string;

  abstract checkOrder(urlPath: string, facility_id?): string;

  abstract checkColor(urlPath: string, color?): string;

  abstract checkTextOverflow(
    elementRef: ElementRef,
    cdr: ChangeDetectorRef,
  ): { isOverflowing: boolean; tooltipTrigger: NbTrigger };

  abstract setMultiParams(apiUrl: string, ids: number[], status, ownerId?, apply_to_all?, comment?): string;

  abstract getTimezone(): string;

  abstract downloadFile(data: Blob, name: string, element: ElementRef, format): void;

  abstract setTitleToPageTab(title: string): void;

  abstract showSuccessToasterMessage(message: string): void;

  abstract sumValuesArray(array, key: string): void;

  abstract getStatusHtml(array, tasksLength): string;

  abstract sortUsersAsk(users: UserItem[]): UserItem[];

  abstract getBgTransparencyWithMin(percent?: number): string;

  abstract setColumnSettings(title: string, colClass: string, width: string, type: string): object;

  abstract calcDueDateDate(date: string): string;

  abstract clone(date: object): any;

  abstract isResidentPage(): boolean;

  abstract getUserName(first, last, coma?: boolean): string;

  abstract currentDate(): string;

  abstract checkPayerType(companyId): boolean;

  abstract is24BucketCompany(): boolean;

  abstract isJSON(str): boolean;

  abstract excludeKeys(data: object, key: string): any;

  abstract stripTags(str: string): string;

  abstract canTriggerWorkflow;

  abstract removeNoteLink: any;

  abstract setBalanceDialogRef(ref: object): any;

  abstract getBalanceDialogRef(): any;

  abstract setBucketDialogRef(ref: object): any;

  abstract getBucketDialogRef(): any;
  abstract setPeriodicDate(str: string): any;

  abstract getPeriodicDate(): any;

  abstract clickOnTableForHighlightColumn(event: any, tableName: string): { row: number; column: number } | undefined;

  abstract redirectToResident(id: number): any;

  abstract getImageType(buffer): any;

  abstract getBase64ImageFromURL(imageURL): any;

  abstract clearAllFilters: Subject<string>;

  abstract getStatusCodes(type: string): any;

  abstract addWorkflowAttached(data: object): any;

  abstract getAllBuckets(): any;

  abstract hideTooltip(): any;

  abstract hexIsDark(color: string): boolean;

  abstract setStatusList(data: Array<StatusItems>): void;

  abstract getStatusList(): Array<StatusItems>;

  abstract getCDKPositions(): any;

  abstract redirectPage(url: string, newTab: boolean): void;

  abstract checkTokenExpiryAndLogout(skipCheck?: boolean): void;

  abstract getLastPage(user?): string | null;

  abstract setLastPage(url: string, user?): void;

  abstract removeLastPage(user?): void;

  abstract getAttachedTo(str: string): string;

  abstract transformNumber(input: number, decimalMin?: number, decimalMax?: number): string;

  abstract openChangesModal(checkForChanges: boolean, ref): void;

  abstract balanceModalTooltip(): string;

  abstract setPatientArDialogRef(ref: object): any;

  abstract getPatientArDialogRef(): any;

  abstract setPatientBucketDialogRef(ref: object): any;

  abstract getPatientBucketDialogRef(): any;

  abstract setWorkflowTriggerDialogRef(ref: object): any;

  abstract getWorkflowTriggerDialogRef(): any;

  abstract setWorkflowAssociationDialogRef(ref: object): any;

  abstract getWorkflowAssociationDialogRef(): any;

  abstract setCustomTextLinkRef(open: boolean): any;

  abstract getCustomTextLinkRef(): any;

  abstract isPatientDetailPage(): boolean;

  abstract sortGlCodes(glCodes: string[]): string[];

  abstract getUserAllowedPermissions(permissions: any): any;

  abstract setUserPermissions(permissions: any): any;

  abstract getUserPermissions(): any;

  abstract getAllowedKey(keys: string[], permissions: { key: string, allow: number }[]);

  abstract getUserSettings(key?: string): any;

  abstract setUserSettings(data: any): void;

  abstract strLimit(str: string, limit: number, suffix?: string): string;
}
