import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { CommonFunctionsService } from './../../../../../@core/mock/common-functions.service';
import {Cell} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-inbox-task',
  templateUrl: './inbox-task.component.html',
  styleUrls: ['./inbox-task.component.scss'],
})
export class InboxTaskComponent implements OnInit {
  tooltipText: string;
  value: string | number;
  rowData: any;
  @Output() openTask: EventEmitter<{ id: number; facility: number }> = new EventEmitter();

  static componentInit(instance: InboxTaskComponent, cell: Cell) {
    instance.value = cell.getValue();
    instance.rowData = cell.getRow().getData();
  }

  constructor(private commomService: CommonFunctionsService) {}
  renderValue: string;
  filterTooltip: string;
  ngOnInit(): void {

    this.renderValue = this.tooltipText = this.rowData.name;
    this.filterTooltip = this.renderValue;
    // This modification is to check if user added random long string
    const firstSpacePosition: number = this.filterTooltip.indexOf(' ');
    if (firstSpacePosition == -1 || (firstSpacePosition !== -1 && firstSpacePosition > 30)) {
    this.filterTooltip = this.getFilterTooltip(this.filterTooltip);
    }
  }
  onClick() {
    this.openTask.emit({ id: this.rowData.id, facility: this.rowData.facility.id });
  }
  getFilterTooltip(str: string): string {
    if (str.length > 30) {
      let truncatedString = str.slice(0, 30);
        truncatedString += '...';
    return truncatedString;
    } else {
      return str;
    }
  }
}
