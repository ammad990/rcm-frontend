import { Component, EventEmitter, OnInit, OnDestroy, Output } from '@angular/core';
import { Subscription } from 'rxjs';

import { CommonFunctionsService } from '../../../../../@core/mock/common-functions.service';
import { Util } from 'leaflet';
import isArray = Util.isArray;
import { ColorLabelService } from '../../../../../@core/mock/color-label.service';
import { ArDetails } from '../../../../../@core/data/ar-details';
import { NotesData } from '../../../../../@core/data/notes';
import { Cell } from 'angular2-smart-table';
@Component({
  standalone: false,
  selector: 'ngx-inbox-bucket-column',
  templateUrl: './inbox-bucket-column.component.html',
  styleUrls: ['./inbox-bucket-column.component.scss'],
})
export class InboxBucketColumnComponent implements OnInit, OnDestroy {
  value: any;
  rowData: any;
  isCreditAmount: boolean = false;
  renderValue;
  label_date;
  bucket_type: string;
  public tooltip: string | null;
  public badgeStatus: string;
  public markAsRead: boolean = false;
  @Output() cellClick: EventEmitter<any> = new EventEmitter<any>();
  public bucketModalOpening: boolean = false;
  private _bucketModalOpening: Subscription;

  static componentInit(instance: InboxBucketColumnComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }
  @Output() onPatientBucketDetail: EventEmitter<number> = new EventEmitter();

  constructor(
    public commonFunctionsService: CommonFunctionsService,
    public colorLabelService: ColorLabelService,
    private arDetailsService: ArDetails,
    public noteService: NotesData,
  ) {}

  ngOnInit(): void {
    const balance = !isArray(this.value) ? this.value['balance'] : '0';
    if (this.value['bucket_type'] === 'current') {
      this.bucket_type = this.value['bucket_type'];
    } else {
      this.bucket_type = 'bucket_' + this.value['bucket_type'];
    }

    this.badgeStatus = this.rowData?.balance[this.bucket_type]?.badge?.new === 0 ? 'basic' : 'danger';
    this.markAsRead = this.rowData?.balance?.[this.bucket_type]?.badge?.new === 0;

    let percentageKey = this.rowData['percent_' + this.value['bucket_type']];
    if (this.value['bucket_type'] && this.value['bucket_type'] === 'current') {
      percentageKey = this.rowData[this.value['bucket_type'] + '_percent'];
    }
    if (balance < 0 && percentageKey < 10) {
      this.isCreditAmount = true;
    }
    if (this.value.color_label) {
      this.tooltip = this.value.color_label.label;
      this.label_date = this.arDetailsService.getTimeForCurrentTimezone(this.value?.color_label?.label_date, '');
      this.label_date = this.arDetailsService.getDateFromTimeZone(this.label_date, '');
      this.tooltip = this.tooltip + ' (' + this.label_date + ')';
    }
    this.renderValue = this.commonFunctionsService.currencyConvert(balance);
    this._bucketModalOpening = this.arDetailsService.bucketModalOpening.subscribe(data => {
      this.bucketModalOpening = data;
    });
  }

  ngOnDestroy(): void {
    this._bucketModalOpening?.unsubscribe();
  }

  onClick() {
    if (this.bucketModalOpening) return;

    const { association_label, balance, resident } = this.rowData;
    const eventPayload = { ...this.value, id: balance.id, payer: balance.payer, resident };
    if (association_label === 'Resident' && balance?.id) {
      if (this.renderValue.trim() !== '-') {
        this.onPatientBucketDetail.emit(eventPayload);
      }
    } else if (balance.id) {
      this.cellClick.emit(eventPayload);
    }
  }

  onBadgeClick($event, action) {
    $event.stopPropagation();
    action = action ? 'mark_as_read' : 'mark_as_unread';
    this.noteService
      .updateNotesStatus(this.rowData.balance.id, this.value['bucket_type'], null, action)
      .then(res => {
        if (this.rowData?.balance?.badge) {
          this.rowData.balance.badge.new = !this.markAsRead ? this.rowData.balance.badge.total : 0;
        }
      })
      .catch(error => {});

    this.markAsRead = !this.markAsRead;
    this.badgeStatus = !this.markAsRead ? 'danger' : 'basic';
  }
}
