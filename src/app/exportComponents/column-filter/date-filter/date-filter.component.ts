import { Component, EventEmitter, Inject, Input, Output } from '@angular/core';
import { DateFilterItem } from '../models';
// import {APP_CONFIG, AppConfig} from '../../../app-config.module';

@Component({
  standalone: false,
  selector: 'ngx-cf-date-filter',
  templateUrl: './date-filter.component.html',
  styleUrls: ['./date-filter.component.scss'],
})
export class DateFilterComponent {
  @Input() showDateFilter: boolean = false;
  @Input() selectedDateFilter: DateFilterItem = { type: null, title: null };
  @Input() dateError: string = null;
  @Output() onDateFilterChange: EventEmitter<DateFilterItem> = new EventEmitter<DateFilterItem>();
  public filterOptions: DateFilterItem[] = [
    { type: 'less_than', title: 'Before' },
    { type: 'greater_than', title: 'After' },
    { type: 'between', title: 'Between' },
    // {type: 'equal', title: 'Equals'},
    // {type: 'not_equal', title: 'Does not equal'},
  ];

  constructor() {}

  selectFilter($event: string) {
    if (!$event) {
      this.selectedDateFilter = { type: null, title: null, value_from: null, value_to: null };
    } else {
      const opt = this.filterOptions.find(o => o.type === $event);
      this.selectedDateFilter = {
        ...opt,
        value_from: null,
        value_to: null,
      };
    }
    this.onDateFilterChange.emit(this.selectedDateFilter);
  }
}
