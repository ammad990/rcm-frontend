import {Component, EventEmitter, OnChanges, OnInit, Output, SimpleChanges} from '@angular/core';
import {DefaultFilter} from 'angular2-smart-table';
import {MultiSelectFilterService, MultiSelectTitles} from './multi-select-filter.service';

@Component({
  standalone: false,
  selector: 'ngx-multi-select-filter',
  templateUrl: './multi-select-filter.component.html',
  styleUrls: ['./multi-select-filter.component.scss'],
})
export class MultiSelectFilterComponent  extends DefaultFilter implements OnInit, OnChanges {

  constructor(
    private multiSelectService: MultiSelectFilterService,
  ) {super(); }
  multipleTitles: MultiSelectTitles;
  payers: any[];
  checkedTypes: any[];
  @Output() onCheckedTypes = new EventEmitter<any>();
  ngOnInit(): void {
    this.multipleTitles = this.multiSelectService.setMultipleTitle(this.column);
  }

  ngOnChanges(changes: SimpleChanges) {
    this.payers = this.column.filter['arrayData'];
    this.checkedTypes = this.column.filter['checkedValues'];
  }
  onSelectionChange(event) {
    this.filter.next(event);
  }
  onDragEnd(event) {

  }

}
