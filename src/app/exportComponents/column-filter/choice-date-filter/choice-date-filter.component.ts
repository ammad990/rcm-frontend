import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ChoiceDateFilterService } from './choice-date-filter.service';
import { ChoiceDateItem, ChoiceDateItemDays, ChoiceDateItemMonths } from './models';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-choice-date-filter',
  templateUrl: './choice-date-filter.component.html',
  styleUrls: ['./choice-date-filter.component.scss'],
})
export class ChoiceDateFilterComponent implements OnInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() choiceDates: (string | null)[] = [];
  @Input() selectedDate: string[] = [];
  @Input() allowBlankOption: boolean = false;
  @Output() onDateFilterChange: EventEmitter<any> = new EventEmitter<any>();
  public dateHierarchy: ChoiceDateItem[] = [];
  public selectAll: boolean = false;
  @Input() columnName: string;
  @Input() previousChoiceDates: string[];

  constructor(
    private httpClient: HttpClient,
    private choiceDateFilterService: ChoiceDateFilterService,
  ) {}

  ngOnInit(): void {
    if (this.allowBlankOption && !this.choiceDates.includes(null) && !this.choiceDates.includes('null')) {
      this.choiceDates.push(null);
    }

    this.choiceDates.sort((a, b) => {
      if (a === null) return 1; // Move nulls to the end
      if (b === null) return -1; // Move nulls to the beginning

      return b.localeCompare(a);
    });
    this.buildDateHierarchy();

    this.subscriptions$.add(
      this.choiceDateFilterService.onChangeDate.subscribe(data => {
        this.setSelectedDate();
        this.onDateFilterChange.emit(this.selectedDate);
      }),
    );
    if (this.selectedDate.length === this.choiceDates.length) {
      this.selectAll = true;
    }

    if (this.columnName === 'admit_date'
      || this.columnName === 'discharge_date'
      || this.columnName === 'create_date'
      || this.columnName === 'due_date'
      ) {
      if (this.previousChoiceDates?.length == 0) {
        this.selectAll = true;
        this.ckBoxSelectAll(true);
      } else {
        this.updateSelectAllStatus();
      }
    }
  }

  ngOnDestroy(): void {
    this.subscriptions$.unsubscribe();
  }

  private buildDateHierarchy() {
    for (const dateStr of this.choiceDates) {
      if (dateStr == null) {
        break;
      }
      const dateRegex = /^(\d{4}-\d{2}-\d{2})/;
      const dateMatch = dateStr.match(dateRegex);
      if (dateMatch && dateMatch.length > 0) {
        const [year, month, day] = dateMatch[0].split('-').map(Number);

        if (!this.dateHierarchy.find(el => el.year === year)) {
          this.dateHierarchy.push({
            year: year,
            months: [],
          });
        }

        const yearItem = this.dateHierarchy.find(el => el.year === year);
        if (yearItem && !yearItem.months.find(el => el.month === month)) {
          const monthNames: string[] = [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December',
          ];
          yearItem.months.push({
            month: month,
            monthName: monthNames[month - 1],
            days: [],
          });
        }

        if (
          !this.dateHierarchy
            .find(el => el.year === year)
            .months.find(el => el.month === month)
            .days.find(el => el.day === day)
        ) {
          this.dateHierarchy
            .find(el => el.year === year)
            .months.find(el => el.month === month)
            .days.push({ date: dateStr, day: day, selected: this.selectedDate.includes(dateStr) });
        }
      }
    }
  }

  hasNullChoiceDates(): boolean {
    return this.choiceDates.includes(null) || this.choiceDates.includes('null');
  }

  onCheckedYear(year: ChoiceDateItem) {
    year.selected = !year.selected;

    if (year.selected) {
      year.months.forEach(month => {
        month.selected = true;
        month.days.forEach(day => {
          day.selected = true;
        });
      });
    } else {
      year.months.forEach(month => {
        month.selected = false;
        month.days.forEach(day => {
          day.selected = false;
        });
      });
    }
    this.updateSelectAllStatus();
    this.choiceDateFilterService.onChangeDate.next(year);
  }

  onCheckedMonth(month: ChoiceDateItemMonths) {
    month.selected = !month.selected;
    if (month.selected) {
      month.days.forEach(day => {
        day.selected = true;
      });
    } else {
      month.days.forEach(day => {
        day.selected = false;
      });
    }
    this.updateSelectAllStatus();
    this.choiceDateFilterService.onChangeDate.next(month);
  }

  onCheckedDay(day: ChoiceDateItemDays) {
    day.selected = !day.selected;
    if (day.selected) {
      this.selectedDate.push(day.date);
    } else {
      this.selectedDate.splice(this.selectedDate.indexOf(day.date), 1);
    }
    this.updateSelectAllStatus();
    // this.choiceDateFilterService.onChangeDate.next(day);
  }
  private updateSelectAllStatus(): void {
  let totalDays = 0;
  let selectedDays = 0;

  this.dateHierarchy.forEach(year => {
    year.months.forEach(month => {
      month.days.forEach(day => {
        totalDays++;
        if (day.selected) {
          selectedDays++;
        }
      });
    });
  });

  const hasNull = this.hasNullChoiceDates();
  const isNullSelected = this.selectedDate.includes('null');
  const shouldSelectAll = hasNull
    ? (selectedDays === totalDays && isNullSelected)
    : (selectedDays === totalDays);

  this.selectAll = shouldSelectAll;
}

  btnOnClear() {
    this.selectedDate = [];
    this.setSelectedDate({ clear: true });
    this.onDateFilterChange.emit(this.selectedDate);
    this.updateSelectAllStatus()
  }

  btnOnSelectAll() {
    this.setSelectedDate({ selectAll: true });
    this.onDateFilterChange.emit(this.selectedDate);
  }

  private setSelectedDate(options: { selectAll?: boolean; clear?: boolean } = { selectAll: false, clear: false }) {
    const oldSelectedDates = [...this.selectedDate];
    this.selectedDate = [];
    this.dateHierarchy.forEach(year => {
      if (options.selectAll) {
        year.selected = true;
      }

      if (options.clear) {
        year.selected = false;
      }
      year.months.forEach(month => {
        if (options.selectAll) {
          month.selected = true;
        }

        if (options.clear) {
          month.selected = false;
        }
        month.days.forEach(day => {
          if (options.selectAll) {
            day.selected = true;
          }

          if (options.clear) {
            day.selected = false;
          }
          if (day.selected) {
            this.selectedDate.push(day.date);
          }
        });
      });
    });
    if (oldSelectedDates.includes('null')) {
      this.selectedDate.push('null');
    }
    if (options.selectAll && !oldSelectedDates.includes('null')) {
      this.selectedDate.push('null');
    }
    if (options.clear) {
      this.selectedDate.splice(this.selectedDate.indexOf('null'), 1);
    }
  }

  isAnyDateSelectedOfMonth(month: ChoiceDateItemMonths) {
    const firstSelected = month.days.find(el => el.selected);
    return !!firstSelected;
  }

  isAllDateSelectedOfMonth(month: ChoiceDateItemMonths) {
    const firstUnSelected = month.days.find(el => !el.selected);
    !firstUnSelected ? (month.selected = true) : (month.selected = false);
    return !firstUnSelected;
  }

  isAnyDateSelectedOfYear(year: ChoiceDateItem): boolean {
    let dd: boolean = false;
    year.months.forEach(element => {
      const ddd = element.days.find(el => el.selected);
      if (ddd) {
        dd = true;
      }
    });
    return dd;
  }

  isAllDateSelectedOfYear(year: ChoiceDateItem) {
    let dd: boolean = true;
    year.months.forEach(element => {
      const ddd = element.days.find(el => !el.selected);
      if (ddd) {
        dd = false;
      }
    });
    dd ? (year.selected = true) : (year.selected = false);
    return dd;
  }

  onBlankCheck() {
    const updatedDate = [...this.selectedDate]; // create a shallow copy
    if (updatedDate.includes('null')) {
      updatedDate.splice(updatedDate.indexOf('null'), 1);
    } else {
      updatedDate.push('null');
    }
    this.selectedDate = [...updatedDate];
    this.onDateFilterChange.emit(this.selectedDate);
    this.updateSelectAllStatus();
  }

  ckBoxSelectAll($event: boolean) {
    if ($event) {
      this.setSelectedDate({ selectAll: true });
    } else {
      this.selectedDate = [];
      this.setSelectedDate({ clear: true });
    }
    this.onDateFilterChange.emit(this.selectedDate);
  }
}
