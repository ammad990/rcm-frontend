import {Component, EventEmitter, Input, Output} from '@angular/core';
import {SortingElement} from '../models';

@Component({
  standalone: false,
  selector: 'ngx-column-filter-sorting',
  templateUrl: './sorting.component.html',
  styleUrls: ['./sorting.component.scss'],
})
export class SortingComponent {

  @Input() selectedSortingItem: SortingElement | null = null;
  @Input() sortingElements: Array<SortingElement> = [];
  @Output() onSorting: EventEmitter<any> = new EventEmitter<any>();

  btnFilterItemClick(item: SortingElement) {
    this.onSorting.emit(item);
  }
}
