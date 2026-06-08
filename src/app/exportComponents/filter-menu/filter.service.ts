import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FilterObject } from './models';
import { BehaviorSubject, Subject } from 'rxjs';
import { Location } from '@angular/common';
import { ChoiceFilterElement } from '../column-filter/models';
import { CommonFunctions } from '../../@core/data/common';
import { Browser } from 'leaflet';
import win = Browser.win;
export interface FilterItem {
  filter: string;
  value: string;
}
@Injectable({
  providedIn: 'root',
})
export class FilterService {
  baseUrl: string = window['env'].baseUrl;
  public filterChange: BehaviorSubject<FilterObject> = new BehaviorSubject<FilterObject>(null);

  private filterTypes = {
    'ar-aging': {
      url: '/pages/ar-aging',
    },
    inbox: {
      url: '/pages/inbox',
    },
    dashboard: {
      url: '/pages/dashboard',
    },
  };

  onFilterChange: BehaviorSubject<Array<FilterItem>> = new BehaviorSubject([]);
  public insuranceCompanies: BehaviorSubject<ChoiceFilterElement[]> = new BehaviorSubject<ChoiceFilterElement[]>([]);
  public payerTypes: BehaviorSubject<ChoiceFilterElement[]> = new BehaviorSubject<ChoiceFilterElement[]>([]);
  public payerNames: BehaviorSubject<ChoiceFilterElement[]> = new BehaviorSubject<ChoiceFilterElement[]>([]);

  constructor(
    private httpClient: HttpClient,
    private location: Location,
    private commonService: CommonFunctions,
  ) {}

  public getFilters(query: string = null) {
    return this.httpClient.get<FilterObject[]>(this.baseUrl + 'filters' + '?' + query);
  }

  public getFilterById(uuid: number) {
    return this.httpClient.get<FilterObject>(this.baseUrl + 'filters/' + uuid);
  }

  public saveFilter(data: any) {
    return this.httpClient.post<FilterObject>(this.baseUrl + 'filters', data);
  }

  public deleteFilter(id: number) {
    return this.httpClient.delete(this.baseUrl + 'filters/' + id);
  }

  public getUrlToCopy(uuid: string, filterType: string): string {
    if (this.filterTypes.hasOwnProperty(filterType)) {
      const matchedItem = this.filterTypes[filterType];
      return `${window.location.origin}${matchedItem.url}?filter=${uuid}&company_id=${this.commonService.currentUser.company.external_id}`;
    }
  }

  public redirectToBaseUrl(filterType: string): void {
    if (this.filterTypes.hasOwnProperty(filterType)) {
      const matchedItem = this.filterTypes[filterType];
      window.location.replace(matchedItem.url);
    }
  }
}
