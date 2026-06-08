import {Component, OnChanges, OnInit, SimpleChanges} from '@angular/core';
import {DefaultFilter} from 'angular2-smart-table';
import * as moment from 'moment';

@Component({
  standalone: false,
  selector: 'ngx-date-info',
  templateUrl: './date-info.component.html',
  styleUrls: ['./date-info.component.scss'],
})
export class DateInfoComponent extends DefaultFilter implements OnInit, OnChanges {
  showDate;
  dateAgo;
  showPlus;
  constructor() { super(); }
  ngOnInit(): void {

    if (this.column.id === 'current') {
      this.showDate = this.convertDate();
    }
    if ( this.column.id.includes('bucket_')) {
      this.showDate = this.convertDate(parseInt(this.column.id.split('_')[1], 10));
      this.dateAgo = parseInt(this.column.id.split('_')[1], 10);
      if ((this.dateAgo && this.dateAgo === 360) || (this.dateAgo && this.dateAgo === 690) || this.column.id.includes('more')) {
        this.showPlus = true;
      }
    }
  }

  ngOnChanges(changes: SimpleChanges) {}
  convertDate(dateAgo?: number) {

    if (dateAgo) {
      return moment().subtract(dateAgo, 'days');
    } else {
      return new Date();
    }
  }


}
