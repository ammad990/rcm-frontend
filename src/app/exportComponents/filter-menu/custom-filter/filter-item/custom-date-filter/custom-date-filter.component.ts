import { Component, Inject, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import * as moment from 'moment';

import { DateFilterItem } from '../../../../column-filter/models';
import { APP_CONFIG, AppConfig } from '../../../../../app-config.module';

@Component({
  standalone: false,
  selector: 'ngx-custom-date-filter',
  templateUrl: './custom-date-filter.component.html',
  styleUrls: ['./custom-date-filter.component.scss'],
})
export class CustomDateFilterComponent implements OnInit {
  @Input() item: any;

  public filterOptions: DateFilterItem[] = [
    { type: 'less_than', title: 'Before' },
    { type: 'greater_than', title: 'After' },
    { type: 'between', title: 'Between' },
    { type: 'equals', title: 'Equals' },
    { type: 'does_not_equal', title: 'Not Equals' },
  ];

  public selectedDateFilter = {
    value_from: null as string | null,
    value_to: null as string | null,
  };

  public form: FormGroup;

  constructor(
    @Inject(APP_CONFIG) public config: AppConfig,
    private datePipe: DatePipe,
    private fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.initializeValues();
  }

  private initForm(): void {
    this.form = this.fb.group({
      date_from: [''],
      date_to: [''],
    });
  }

  private initializeValues(): void {
    this.item.value = this.item.value || [];

    if (this.item.value.length > 0) {
      const fromDate = new Date(this.item.value[0]);
      this.selectedDateFilter.value_from = this.formatDate(fromDate);
      this.form.get('date_from')?.setValue(fromDate);
    }

    if (this.item.value.length > 1) {
      const toDate = new Date(this.item.value[1]);
      this.selectedDateFilter.value_to = this.formatDate(toDate);
      this.form.get('date_to')?.setValue(toDate);
    }
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'MM/dd/yyyy') || '';
  }

  validateDate(): void {
    const { value_from, value_to } = this.selectedDateFilter;

    this.item.value = value_from ? [value_from] : [];
    if (value_to) {
      this.item.value.push(value_to);
    }
  }

  selectFilter(_event: string): void {
    this.item.value = [];
    this.selectedDateFilter = { value_from: null, value_to: null };
    this.form.reset();
  }

  hasError(value: string) {
    if (this.item.errors) {
      return this.item.errors.find(el => el.hasOwnProperty(value));
    }
  }

  setFromDate(date: Date): void {
    this.selectedDateFilter.value_from = this.formatDate(date);
    this.validateDate();
  }

  setToDate(date: Date): void {
    this.selectedDateFilter.value_to = this.formatDate(date);
    this.validateDate();
  }
}
