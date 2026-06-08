import { Component, Input, OnInit } from '@angular/core';
import { CustomFilterObject } from '../../models';
import * as uuid from 'uuid';
import { CustomFilterService } from '../custom-filter.service';
import { ChoiceFilterElement } from '../../../column-filter/models';
import { FilterService } from '../../filter.service';
import { CommonFunctionsService } from '../../../../@core/mock/common-functions.service';
import { ColorObject } from '../../../color-label/model';

@Component({
  standalone: false,
  selector: 'ngx-filter-item',
  templateUrl: './filter-item.component.html',
  styleUrls: ['./filter-item.component.scss'],
})
export class FilterItemComponent implements OnInit {
  @Input() item: CustomFilterObject;
  @Input() colorList: Array<ColorObject> = [];
  @Input() workflows: Array<{ id: number; name: string; attached_to: string }> = [];
  selectedDateFilter = { type: null, title: null };
  public insuranceCompanies: ChoiceFilterElement[] = [];
  public payerTypes: ChoiceFilterElement[] = [];
  public payerNames: ChoiceFilterElement[] = [];
  public choiceLabel: string = '';
  public columns: any[] = [
    { id: 'facilities.name', title: 'Facility' },
    { id: 'residents.first_name', title: 'Patient' },
    { id: 'payer_types.id', title: 'Payer Types' },
    { id: 'payer_id', title: 'Payer Name' },
    { id: 'insurance_company_id', title: 'Insurance' },
    { id: 'residents.admit', title: 'Admit Date' },
    { id: 'residents.discharged_date', title: 'DC Date' },
    { id: 'total', title: 'Balance' },
    { id: 'current', title: 'Current' },
    { id: 'bucket_30', title: 'Bucket 30' },
    { id: 'bucket_60', title: 'Bucket 60' },
    { id: 'bucket_90', title: 'Bucket 90' },
    { id: 'bucket_120', title: 'Bucket 120' },
    { id: 'bucket_150', title: 'Bucket 150' },
    { id: 'bucket_180', title: 'Bucket 180' },
    { id: 'bucket_210', title: 'Bucket 210' },
    { id: 'bucket_240', title: 'Bucket 240' },
    { id: 'bucket_270', title: 'Bucket 270' },
    { id: 'bucket_300', title: 'Bucket 300' },
    { id: 'bucket_330', title: 'Bucket 330' },
    { id: 'bucket_360', title: 'Bucket 360' },
  ];

  private bucket24Company = [
    { id: 'bucket_390', title: 'Bucket 390' },
    { id: 'bucket_420', title: 'Bucket 420' },
    { id: 'bucket_450', title: 'Bucket 450' },
    { id: 'bucket_480', title: 'Bucket 480' },
    { id: 'bucket_510', title: 'Bucket 510' },
    { id: 'bucket_540', title: 'Bucket 540' },
    { id: 'bucket_570', title: 'Bucket 570' },
    { id: 'bucket_600', title: 'Bucket 600' },
    { id: 'bucket_630', title: 'Bucket 630' },
    { id: 'bucket_660', title: 'Bucket 660' },
    { id: 'bucket_690', title: 'Bucket 690' },
  ];
  isOpen: boolean = false;

  constructor(
    private customFilterService: CustomFilterService,
    private filterService: FilterService,
    private commonService: CommonFunctionsService,
  ) {}

  ngOnInit(): void {
    if (this.commonService.is24BucketCompany()) {
      this.columns = [...this.columns, ...this.bucket24Company];
    }
    this.insuranceCompanies = this.filterService.insuranceCompanies.getValue();
    this.payerTypes = this.filterService.payerTypes.getValue();
    this.payerNames = this.filterService.payerNames.getValue();
  }

  addGroup() {
    const id = uuid.v4();
    this.item.items.push({
      id: id,
      condition: 'and',
      type: 'group',
      items: [],
    });
    if (this.item.errors?.length > 0) {
      this.item.errors = [];
    }
  }

  addItem() {
    const id = uuid.v4();
    this.item.items.push({
      id: id,
      condition: null,
      type: 'filter',
      column: '',
      value: '',
    });
    if (this.item.errors?.length > 0) {
      this.item.errors = [];
    }
  }

  deleteItem(item: CustomFilterObject) {
    this.customFilterService.customFilterDelete.next(item);
  }

  onSelectChoice($event: any) {
    if ($event[0].constructor === Array) {
      this.item.value = $event.join().split(',').map(Number);
    } else {
      this.item.value = $event;
    }
  }

  onColumnSelectChange($event: string) {
    if (['payer_id', 'payer_types.id', 'insurance_company_id'].includes($event)) {
      this.item.condition = 'in';
      this.item.value = [];
    } else {
      this.item.condition = null;
      if ($event == 'residents.first_name' || $event == 'facilities.name') {
        // pre-select contains option for facility and residents
        this.item.condition = 'contains';
      }
      this.item.value = null;
    }
    this.item.errors = [];
  }

  public isAmountColumn() {
    if (this.item.column.includes('bucket_') || this.item.column === 'current' || this.item.column === 'total') {
      return true;
    }
    return false;
  }

  public hasError(key: string) {
    if (this.item.errors) {
      return this.item.errors.find(el => el.hasOwnProperty(key));
    }
  }
}
