import { Component, Input, OnInit } from '@angular/core';
import { Cell } from 'angular2-smart-table';
import { ArDetails } from '../../../../../@core/data/ar-details';

@Component({
  standalone: false,
  selector: 'ngx-inbox-create-date',
  templateUrl: './inbox-create-date.component.html',
  styleUrls: ['./inbox-create-date.component.scss'],
})
export class InboxCreateDateComponent implements OnInit {
  value: string;
  rowData: any;
  formatCreatedDate: string;
  toDateFormat: string = 'MMM DD';
  defaultTimezone: string = 'America/New_York';

  static componentInit(instance: InboxCreateDateComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(private adDetailService: ArDetails) {}

  ngOnInit(): void {
    this.formatCreatedDate = this.adDetailService.getTimeForCurrentTimezone(this.value, '');
    this.formatCreatedDate = this.adDetailService.convertDateFormat('ddd M/D/YYYY h:mm:ssa', 'MMM DD', this.formatCreatedDate);
  }
}
