import {
  Component, Inject,
  OnChanges, OnDestroy,
  OnInit,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {DefaultFilter} from 'angular2-smart-table';
import {UntypedFormControl} from '@angular/forms';
import {ArDetails} from '../../../../../@core/data/ar-details';
import {CommonFunctions} from '../../../../../@core/data/common';
import {APP_CONFIG, AppConfig} from '../../../../../app-config.module';
import {Subscription} from 'rxjs';

@Component({
  standalone: false,
  selector: 'ngx-date-filter',
  template: '' +
    '<div class="d-flex flex-row align-items-center" style="min-width: 120px">' +
    '<nb-checkbox (checkedChange)="toggle($event)" class="ml-1"> <span style="color: #6c757d; font-weight: 200">no DC date</span> </nb-checkbox>' +
    // '<input type="text" nbInput [formControl]="dateControl" [nbDatepicker]="dueDateFilterFrom" style="padding-left: 5px">\n' +
    // '<nb-datepicker #dueDateFilterFrom [format]="config.dateFormat"></nb-datepicker>' +
    ' </div>',
})
export class DateFilterComponent extends DefaultFilter implements OnInit, OnChanges, OnDestroy {
  dateControl = new UntypedFormControl();
  @ViewChild('dueDateFilterFrom') dueDateFilterFrom: TemplateRef<any>;
  private _dateControlSubscription: Subscription = new Subscription();

  constructor(
    private arDetailsService: ArDetails,
    private commonFunctions: CommonFunctions,
    @Inject(APP_CONFIG) public config: AppConfig,
  ) {
    super();
  }

  ngOnInit(): void {
    this._dateControlSubscription = this.dateControl.valueChanges.subscribe((date) => {
      const dateTimeFormat = this.commonFunctions.dateConvert(date);
      const dateTimeFormat1 = new Intl.DateTimeFormat('en', {year: 'numeric', month: '2-digit', day: '2-digit'});
      const [{value: month}, , {value: day}, , {value: year}] = dateTimeFormat1.formatToParts(date);
      this.arDetailsService.onArFiltersChange.next(
        this.commonFunctions.setDataToFilters(this.column.id,
          dateTimeFormat !== '0/1/1970' ? `${year}-${month}-${day}` : '',
          this.arDetailsService.onArFiltersChange.getValue()),
      );
    });
  }

  ngOnChanges(changes: SimpleChanges): void {

  }

  toggle($event) {
    this.arDetailsService.onArPageFiltersChange.next(
      this.commonFunctions.setDataToFilters('discharged_date_type',
        $event ? 'without_date' : null,
        this.arDetailsService.onArFiltersChange.getValue()),
    );
  }

  ngOnDestroy() {
    this._dateControlSubscription.unsubscribe();
  }
}
