import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { NbToastrService } from '@nebular/theme';
import { CommonFunctions } from '../data/common';
import { ARAgingStorageEnum, ArDetails } from '../data/ar-details';
import { StorageService } from '../utils/storage.service';

@Injectable({
  providedIn: 'root',
})
export class HttpHelperService {
  constructor(
    public toastrService: NbToastrService,
    public commonFunctions: CommonFunctions,
  ) {}

  /**
   * Config params for request
   * @param filters
   * @param url
   */
  configHttpParams(filters: object, url: string): string {
    const user = this.commonFunctions.currentUser;
    let sortOrdering = StorageService.getStorageDataByKey(
      ARAgingStorageEnum.SORT_ORDERS,
      user.id,
      user.company.external_id,
      true,
    );
    sortOrdering = sortOrdering ? sortOrdering.sortOrders : [];
    const toParams = [];
    for (const key in filters) {
      if (filters[key]) {
        switch (key) {
          case 'workflow':
            filters[key].forEach((item, k) => {
              toParams.push(`workflows[${k}]=${item !== 'No workflow' ? item : ''}`);
            });
            break;
          case 'status':
            filters[key].split(',').forEach((item, k) => {
              toParams.push(`statuses[${k}]=${item}`);
            });
            break;
          case 'facilities':
            break;
          case 'facility':
            const parseFacility = JSON.parse(filters[key]);
            if (parseFacility) {
              JSON.parse(filters[key]).forEach((id, index) => {
                toParams.push(`facilities[${index}]=${id}`);
              });
            }
            break;
          case 'order_by':
            const orderPosition = sortOrdering.indexOf('order_by') != -1 ? sortOrdering.indexOf('order_by') : 0;
            const parseOrderBy = JSON.parse(filters[key]);
            if (parseOrderBy) {
              toParams.push(`order_by[${orderPosition}][column]=${parseOrderBy[0]}`);
              toParams.push(`order_by[${orderPosition}][order]=${parseOrderBy[1]}`);
            }
            // toParams.push();
            // toParams.push(this.commonFunctions.checkOrder('', filters[key]));
            break;
          case 'buckets_colors':
            toParams.push(this.commonFunctions.checkColor('', filters[key]));
            break;
          case 'payer_type':
            const parseData = JSON.parse(filters[key]);
            if (parseData) {
              JSON.parse(filters[key]).forEach((id, index) => {
                toParams.push(`payer_types[${index}]=${id}`);
              });
            }
            break;
          case 'payer_desc':
            const payerDesc = JSON.parse(filters[key]);
            if (payerDesc) {
              JSON.parse(filters[key]).forEach((id, index) => {
                toParams.push(`payers[${index}]=${id}`);
              });
            }
            break;
          case 'amount_filter':
            const amountFilter = JSON.parse(filters[key]);
            JSON.parse(filters[key]).forEach((value, index) => {
              const valueFrom = value.value_from ? value.value_from.replace(/[^-0-9.]/g, '') : '';
              const valueTo = value.value_to ? value.value_to.replace(/[^-0-9.]/g, '') : '';
              toParams.push(`${value.column}_${value.type}=${valueFrom},${valueTo}`);
            });
            break;
          case 'buckets_colors_v2':
            const colorFilter = JSON.parse(filters[key]);
            colorFilter.forEach((value, index) => {
              if (value.color) {
                const color = value.color?.replace('#', '');
                toParams.push(`bucket_color[${value.column}]=${color}`);
              }
            });
            break;
          case 'workflow_filter':
            const wfFilter = JSON.parse(filters[key]);
            wfFilter.forEach((value, index) => {
              if (value.value) {
                toParams.push(`workflow_filter[${value.column}]=${value.value}`);
              }
            });
            break;
          case 'discharge_date':
            const dischargeData = JSON.parse(filters[key]);
            if (dischargeData)
              toParams.push(
                `discharge_date=${dischargeData.type},${dischargeData.value_from},${dischargeData.value_to}`,
              );
            break;
          case 'admit_date':
            const admitDate = JSON.parse(filters[key]);
            if (admitDate) toParams.push(`admit=${admitDate.type},${admitDate.value_from},${admitDate.value_to}`);
            break;
          case 'discharge_date_in':
            const dischargeDateIn = JSON.parse(filters[key]);
            break;
          case 'admit_date_in':
            const admitDateIn = JSON.parse(filters[key]);
            break;
          /**
           * Order by resident
           * it's takes multidimensional array to sort multiple columns
           * first key of each child array pointed the column name and
           * second key of each child array pointed the sorting type
           */
          case 'order_by_resident':
            const residentBy = JSON.parse(filters[key]);
            if (residentBy) {
              const orderNumber =
                sortOrdering.indexOf('order_by_resident') != -1 ? sortOrdering.indexOf('order_by_resident') : 5;
              JSON.parse(filters[key]).forEach((id, index) => {
                toParams.push(`order_by[${index + orderNumber}][column]=${id[0]}`);
                toParams.push(`order_by[${index + orderNumber}][order]=${id[1]}`);
              });
            }
            break;
          case 'order_by_insurance':
            const orderByInsuranceCo = JSON.parse(filters[key]);
            const orderByInsurancePosition =
              sortOrdering.indexOf('order_by_insurance') != -1 ? sortOrdering.indexOf('order_by_insurance') : 4;
            if (orderByInsuranceCo) {
              toParams.push(`order_by[${orderByInsurancePosition}][column]=${orderByInsuranceCo[0]}`);
              toParams.push(`order_by[${orderByInsurancePosition}][order]=${orderByInsuranceCo[1]}`);
            }
            break;
          case 'order_by_payer_name':
            const orderByPayerName = JSON.parse(filters[key]);
            const orderByPayerNamePosition =
              sortOrdering.indexOf('order_by_payer_name') != -1 ? sortOrdering.indexOf('order_by_payer_name') : 3;
            if (orderByPayerName) {
              toParams.push(`order_by[${orderByPayerNamePosition}][column]=${orderByPayerName[0]}`);
              toParams.push(`order_by[${orderByPayerNamePosition}][order]=${orderByPayerName[1]}`);
            }
            break;
          case 'order_by_payer_type':
            const orderByPayerType = JSON.parse(filters[key]);
            const orderByPayerTypePosition =
              sortOrdering.indexOf('order_by_payer_type') != -1 ? sortOrdering.indexOf('order_by_payer_type') : 2;
            if (orderByPayerType) {
              toParams.push(`order_by[${orderByPayerTypePosition}][column]=${orderByPayerType[0]}`);
              toParams.push(`order_by[${orderByPayerTypePosition}][order]=${orderByPayerType[1]}`);
            }
            break;
          case 'order_by_facility':
            const orderByFacilityPosition =
              sortOrdering.indexOf('order_by_facility') != -1 ? sortOrdering.indexOf('order_by_facility') : 1;
            const orderByFacilities = JSON.parse(filters[key]);
            if (orderByFacilities) {
              toParams.push(`order_by[${orderByFacilityPosition}][column]=${orderByFacilities[0]}`);
              toParams.push(`order_by[${orderByFacilityPosition}][order]=${orderByFacilities[1]}`);
            }
            break;
          case 'order_by_discharge_date':
            const orderByDischargeDatePosition =
              sortOrdering.indexOf('order_by_discharge_date') != -1
                ? sortOrdering.indexOf('order_by_discharge_date')
                : 1;
            const orderByDischargeDate = JSON.parse(filters[key]);
            if (orderByDischargeDate) {
              toParams.push(`order_by[${orderByDischargeDatePosition}][column]=${orderByDischargeDate[0]}`);
              toParams.push(`order_by[${orderByDischargeDatePosition}][order]=${orderByDischargeDate[1]}`);
            }
            break;
          case 'order_by_admit_date':
            const orderByAdmitDatePosition =
              sortOrdering.indexOf('order_by_admit_date') != -1 ? sortOrdering.indexOf('order_by_admit_date') : 1;
            const orderByAdmitDate = JSON.parse(filters[key]);
            if (orderByAdmitDate) {
              toParams.push(`order_by[${orderByAdmitDatePosition}][column]=${orderByAdmitDate[0]}`);
              toParams.push(`order_by[${orderByAdmitDatePosition}][order]=${orderByAdmitDate[1]}`);
            }
            break;
          case 'insurance_companies':
            toParams.push(this.commonFunctions.checkInsurance('', filters[key]));
            break;
          default:
            toParams.push(`${key}=${filters[key]}`);
            break;
        }
      }
    }

    const orderArray = toParams.filter(item => item.startsWith('order_by'));
    const nonOrderArray = toParams.filter(item => !item.startsWith('order_by') && item !== '');

    orderArray.sort((a, b) => {
      const indexA = parseInt(a.match(/\[(\d+)\]/)[1], 10);
      const indexB = parseInt(b.match(/\[(\d+)\]/)[1], 10);
      return indexA - indexB;
    });

    const result = [...orderArray, ...nonOrderArray];
    if (result.length > 0) {
      url += `?${result.join('&')}`;
    }
    return url;
  }

  /**
   * Error handler function
   * @param error
   */
  errorHandler(error: HttpErrorResponse): { title: string; detail: Array<any> } {
    const e = error.error.message ? error.error.message : error.message ? error.message : 'Unknown error';
    if ((error.status && error.status === 401) || e.toLowerCase().includes('unauthenticated')) {
      return this.redirectToLogin();
    }
    const errorMessage = { title: '', detail: [] };

    errorMessage.title = e;
    if (error.error.errors) {
      for (const key in error.error.errors) {
        if (error.error.errors.hasOwnProperty(key)) {
          errorMessage.detail.push(error.error.errors[key]);
        }
      }
    }
    return errorMessage;
  }

  redirectToLogin(): { title: string; detail: Array<any> } {
    this.commonFunctions.checkTokenExpiryAndLogout(true);
    return { title: 'unauthenticated', detail: [] };
  }

  errorToasterError(error): void {
    const errorMessage = this.errorHandler(error);
    if (errorMessage.title == 'unauthenticated') {
      return;
    }
    this.toastrService.show(errorMessage.detail.join(' \n'), errorMessage.title, {
      status: 'danger',
      destroyByClick: true,
      duration: 5000,
    });
  }
}
