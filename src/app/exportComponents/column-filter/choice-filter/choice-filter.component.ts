import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { ChoiceFilterElement } from '../models';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject, Subscription } from 'rxjs';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { CommonFunctions } from '../../../@core/data/common';
import { ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  standalone: false,
  selector: 'ngx-choice-filter',
  templateUrl: './choice-filter.component.html',
  styleUrls: ['./choice-filter.component.scss'],
})
export class ChoiceFilterComponent implements OnInit, AfterViewInit, OnDestroy {
  private subscriptions$ = new Subscription();
  @Input() choiceElements: Array<ChoiceFilterElement> = [];
  @Input() autoApply: boolean = false;
  @Input() htmlEntities: boolean = false;
  @Input() virtualScrolling: boolean = false;
  @Input() selectedChoiceElement: Array<string | number> = []; // ChoiceFilterElement->id
  @Input() preselect: boolean = true;
  @Input() canReorder: boolean = false;
  @Input() columnName: any; // ColumnFilterElement
  @Output() onChecked: EventEmitter<any> = new EventEmitter<any>();
  @Output() onChoiceDropped: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('searchInputChoice') searchInputChoice: ElementRef;
  filteredChoiceElements: Array<ChoiceFilterElement> = [];
  sliceFilteredChoiceElements: Array<ChoiceFilterElement> = [];
  searchControl = new UntypedFormControl();
  checkedChoiceElements: Subject<any> = new Subject<any>();
  selectAll: boolean = false;
  @Input() resetfilteredChoiceElements: boolean = false;
  constructor(public commonFunctions: CommonFunctions) {}

  ngAfterViewInit(): void {
    if (this.searchInputChoice != undefined) {
      this.searchInputChoice.nativeElement.focus();
    }
  }

  ngOnInit(): void {
    if (!this.canReorder && !this.htmlEntities) {
      this.sortChoiceElements('name');
    }

    // If the column is statuses or task-*, we want to order the statuses in a specific way
    if(this.columnName && (this.columnName == 'statuses' || this.columnName.startsWith('task-') || this.columnName.startsWith('status_code'))) {
      this.choiceElements = this.desiredStatusColumnOrder(this.choiceElements);
    }

    this.filteredChoiceElements = this.choiceElements;

    this.presetSelectedChoice();
    this.searchChoiceElements();
    this.subscriptions$.add(
      this.checkedChoiceElements.pipe(distinctUntilChanged(), debounceTime(700)).subscribe(res => {
        this.onChecked.emit(res);
      }),
    );
    if (
      this.preselect &&
      (!this.selectedChoiceElement ||
        this.selectedChoiceElement.length === 0 ||
        this.selectedChoiceElement.length === this.choiceElements.length)
    ) {
      this.filteredChoiceElements?.forEach(element => {
        element.isChecked = true;
      });
      this.selectAll = true;
    }
    if(!this.virtualScrolling) {
      this.lazyLoadFilterChoice();
    }
  }

  private desiredStatusColumnOrder(statuses){
    const desiredOrder = [
      'To Do',
      'Working',
      'Done',
      'Stuck',
      'Not needed',
      'Not Yet Triggered',
    ];

    const sortedStatuses = statuses.sort((a, b) => {
      const indexA = desiredOrder.indexOf(a.name);
      const indexB = desiredOrder.indexOf(b.name);
      const rankA = indexA === -1 ? Number.MAX_SAFE_INTEGER : indexA;
      const rankB = indexB === -1 ? Number.MAX_SAFE_INTEGER : indexB;
      return rankA - rankB;
    });

    return sortedStatuses;
  }

  ngOnDestroy() {
    this.subscriptions$.unsubscribe();
  }

  private sortChoiceElements(sortBy: string) {
    this.choiceElements.sort((a, b) => {
      if (a.id === null && b.id === null) return 0;
      if (a.id === null) return 1;
      if (b.id === null) return -1;

      if (a.name.toUpperCase() < b.name.toUpperCase()) return -1;
      if (a.name.toUpperCase() > b.name.toUpperCase()) return 1;
      return 0;
    });
  }

  private searchChoiceElements() {
    this.subscriptions$.add(
      this.searchControl.valueChanges.pipe(distinctUntilChanged(), debounceTime(400)).subscribe(res => {
        this.filteredChoiceElements = this.choiceElements.filter(item =>
          item.toShow
            .replace(/ +(?= )/g, '')
            .toLowerCase()
            .includes(res.replace(/ +(?= )/g, '').toLowerCase()),
        );
        if (!this.virtualScrolling) {
          this.lazyLoadFilterChoice();
        }
      }),
    );
  }

  public onCheckedChange($event: boolean, id: string) {
    this.filteredChoiceElements.find(el => el.id == id).isChecked = $event;
    this.setEmmiter();
    this.checkSelectAll();
  }

  public btnOnSelectAll() {
    this.filteredChoiceElements.forEach(el => (el.isChecked = true));
    this.setEmmiter();
  }

  public btnOnClear() {
    this.filteredChoiceElements.forEach(el => (el.isChecked = false));
    this.setEmmiter();
  }

  public focusSearchInput() {
    if (this.searchInputChoice) this.searchInputChoice.nativeElement.focus();
  }

  private presetSelectedChoice() {
    if (this.selectedChoiceElement) {
      if (this.resetfilteredChoiceElements) {
        this.filteredChoiceElements.forEach(elem => {
          elem.isChecked = false;
        });
      }
      this.selectedChoiceElement.forEach(id => {
        const filterChoiceElement = this.filteredChoiceElements.find(elem => {
          if (Array.isArray(elem.id)) {
            return elem.id.includes(id);
          } else {
            return elem.id === id;
          }
        });
        if (filterChoiceElement) {
          filterChoiceElement.isChecked = true;
        }
      });
    }
  }

  public dropListItem($event: CdkDragDrop<Array<ChoiceFilterElement>, any>) {
    moveItemInArray($event.container.data, $event.previousIndex, $event.currentIndex);
    this.onChoiceDropped.emit($event.container.data.map(i => i.id));
  }

  private lazyLoadFilterChoice() {
    this.sliceFilteredChoiceElements = [];
    if (this.filteredChoiceElements?.length > 0) {
      let start = 0;
      let end = start + 200;
      this.sliceFilteredChoiceElements.push(...this.filteredChoiceElements?.slice(start, end));
      start = end;
      const sliceTimeOut = setInterval(() => {
        end = start + 200;
        if (this.filteredChoiceElements?.length === this.sliceFilteredChoiceElements?.length) {
          clearInterval(sliceTimeOut);
        }
        this.sliceFilteredChoiceElements.push(...this.filteredChoiceElements?.slice(start, end));
        start = end;
      }, 200);
    }
  }

  ckBoxSelectAll($event: boolean) {
    if ($event) {
      this.filteredChoiceElements?.forEach(el => (el.isChecked = true));
    } else {
      this.filteredChoiceElements?.forEach(el => (el.isChecked = false));
    }
    this.setEmmiter();
  }

  private checkSelectAll() {
    if (this.choiceElements.filter(el => el.isChecked).length === this.choiceElements.length) {
      this.selectAll = true;
    } else {
      this.selectAll = false;
    }
  }
  trackById(index: number, item: any): number {
    return item.id;
  }
  getData() {
    return this.filteredChoiceElements.filter(el => el.isChecked).map(el => el.id);
  }
  setEmmiter() {
    if(this.autoApply) {
      this.checkedChoiceElements.next(this.choiceElements.filter(el => el.isChecked).map(el => el.id));
    }
  }
}
