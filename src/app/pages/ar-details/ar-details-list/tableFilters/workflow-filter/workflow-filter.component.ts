import {Component, EventEmitter, OnChanges, OnInit, Output, SimpleChanges} from '@angular/core';
import {
  MultiSelectFilterService,
  MultiSelectTitles,
} from '../../../../../@core/filrets/multi-select-filter/multi-select-filter.service';
import {DefaultFilter} from 'angular2-smart-table';

@Component({
  standalone: false,
  selector: 'ngx-workflow-filter',
  templateUrl: './workflow-filter.component.html',
  styleUrls: ['./workflow-filter.component.scss'],
})
export class WorkflowFilterComponent extends DefaultFilter implements OnInit, OnChanges {

  payers: any[];
  checkedTypes: any[];
  @Output() onCheckedTypes = new EventEmitter<any>();
  multipleTitles: MultiSelectTitles;

  constructor(private multiSelectService: MultiSelectFilterService) {
    super();
  }

  ngOnInit(): void {
    this.multipleTitles = this.multiSelectService.setMultipleTitle(this.column);
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.payers = this.column.filter['arrayData'];
    this.checkedTypes = this.column.filter['checkedValues'];
  }

  onSelectionChange($event: any) {
    this.checkedTypes = $event;
    this.filter.next($event);
  }

  getElementById(id) {
    return this.payers.find(el => el.id == id);
  }
}
