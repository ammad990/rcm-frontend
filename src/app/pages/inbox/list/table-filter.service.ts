import { Injectable } from '@angular/core';
import {BehaviorSubject} from 'rxjs';
export interface FilterItem {
  filter: string; value: string;
}
@Injectable({
  providedIn: 'root',
})
export class TableFilterService {
  onFilterChange: BehaviorSubject<Array<FilterItem>> = new BehaviorSubject([]);
  constructor() { }
  setNumberFilter(filterId: string, filters: Array<FilterItem>):
    Array<{filter: string, value: string}> {
      const filterIds = ['total', 'current', 'bucket_30', 'bucket_60', 'bucket_60_more', 'due_date'];
    return filters.map(item => {
      if (filterId !== item.filter && filterIds.includes(item.filter)) {
        item.value = null;
      }
      return item;
    });
  }

  setDataToFilters(filter: string, value: string, filterArray: Array<FilterItem>): Array<FilterItem>  {
    if (!filterArray.some(i => i.filter === filter)) {
      filterArray.push({filter, value});
    } else {
      filterArray.find(i => i.filter === filter).value = value;
    }
    return filterArray;
  }

  sortBalanceASK(props) {
      return (a, b) => a.balance[props] - b.balance[props];
  }
  sortBalanceDESK(props) {
      return (a, b) => b.balance[props] - a.balance[props];
  }
  dateSort(props) {
      return (a, b) => {
          const dateA = new Date(a.due_date).getTime();
          const dateB = new Date(b.due_date).getTime();
          return props === 'asc' ? dateA - dateB : dateB - dateA;
      };
  }
}
