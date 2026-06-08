import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonFunctionsService } from '../../@core/mock/common-functions.service';
export interface ColumnsItem {
  id: string;
  name: string;
  checked: boolean;
  orderable?: boolean;
}
@Component({
  standalone: false,
  selector: 'ngx-column-settings',
  templateUrl: './column-settings.component.html',
  styleUrls: ['./column-settings.component.scss'],
  styles: ['.cs-checkboxContainer {max-height: 400px; min-width: 190px;}'],
})
export class ColumnSettingsComponent implements OnInit {
  @Input() columns: ColumnsItem[];
  @Output() onChange: EventEmitter<ColumnsItem> = new EventEmitter<ColumnsItem>();
  constructor(private commonService: CommonFunctionsService) {}

  ngOnInit(): void {
    if (this.columns && this.columns.length > 0) {
      if (this.commonService.isPatientDetailPage()) {
        this.columns = this.columns.filter(column => column.id !== 'inbox_bulkUpdate');
      }
    }
  }
  onChangeToggle($event, column) {
    column.checked = $event;
    // this.columns.find(i => i.id === column.id).checked = $event;
    this.onChange.emit(column);
  }
}
